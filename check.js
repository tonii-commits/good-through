// The rules. The page, the workflow and the Claude tools all use this file, so they can't disagree.
(function (root) {
  const F = root.FACTS || require("./facts.js").FACTS, S = root.SOURCES || require("./facts.js").SOURCES;
  const comma = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const show = (id, v) => F[id].unit === "cents" ? `${v} cents` : `$${comma(v)}`;
  const on = (id, date) => F[id].periods.find((p) => p.from <= date && (!p.to || date <= p.to));
  const inYear = (id, y) => F[id].periods.filter((p) => p.from.slice(0, 4) <= String(y) && (!p.to || p.to.slice(0, 4) >= String(y)));
  const sourceFor = (id, date) => S[date >= "2027-01-01" && date < "2028-01-01" ? F[id].next : F[id].source];
  const plus = (date, days) => new Date(Date.parse(date + "T00:00:00Z") + days * 864e5).toISOString().slice(0, 10);
  const RANK = { wrong: 0, old: 1, add: 2, soon: 3, ok: 4 };

  // Is one line on a page still good on this date?
  function judge(line, date) {
    const c = line.claim;
    if (c.none) return { state: "ok" };
    if (c.form) return { state: "wrong", source: S.sole };
    if (c.cancelled) return { state: date >= c.since ? "wrong" : "ok", source: S.k };
    const p = inYear(c.fact, c.year).find((x) => x.value === c.value);
    if (!p) return { state: "wrong", fact: c.fact };
    // After New Year's, last year's number is still right for the return people are filing. The page just needs the new year next to it.
    const filing = p.to && p.to < date && p.to.endsWith("12-31") && c.year === +date.slice(0, 4) - 1 && date.slice(5) <= "10-15";
    const state = filing ? "add" : p.to && p.to < date ? "old" : p.to && p.to < plus(date, 30) ? "soon" : "ok";
    const now = on(c.fact, date), next = now && now.to ? on(c.fact, plus(now.to, 1)) : null;
    return { state, fact: c.fact, good: p.to, now: now && show(c.fact, now.value), next: next && show(c.fact, next.value), nextFrom: next && next.from, source: sourceFor(c.fact, date), nextSource: next && sourceFor(c.fact, next.from) };
  }
  function article(a, date) {
    const lines = a.lines.map((l) => ({ ...l, ...judge(l, date) }));
    const state = lines.map((l) => l.state).sort((x, y) => RANK[x] - RANK[y])[0];
    return { ...a, lines, state, bad: lines.filter((l) => ["wrong", "old", "add"].includes(l.state)).length };
  }
  // Wrong rules first, then old numbers, then what's about to change. Of the wrong ones, the newest update goes first, because readers trust it most.
  const list = (all, date) => all.map((a) => article(a, date)).sort((x, y) => RANK[x.state] - RANK[y.state] || (x.state === "wrong" ? y.updated.localeCompare(x.updated) : 0) || y.bad - x.bad || x.updated.localeCompare(y.updated));
  const count = (all, date) => list(all, date).filter((a) => ["wrong", "old", "add"].includes(a.state)).length;

  // The sentence to paste in. It shows both years, because people file one and plan the other at the same time.
  function fix(line, year = 2027) {
    const c = line.claim; if (c.none) return null; if (line.fix) return line.fix;
    const v = (id, y) => inYear(id, y).map((p) => show(id, p.value)), now = v(c.fact, year)[0], was = v(c.fact, year - 1), last = year - 1;
    if (line.miles) { const m = line.miles, two = inYear("mileage", last), avg = two.reduce((a, p) => a + p.value, 0) / two.length; return `In ${last}, ${comma(m)} business miles split evenly across the year is worth $${comma(m * avg / 100)}. In ${year}, ${comma(m)} business miles is worth $${comma(m * inYear("mileage", year)[0].value / 100)}.`; }
    return { mileage: `The standard mileage rate is ${now} a mile for ${year}. For ${last}, it was ${was[0]} through June and ${was[1]} from July.`,
      wageBase: `In ${year}, Social Security tax applies to the first ${now} you earn. In ${last}, it was the first ${was[0]}.`,
      planTotal: `The most a SEP IRA can take is ${now} for ${year} and ${was[0]} for ${last}. Your own limit depends on your pay.`,
      deferral: `The 401(k) employee limit is ${now} for ${year} and ${was[0]} for ${last}.`,
      catchUp: `At 50 or older, the 401(k) catch-up is ${now} for ${year} and ${was[0]} for ${last}. Ages 60 to 63 can add more.`,
      ira: now === was[0] ? `The IRA limit is ${now} for ${last} and ${year}. You can add more at 50 or older.` : `The IRA limit is ${now} for ${year} and ${was[0]} for ${last}.` }[c.fact];
  }
  // What the old number costs someone who trusts it.
  function cost(line) {
    const c = line.claim; if (line.cost) return line.cost; if (!c.fact) return null;
    const v = (id, y) => inYear(id, y), m = 10000, right = v("mileage", 2026).reduce((a, p) => a + p.value, 0) / 2 * m / 100;
    if (c.fact === "mileage" && (c.year < 2026 || c.value === 72.5)) return `Someone who drove ${comma(m)} business miles in 2026 would write off $${comma(right - c.value * m / 100)} less than they could.`;
    if (c.fact === "mileage") return `Someone who drives ${comma(m)} business miles in 2027 would write off $${comma((v("mileage", 2027)[0].value - c.value) * m / 100)} less than they could.`;
    if (c.fact === "wageBase") return `Someone who earns past the limit could owe up to $${comma(Math.round((v("wageBase", 2027)[0].value - c.value) * 0.124))} more in 2027 and not see it coming.`;
    const y = c.year < 2026 ? 2026 : 2027, gap = v(c.fact, y)[0].value - c.value;
    return gap > 0 ? `Someone saving the most they can would leave $${comma(gap)} of ${y} room unused.` : null;
  }
  // When one number changes, which pages have to change with it?
  const uses = (all, id) => all.filter((a) => a.lines.some((l) => l.claim.fact === id || l.claim.cancelled === id)).map((a) => ({ title: a.title, url: a.url, where: a.lines.filter((l) => l.claim.fact === id || l.claim.cancelled === id).map((l) => l.where) }));

  const NUM = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|thousand|million)\b)?|\d[\d,]*(?:\.\d+)?\s?(?:%|percent\b|cents?\b|¢)|\d[\d,]*\+?\s+(?:transactions|sales|payments)\b|\d{1,3}(?:,\d{3})+(?!\s*(?:business |work )?miles)/gi;
  const SPELLED = /\b(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|half)[\s-]?)+(?:and [\w-]+ )?(?:point [\w ]+ )?(?:cents?|percent|dollars|transactions)\b/gi;
  const PROMISE = /\bguarante\w*|audit[- ]proof|\brisk[- ]free|IRS[- ]approved|\bno (?:taxes|tax)\b|\bpay (?:zero|nothing)|\bnever (?:pay|owe)|\byou(?:'ll| will) save\b|\beveryone (?:should|can|qualifies)|\balways (?:deductible|worth)|\bloophole/gi;
  const value = (t) => { const n = parseFloat(t.replace(/[$,\s]/g, "")); return /million/i.test(t) ? n * 1e6 : /k\b|thousand/i.test(t) && /\$/.test(t) ? n * 1e3 : n; };
  const nearest = (s, re, at, end) => { let best = Infinity; for (const m of s.matchAll(re)) { const d = m.index > at ? (m.index - end) * 3 + 10 : at - (m.index + m[0].length); // the words before a number usually name it
      best = Math.min(best, Math.max(0, d)); } return best; };

  // Which year goes with this number? "76 cents in 2026" first, then a year earlier in the sentence, then one later in the same clause.
  function yearFor(s, ys, at, end, before) {
    const next = s.slice(end).match(/^[^,.;$]{0,24}?\b(?:in|for|from)\s+(20[2-3]\d)\b/); if (next) return +next[1];
    const from = Math.max(s.lastIndexOf(",", at), s.lastIndexOf(";", at)) + 1, stop = s.slice(end).search(/[,;](?=\s)/), to = stop < 0 ? s.length : end + stop;
    const past = ys.filter((x) => x.at < at).pop(); if (past) return past.y;
    const same = ys.find((x) => x.at >= from && x.at < to); if (same) return same.y;
    return before;
  }

  // Reads a draft before it goes out. Any number it can't prove is held for a person.
  function checkDraft(text, date) {
    const today = date || new Date().toISOString().slice(0, 10), found = [], good = [];
    const clean = String(text).replace(/[\u2018\u2019]/g, "'").replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|vs|U\.S)\./g, "$1");
    const hit = (level, words, why, source) => found.push({ level, words: words.trim(), why, source });
    const seen = new Set(); // facts whose current number appears somewhere in the draft
    for (const m of clean.matchAll(NUM)) for (const id in F) { const n = on(id, today); if (n && value(m[0]) === n.value) seen.add(id); }
    let year = null, miles = null, topic = null;
    for (const s of clean.split(/\n+|(?<=[.!?])\s+(?=["'(]?[A-Z0-9$])/)) {
      if (!s.trim()) continue;
      if (/\b(?:now|today|currently|right now|this year)\b/i.test(s)) year = null;
      const ys = [...s.matchAll(/\b(20[2-3]\d)\b/g)].map((m) => ({ y: +m[1], at: m.index }));
      const mi = s.match(/(\d[\d,]*)\s*(?:business |work )?miles/i); if (mi) miles = value(mi[1]);
      for (const m of s.matchAll(PROMISE)) hit("person", m[0], "This sounds like a promise. A tax expert has to be happy with it.");
      for (const m of s.matchAll(SPELLED)) hit("person", m[0], "Write this number in digits so it can be checked.");
      if (/schedule e\b/i.test(s) && /self-employ|freelanc|agent|expense|deduct|write[- ]off/i.test(s) && !/rent|royalt|pass-through/i.test(s)) hit("wrong", "Schedule E", "Self-employed business expenses go on Schedule C, or Form 1120-S with an S Corp.", S.sole);
      const kTopic = /1099-?K/i.test(s) || topic === "k1099";
      if (kTopic && /\b(?:drop|fall|falls|lower|lowers|phas|go(?:es|ing)? down|decreas|shrink)/i.test(s) && !/\b(?:off|cancel\w*|no longer|won't|not|isn't)\b/i.test(s)) hit("wrong", s.slice(0, 90), "The planned drop was cancelled. The rule is more than $20,000 and more than 200 transactions.", S.k);
      if (kTopic && /20,000 or (?:more than )?200/i.test(s)) hit("wrong", "$20,000 or 200", "It takes both, not one or the other.", S.k);
      for (const m of s.matchAll(NUM)) {
        const t = m[0], v = value(t), at = m.index, end = at + t.length;
        const y = yearFor(s, ys, at, end, year);
        if (/^\d{4}$/.test(t)) continue;
        if (/%|percent/i.test(t)) {
          const se = /self-employment tax|SE tax|FICA/i.test(s), known = (v === 15.3 && se) || (v === 12.4 && /social security/i.test(s)) || (v === 2.9 && /medicare/i.test(s)) || (v === 92.35 && /net|profit/i.test(s));
          if (known) good.push(t); else hit(se && /rate|is|pay/i.test(s) && v > 10 && v < 20 ? "wrong" : "person", t, se && v > 10 && v < 20 ? "The self-employment tax rate is 15.3%." : "I can't match this to an official source.");
          continue;
        }
        if (/transactions|sales|payments/i.test(t)) { if (kTopic && v === 200) good.push(t); else hit(kTopic ? "wrong" : "person", t, kTopic ? "The 1099-K count is 200 transactions." : "I can't match this to an official source.", kTopic ? S.k : undefined); continue; }
        const cents = /cents?|¢/i.test(t) || (/^\$\s?0?\.\d/.test(t)), val = /^\$\s?0?\.\d/.test(t) && !/cent/i.test(s.slice(end, end + 7)) ? Math.round(v * 1000) / 10 : v;
        if (cents) {
          if (/medical|charit|moving|military/i.test(s) || !(nearest(s, F.mileage.near, at, end) < Infinity || topic === "mileage" || /\brate\b/i.test(s))) { hit("person", t, "I can't match this to an official source."); continue; }
          topic = "mileage"; compare("mileage", val, y, t, s); continue;
        }
        // A dollar amount next to miles is a sum, so do the sum.
        const other = Object.keys(F).filter((id) => id !== "mileage").map((id) => [id, nearest(s, F[id].near, at, end)]).sort((a, b) => a[1] - b[1])[0];
        if (other[1] === Infinity && miles && (mi || topic === "mileage")) {
          const ps = y ? inYear("mileage", y) : [on("mileage", today)].filter(Boolean);
          if (!ps.length) { hit("person", t, `I don't have a mileage rate for ${y}.`); continue; }
          const want = ps.length === 2 ? (ps[0].value + ps[1].value) / 2 * miles / 100 : ps[0].value * miles / 100;
          if (ps.length === 2 && !/even|split|half|each/i.test(s)) hit("person", t, "2026 had two rates, so say how the miles are split.", S.mileage);
          else if (Math.abs(want - v) < 1) { good.push(t); topic = "mileage"; } else hit("wrong", t, `${comma(miles)} miles works out to $${comma(want)}.`, sourceFor("mileage", y ? `${y}-12-31` : today));
          continue;
        }
        const id = other[1] < Infinity ? other[0] : topic && topic !== "mileage" ? topic : null;
        if (!id) { hit("person", t, "I can't match this to an official source."); continue; }
        topic = id; compare(id, v, y, t, s);
      }
      if (ys.length) year = ys[ys.length - 1].y;
      if (/1099-?K/i.test(s)) topic = "k1099";
    }
    function compare(id, v, y, words, s) {
      const src = sourceFor(id, y ? `${y}-12-31` : today), now = on(id, today), ps = y ? inYear(id, y) : [now].filter(Boolean);
      if (!ps.length) return hit("person", words, `I don't have the ${F[id].name.toLowerCase()} for ${y || "that date"}.`);
      const match = ps.find((p) => p.value === v);
      if (!match) {
        const was = F[id].periods.find((p) => p.value === v);
        return hit(was ? "old" : "wrong", words, was ? `That was the number for ${was.from.slice(0, 4)}. ${y ? `For ${y} it's` : "It's"} ${ps.map((p) => show(id, p.value)).join(", then ")}${y ? "" : " now"}.` : `${F[id].name}${y ? ` for ${y}` : ""}: ${ps.map((p) => show(id, p.value)).join(", then ")}.`, src);
      }
      if (ps.length === 2 && !ps.every((p) => clean.includes(String(p.value))) && !/half|july|june/i.test(s) && !(seen.has(id) && /(?:up|down) from/i.test(s) && match === ps[ps.length - 1])) return hit("person", words, `${y} had two rates: ${ps.map((p) => show(id, p.value)).join(", then ")}. Say which one.`, src);
      if (match.to && match.to < today && !seen.has(id)) return hit("old", words, now && +today.slice(0, 4) === y + 1 ? `True for ${y}, and people are still filing ${y} taxes. Add ${y + 1} too: ${show(id, now.value)}.` : now ? `True for ${y}. It's ${show(id, now.value)} now.` : `True for ${y}. I don't have the newer number yet.`, src);
      good.push(words);
    }
    const rank = { wrong: 0, old: 1, person: 2 };
    return { ok: !found.length, checked: good.length + found.length, matched: good.length, findings: found.sort((a, b) => rank[a.level] - rank[b.level]) };
  }
  const api = { judge, article, list, count, fix, cost, uses, checkDraft, on, inYear, show, comma, sourceFor };
  if (typeof module !== "undefined") module.exports = api; else root.CHECK = api;
})(typeof window !== "undefined" ? window : { });
