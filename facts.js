// The approved tax numbers. A person adds a number here after opening the source. The tool never does.
// "to" is the last day a number is good. No "to" means there's no end date yet.
const SOURCES = {
  mileage: { name: "IRS mileage rates", url: "https://www.irs.gov/tax-professionals/standard-mileage-rates" },
  mileage27: { name: "IRS news release, December 28, 2026", url: "https://www.irs.gov/newsroom/irs-sets-an-increase-in-the-business-standard-mileage-rate-to-76-point-5-cents-per-mile-for-2027" },
  ssa: { name: "Social Security wage base", url: "https://www.ssa.gov/oact/cola/cbb.html" },
  plans: { name: "IRS retirement plan limits", url: "https://www.irs.gov/retirement-plans/cola-increases-for-dollar-limitations-on-benefits-and-contributions" },
  plans27: { name: "IRS Notice 2026-66", url: "https://www.irs.gov/pub/irs-drop/n-26-66.pdf" },
  k: { name: "IRS Form 1099-K questions", url: "https://www.irs.gov/newsroom/form-1099-k-faqs" },
  sole: { name: "IRS sole proprietor forms", url: "https://www.irs.gov/businesses/small-businesses-self-employed/sole-proprietorships" },
};
const years = (o) => Object.entries(o).map(([y, value]) => ({ from: `${y}-01-01`, to: `${y}-12-31`, value }));
const plan = (o) => ({ periods: years(o), source: "plans", next: "plans27" });
const FACTS = {
  mileage: { name: "Business mileage rate", unit: "cents", source: "mileage", next: "mileage27", near: /mileage|per mile|a mile|\bmiles?\b/gi,
    periods: [...years({ 2023: 65.5, 2024: 67, 2025: 70 }), { from: "2026-01-01", to: "2026-06-30", value: 72.5 }, { from: "2026-07-01", to: "2026-12-31", value: 76 }, { from: "2027-01-01", to: "2027-12-31", value: 76.5 }] },
  wageBase: { name: "Social Security wage base", unit: "$", source: "ssa", next: "ssa", near: /wage base|taxable maximum|social security (?:tax )?(?:limit|cap|part|portion|applies|stops|only)/gi, periods: years({ 2023: 160200, 2024: 168600, 2025: 176100, 2026: 184500, 2027: 192300 }) },
  planTotal: { name: "SEP IRA and Solo 401(k) total limit", unit: "$", near: /SEP(?:[ -]IRA)?|combined|in total|total limit|overall/gi, ...plan({ 2023: 66000, 2024: 69000, 2025: 70000, 2026: 72000, 2027: 75000 }) },
  deferral: { name: "401(k) employee limit", unit: "$", near: /401\(k\)|401k|employee (?:deferral|limit|contribution)|as the employee/gi, ...plan({ 2023: 22500, 2024: 23000, 2025: 23500, 2026: 24500, 2027: 25500 }) },
  catchUp: { name: "401(k) catch-up, age 50 and up", unit: "$", near: /catch-?up|50 (?:or|and) (?:older|over|up)|(?:age|over|turn) 50/gi, ...plan({ 2023: 7500, 2024: 7500, 2025: 7500, 2026: 8000, 2027: 8500 }) },
  payCap: { name: "Most pay a SEP IRA can count", unit: "$", near: /compensation|pay (?:cap|counted)/gi, ...plan({ 2023: 330000, 2024: 345000, 2025: 350000, 2026: 360000, 2027: 375000 }) },
  ira: { name: "IRA limit", unit: "$", near: /(?<!SEP |SEP-|SIMPLE )\bIRA\b/g, ...plan({ 2023: 6500, 2024: 7000, 2025: 7000, 2026: 7500, 2027: 7500 }) },
  k1099: { name: "Form 1099-K rule", unit: "$", source: "k", next: "k", near: /1099-?K/gi, periods: [{ from: "2023-01-01", value: 20000 }], says: "More than $20,000 and more than 200 transactions" },
};
if (typeof module !== "undefined") module.exports = { FACTS, SOURCES };
