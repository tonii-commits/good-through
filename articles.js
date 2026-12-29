// Ten Collective articles, opened December 28, 2026. "says" is my short note of what the page states, not a quote.
// "claim" is the part the rules can judge. Nothing here is edited by the tool.
const READ_ON = "2026-12-28";
const B = "https://www.collective.com/blog/", G = "https://www.collective.com/guides/";
const ARTICLES = [
  { id: "1099k", short: "Says the reporting threshold will drop to $600. That plan was cancelled in 2025. The page was updated December 16.", title: "1099-K for LLC and S Corp Owners", url: B + "1099-k", updated: "2026-12-16", lines: [
    { says: "Says the threshold will drop to $5,000, then to $600.", where: "Article and AI Summary", claim: { cancelled: "k1099", since: "2025-07-04" },
      fix: "You get a 1099-K from an app or marketplace once you pass both $20,000 and 200 transactions. A 2025 law brought that rule back, so the planned drop is off. You still report the income either way.", cost: "Someone could spend time planning around a $600 rule that isn't coming.",
      note: "The page was updated 12 days before I read it. So an update date doesn't prove anyone checked the tax rule." }] },
  { id: "realtor", short: "Says to use Schedule E for self-employment deductions. That's the wrong form. The mileage rate is from 2024.", title: "The Real Estate Agent's Tax Guide for 2024", url: B + "real-estate-agents-tax-guide", updated: "2024-12-17", lines: [
    { says: "Says to use Schedule E for self-employment deductions.", where: "Article", claim: { form: true },
      fix: "Most self-employed agents list business expenses on Schedule C. With an S Corp, they go on Form 1120-S.", cost: "Someone following this opens the form for rental income, not the one for their business.",
      note: "Schedule E is mainly for rent, royalties and pass-through income. Collective's own car guide says Schedule C." },
    { says: "Says mileage is 67 cents a mile for 2024.", where: "Article and AI Summary", claim: { fact: "mileage", value: 67, year: 2024 } }] },
  { id: "apps", short: "The article has the right math. The AI Summary above it doesn't match.", title: "7 Best Mileage Tracking Apps for Solopreneurs in 2026", url: B + "mileage-tracking-apps-for-solopreneurs", updated: "2026-10-19", lines: [
    { says: "Says 10,000 miles is worth $7,250, using 72.5 cents all year.", where: "AI Summary", miles: 10000, claim: { fact: "mileage", value: 72.5, year: 2026 },
      note: "The article below it is right. It uses both 2026 rates and gets $7,425. The summary was never brought in line." },
    { says: "Says mileage is 76 cents for the second half of 2026.", where: "Article", claim: { fact: "mileage", value: 76, year: 2026 } }] },
  { id: "car", title: "How to Write Off a Car for Business", url: B + "how-to-write-off-a-car", updated: "2025-02-21", lines: [
    { says: "Says mileage is 67 cents a mile for 2024.", where: "Article and AI Summary", claim: { fact: "mileage", value: 67, year: 2024 },
      note: "Its link for writing off mileage now lands on a list of deductions for creatives that doesn't give a rate." }] },
  { id: "retire", title: "4 Retirement Savings Options For The Self-Employed", url: B + "self-employed-retirement-options", updated: "2025-02-20", lines: [
    { says: "Says you can put up to $69,000 in a SEP IRA for 2024.", where: "Article and AI Summary", claim: { fact: "planTotal", value: 69000, year: 2024 } },
    { says: "Says the 401(k) employee limit is $23,000 for 2024.", where: "Article", claim: { fact: "deferral", value: 23000, year: 2024 } },
    { says: "Says the catch-up at 50 is $7,500.", where: "Article and AI Summary", claim: { fact: "catchUp", value: 7500, year: 2024 } },
    { says: "Says the IRA limit is $7,000 for 2024.", where: "Article and AI Summary", claim: { fact: "ira", value: 7000, year: 2024 } }] },
  { id: "limits", title: "Self-Employed Retirement Plan Limits Just Changed for 2026", url: B + "self-employed-retirement-plan-limits-2026/", updated: "2026-08-21", lines: [
    { says: "Says the SEP IRA limit is $72,000 for 2026.", where: "Article", claim: { fact: "planTotal", value: 72000, year: 2026 } },
    { says: "Says the 401(k) employee limit is $24,500 for 2026.", where: "Article", claim: { fact: "deferral", value: 24500, year: 2026 } },
    { says: "Says the catch-up at 50 is $8,000 for 2026.", where: "Article", claim: { fact: "catchUp", value: 8000, year: 2026 },
      note: "Keep this page up. People can still fund some 2026 accounts in 2027." }] },
  { id: "seguide", title: "Self-Employment Tax Explained", url: B + "self-employment-tax-guide/", updated: "2026-12-16", lines: [
    { says: "Says the Social Security wage base is $184,500 for 2026.", where: "Article", claim: { fact: "wageBase", value: 184500, year: 2026 } }] },
  { id: "reduce", title: "How to Reduce Self-Employment Tax With an S Corp", url: B + "s-corp/how-to-reduce-self-employment-tax-s-corp/", updated: "2026-12-16", lines: [
    { says: "Says Social Security tax applies up to $184,500 in 2026.", where: "Article", claim: { fact: "wageBase", value: 184500, year: 2026 } }] },
  { id: "designer", title: "Freelance Designer Tax Guide", url: G + "freelance-designer-tax-guide/", updated: "2026-12-21", lines: [
    { says: "Says the Social Security wage base is $184,500 for 2026.", where: "Guide", claim: { fact: "wageBase", value: 184500, year: 2026 } }] },
  { id: "creative", title: "What Your Creative Business Can Write Off", url: B + "10-tax-deductions-that-every-freelance-designer-needs-to-know", updated: "2026-12-14", lines: [
    { says: "Tells people to look up this year's mileage rate and retirement limits.", where: "Article", claim: { none: true }, note: "No yearly number on the page, so nothing goes out of date on January 1." }] },
];
if (typeof module !== "undefined") module.exports = { ARTICLES, READ_ON };
