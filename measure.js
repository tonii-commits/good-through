// Says what to do with a page, using signups and not just views. Change the cutoffs to fit your numbers.
(function (root) {
  const CUT = { closeFrom: 4, closeTo: 15, enoughViews: 2000, enoughClicks: 200, weakSignup: 0.005, quietClicks: 20 };
  function decide(r) {
    const rate = r.clicks ? r.signups / r.clicks : 0;
    if (r.outOfDate) return { act: "Fix the number", rank: 0, why: "It's out of date, so nothing else matters yet." };
    if (r.clicks >= CUT.enoughClicks && rate < CUT.weakSignup) return { act: "Test the offer", rank: 1, why: "People read it but don't sign up. Try a new button or a calculator." };
    if (r.position >= CUT.closeFrom && r.position <= CUT.closeTo && r.views >= CUT.enoughViews) return { act: "Refresh it", rank: 2, why: "It's close to the top of Google and already gets seen." };
    if (r.clicks < CUT.quietClicks && !r.signups) return { act: "Merge or remove", rank: 3, why: "Almost nobody finds it, and nobody signs up." };
    return { act: "Leave it alone", rank: 4, why: "It's doing its job." };
  }
  // Made-up traffic to show how it sorts. None of this is Collective's data.
  const SAMPLE = [
    { page: "Mileage guide", views: 18000, clicks: 610, position: 6.2, signups: 9, activated: 6, outOfDate: true },
    { page: "S Corp salary guide", views: 26000, clicks: 940, position: 3.4, signups: 2, activated: 1 },
    { page: "Quarterly taxes for therapists", views: 7400, clicks: 88, position: 9.1, signups: 3, activated: 2 },
    { page: "How to name your business", views: 900, clicks: 7, position: 41, signups: 0, activated: 0 },
    { page: "LLC or S Corp", views: 31000, clicks: 1900, position: 2.1, signups: 41, activated: 29 },
  ];
  const plan = (rows) => rows.map((r) => ({ ...r, ...decide(r) })).sort((a, b) => a.rank - b.rank || b.views - a.views);
  const api = { CUT, decide, plan, SAMPLE };
  if (typeof module !== "undefined") module.exports = api; else root.MEASURE = api;
})(typeof window !== "undefined" ? window : { });
