const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path"), root = path.join(__dirname, "..");
const { FACTS, SOURCES } = require("../facts.js"), { ARTICLES, READ_ON } = require("../articles.js"), C = require("../check.js"), S = require("../studio.js"), K = require("../cards.js"), M = require("../measure.js"), { handle } = require("../mcp/server.js");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8"), D = "2027-01-04";

test("every number has an official page, and its dates don't overlap or leave gaps", () => {
  for (const [id, f] of Object.entries(FACTS)) {
    assert.match(SOURCES[f.source].url, /^https:\/\/www\.(irs|ssa)\.gov\//, id); assert.ok(SOURCES[f.next], id);
    f.periods.forEach((p, i) => { const n = f.periods[i + 1]; if (n) assert.equal(Date.parse(n.from) - Date.parse(p.to), 864e5, `${id} ${n.from}`); });
  }
});
test("five articles need a fix on December 28 and nine on January 1", () => { assert.equal(ARTICLES.length, 10); assert.equal(C.count(ARTICLES, READ_ON), 5); assert.equal(C.count(ARTICLES, "2027-01-01"), 9); });
test("every line on a page is a value we know, for the year it states", () => { for (const a of ARTICLES) { assert.match(a.url, /^https:\/\/www\.collective\.com\//); for (const l of a.lines) if (l.claim.fact) assert.ok(C.inYear(l.claim.fact, l.claim.year).some((p) => p.value === l.claim.value), l.says); } });
test("wrong rules come before old numbers, and those come before what's about to change", () => { const s = C.list(ARTICLES, READ_ON).map((a) => a.state); assert.deepEqual(s, [...s].sort((a, b) => ["wrong", "old", "soon", "ok"].indexOf(a) - ["wrong", "old", "soon", "ok"].indexOf(b))); });
test("changing the wage base lists the three articles that use it", () => assert.equal(C.uses(ARTICLES, "wageBase").length, 3));
test("the test lines all come out right, and the page and README quote the real count", () => {
  const e = require("../evals/run.js"); assert.deepEqual(e.missed, []); assert.deepEqual(e.falseAlarms, []);
  assert.ok(read("index.html").includes(`$("#ev").textContent="${e.bad + e.good}"`)); assert.ok(read("README.md").includes(`${e.bad + e.good} lines: ${e.bad} it should hold, ${e.good}`));
});
test("right numbers used for the wrong thing are held", () => { for (const t of ["The IRA limit for 2027 is $25,500.", "The wage base is $75,000 for 2027.", "In 2027 mileage is 15.3 cents a mile."]) assert.equal(C.checkDraft(t, D).ok, false, t); });
test("a number it has never seen is held", () => assert.equal(C.checkDraft("Our members save $10,000 on average.", D).findings[0].level, "person"));
test("a good draft goes stale on its own", () => { const t = "In 2026, the wage base is $184,500."; assert.equal(C.checkDraft(t, "2026-12-28").ok, true); assert.equal(C.checkDraft(t, "2027-01-01").ok, false); });
test("next year without a number yet doesn't crash or pass", () => { assert.equal(C.checkDraft("Mileage is 76.5 cents a mile.", "2028-01-05").ok, false); assert.equal(C.checkDraft("For 2027, mileage is 76.5 cents a mile.", "2028-01-05").ok, false); });
test("every template passes the check for every audience", () => { for (const w of Object.keys(S.PEOPLE)) for (const s of ["llc", "scorp"]) for (const [n, t] of Object.entries(S.pack(w, s).pieces)) for (const d of [READ_ON, D]) { const r = C.checkDraft(t, d); assert.ok(r.ok && r.matched, `${w} ${s} ${n}`); } });
test("a bad number in the expert's note is held", () => assert.equal(C.checkDraft(S.pack("designers", "llc", "Use 70 cents a mile.").pieces.page, D).ok, false));
test("cards fit for every audience", () => { for (const w of Object.keys(S.PEOPLE)) for (const s of ["llc", "scorp"]) S.pack(w, s).cards.forEach((c, i) => { const r = K.card(c, i, 4, "Source: IRS"); assert.ok(r.bottom < 1230, `${w} ${i}`); assert.ok(!/undefined|NaN/.test(r.svg)); }); });
test("card text can't add code to the picture", () => assert.ok(!K.card({ big: "<script>", small: "\"x\"" }, 0, 4, "x").svg.includes("<script>")));
test("Sanity only gets approved drafts, and never replaces a page", () => {
  const k = S.pack("photographers", "llc"), m = S.sanityDraft(k, "Dana", "2027-01-04T12:00:00Z", D).mutations[0];
  assert.deepEqual(Object.keys(m), ["createIfNotExists"]); assert.match(m.createIfNotExists._id, /^drafts\./); assert.equal(m.createIfNotExists.goodThrough, "2027-12-31");
  assert.throws(() => S.sanityDraft(k, "", "", D), /expert/); assert.throws(() => S.sanityDraft({ ...k, pieces: { ...k.pieces, email: "It's 70 cents a mile." } }, "Dana", "", D), /email/); assert.throws(() => S.sanityDraft(k, "Dana", "", "2028-01-02"), /hold/);
});
test("the Sanity setup has every field the draft uses", () => { const { schemaTypes } = require("../sanity/schemas.js"), have = schemaTypes.find((t) => t.name === "article").fields.map((f) => f.name), m = S.sanityDraft(S.pack("creators", "llc"), "Dana", "x", D).mutations[0].createIfNotExists; for (const k of Object.keys(m)) if (k[0] !== "_") assert.ok(have.includes(k), k); });
test("ranking puts out-of-date pages first and doesn't reward views alone", () => { const p = M.plan(M.SAMPLE); assert.equal(p[0].act, "Fix the number"); assert.equal(M.decide({ views: 90000, clicks: 5000, position: 2, signups: 1 }).act, "Test the offer"); });
test("the workflow file matches the rules", () => assert.equal(read("n8n/good-through.json"), require("../n8n/build.js").text));
test("the workflow has no keys and every step is connected", () => { const w = JSON.parse(read("n8n/good-through.json")), to = new Set(Object.values(w.connections).flatMap((c) => c.main.flat().map((x) => x.node))); for (const n of w.nodes) { assert.ok(to.has(n.name) || /webhook$|Trigger$/.test(n.type), n.name); assert.equal(n.credentials, undefined); } assert.doesNotMatch(JSON.stringify(w), /sk-ant|xox[bp]-/); });
test("Claude's tools answer, refuse bad input and are read-only", () => {
  const call = (name, a) => handle({ id: 1, method: "tools/call", params: { name, arguments: a } }).result;
  assert.ok(handle({ id: 1, method: "tools/list" }).result.tools.every((t) => t.annotations.readOnlyHint));
  assert.equal(JSON.parse(call("whats_out_of_date", { date: "2027-01-01" }).content[0].text).needAFix, 9);
  assert.equal(JSON.parse(call("check_draft", { text: "Mileage is 70 cents a mile.", date: D }).content[0].text).ok, false);
  assert.ok(JSON.parse(call("write_pieces", { who: "creators", note: "Keep a log." }).content[0].text).pieces.page);
  for (const [n, a] of [["whats_out_of_date", { date: "soon" }], ["check_draft", {}], ["where_is_this_used", { number: "constructor" }], ["write_pieces", { who: "plumbers", note: "x" }], ["nope", {}]]) assert.equal(call(n, a).isError, true, n);
});
test("every fix passes the check, before and after New Year's", () => { for (const a of ARTICLES) for (const l of a.lines) { const f = C.fix(l); if (l.claim.none) assert.equal(f, null); else for (const d of [READ_ON, D]) assert.ok(C.checkDraft(f, d).ok, `${a.id}: ${f}`); } });
test("last year's number isn't called wrong while people are filing it", () => { const g = ARTICLES.find((a) => a.id === "seguide"); assert.equal(C.article(g, "2027-01-01").state, "add"); assert.equal(C.article(g, "2027-11-01").state, "old"); });
test("the cost to a reader is worked out from the official numbers", () => {
  const cost = (id, i = 0) => C.cost(ARTICLES.find((a) => a.id === id).lines[i]);
  assert.match(cost("car"), /\$725 less/); assert.match(cost("apps"), /\$175 less/); assert.match(cost("seguide"), /\$967 more/); assert.match(cost("retire"), /\$3,000 of 2026/);
});
test("the draft tells search engines who checked it", () => { const m = JSON.parse(S.sanityDraft(S.pack("designers", "scorp"), "Dana", "2027-01-04T12:00:00Z", D).mutations[0].createIfNotExists.markup); assert.equal(m.reviewedBy.name, "Dana"); assert.equal(m.lastReviewed, "2027-01-04"); assert.equal(m.expires, "2027-12-31"); });
test("every label an article can get has its own style on the page", () => { const css = read("index.html").split("</style>")[0]; for (const d of [READ_ON, "2027-01-01", "2027-11-01"]) for (const a of C.list(ARTICLES, d)) assert.match(css, new RegExp(`\\.${a.state}[,{]`), a.state); });
