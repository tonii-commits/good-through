// Turns one approved answer into four pieces for one kind of customer. Every number comes from facts.js.
// These templates are the fallback. In the workflow Claude writes first, and a piece that fails the check is swapped for its template.
(function (root) {
  const C = root.CHECK || require("./check.js");
  const PEOPLE = {
    "real-estate-agents": { many: "Real estate agents", one: "a real estate agent", miles: 10000, counts: ["showings and open houses", "driving between listings", "closings"], not: "The drive to your regular brokerage office" },
    photographers: { many: "Photographers", one: "a photographer", miles: 6000, counts: ["shoots", "venue walkthroughs", "picking up rented gear"], not: "The drive to your regular studio" },
    therapists: { many: "Therapists", one: "a therapist", miles: 3000, counts: ["home visits", "driving between two offices", "training for your current work"], not: "The drive to your regular office" },
    consultants: { many: "Consultants and coaches", one: "a consultant", miles: 8000, counts: ["client meetings", "driving between two clients", "workshops you run"], not: "The drive to your regular office" },
    designers: { many: "Designers", one: "a designer", miles: 2000, counts: ["client meetings", "press checks", "picking up supplies"], not: "The drive to your regular studio" },
    creators: { many: "Content creators", one: "a content creator", miles: 4000, counts: ["filming locations", "brand meetings", "picking up props"], not: "The drive to your regular studio" },
  };
  const NOTE = "Log each trip the same day. Piecing it together in April is where people lose the write-off.";
  const cap = (s) => s[0].toUpperCase() + s.slice(1), join = (a) => `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;

  function pack(who, setup, note, year = 2027) {
    const p = PEOPLE[who]; if (!p) throw new Error(`Pick one of these: ${Object.keys(PEOPLE).join(", ")}.`);
    const rate = C.on("mileage", `${year}-01-01`).value, scorp = setup === "scorp";
    const total = `$${C.comma(rate * p.miles / 100)}`, miles = C.comma(p.miles), said = String(note || NOTE).trim();
    const get = scorp ? "Your S Corp can pay you back" : `${p.many} can write off`;
    const answer = scorp ? `${p.many} with an S Corp: your company can pay you back ${rate} cents for every business mile you drive in ${year}. At ${miles} miles, that's ${total}.` : `${get} ${rate} cents for every business mile they drive in ${year}. At ${miles} miles, that's ${total}.`;
    const how = scorp ? "Your company needs a written reimbursement plan and your mileage log. Done right, the company deducts the payment and it isn't counted as your pay." : "A write-off isn't a refund. It lowers the profit you pay tax on.";
    const title = `Mileage for ${p.many.toLowerCase()} in ${year}`;
    const old = C.inYear("mileage", year - 1), last = old.length === 2 ? `Use ${old[0].value} cents for miles from January through June, and ${old[1].value} cents for July through December.` : `Use ${old[0].value} cents a mile.`;
    const page = `${title}\n\n${answer}\n\n${how}\n\nWhat counts\n${cap(join(p.counts))}.\n\nWhat usually doesn't\n${p.not}.\n\nFrom our tax team\n${said}\n\nFiling for ${year - 1}\n${last}\n\nYou can use this rate or your real car costs, not both. Ask your tax pro which one fits.`;
    // Two buttons to test. The words match how the reader is set up.
    const buttons = scorp ? ["See how Collective tracks this for you", "Talk to someone about my S Corp"] : ["See what an S Corp could save me", "Talk to someone about my setup"];
    const linkedin = `The IRS raised the mileage rate again.\n\nFor ${year} it's ${rate} cents a mile.\n\nSay you're ${p.one} and you drive ${miles} miles for work. ${scorp ? `Your S Corp can pay you back ${total}.` : `That's a ${total} write-off.`}\n\n${cap(join(p.counts))} all count. ${p.not} usually doesn't.\n\n${said}`;
    const email = `Subject: The new mileage rate starts January 1\n\nHi {{first_name}},\n\nThe IRS set the ${year} mileage rate at ${rate} cents a mile.\n\nIf you drive ${miles} miles for work in ${year}, ${scorp ? `your S Corp can pay you back ${total}` : `that's a ${total} write-off`}.\n\n${said}\n\nStart a fresh log on January 1.`;
    const video = `Hook\n"Do you drive for work? Your miles are worth more in ${year}."\n\nOn screen\n${rate} cents a mile\n\nSay\n"Say you're ${p.one} and you drive ${miles} business miles in ${year}. ${scorp ? `Your S Corp can pay you back ${total}.` : `That's a ${total} write-off.`} ${cap(p.counts[0])} count. ${p.not} usually doesn't."\n\nEnd\n"Write down the date, the miles and why you went."`;
    const cards = [
      { big: p.many, small: `Your miles are worth more in ${year}.` },
      { big: `${rate}¢`, small: `for every business mile you drive in ${year}` },
      { big: total, small: scorp ? `is what your S Corp can pay you back for ${miles} miles` : `is the write-off on ${miles} miles` },
      { big: "What counts", list: p.counts.map(cap), small: `${p.not} usually doesn't.` },
    ];
    return { who, setup: scorp ? "scorp" : "llc", year, title, slug: `mileage-${who}${scorp ? "-s-corp" : ""}-${year}`, goodThrough: C.on("mileage", `${year}-01-01`).to, answer, buttons, pieces: { page, linkedin, email, video }, cards };
  }

  // Tells search engines and AI answers who checked the page, when, and what it's based on.
  const markup = (k, by, when, src) => ({ "@context": "https://schema.org", "@type": "WebPage", name: k.title, description: k.answer, lastReviewed: String(when).slice(0, 10), reviewedBy: { "@type": "Person", name: by }, expires: k.goodThrough, citation: src.url });

  // What gets saved in Sanity. It's always a draft, and it never replaces something that's already there.
  function sanityDraft(k, by, when, date) {
    const checks = Object.fromEntries(Object.entries(k.pieces).map(([n, t]) => [n, C.checkDraft(t, date)]));
    const held = Object.keys(checks).filter((n) => !checks[n].ok);
    if (held.length) throw new Error(`Still on hold: ${held.join(", ")}.`);
    if (!by) throw new Error("A tax expert has to approve this first.");
    const src = C.sourceFor("mileage", `${k.year}-01-01`);
    return { mutations: [{ createIfNotExists: { _id: `drafts.${k.slug}`, _type: "article", title: k.title, slug: { _type: "slug", current: k.slug }, audience: k.who, answer: k.answer,
      body: k.pieces.page.split("\n\n").slice(1).map((t, i) => ({ _type: "block", _key: `p${i}`, style: "normal", markDefs: [], children: [{ _type: "span", _key: `s${i}`, text: t, marks: [] }] })),
      linkedin: k.pieces.linkedin, email: k.pieces.email, video: k.pieces.video, buttons: k.buttons, markup: JSON.stringify(markup(k, by, when, src)), goodThrough: k.goodThrough, approvedBy: by, approvedAt: when, sources: [{ _type: "source", _key: "irs", name: src.name, url: src.url }] } }] };
  }
  const api = { PEOPLE, NOTE, pack, sanityDraft };
  if (typeof module !== "undefined") module.exports = api; else root.STUDIO = api;
})(typeof window !== "undefined" ? window : { });
