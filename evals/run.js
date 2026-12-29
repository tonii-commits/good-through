// Scores the checker on lines that should be held and lines that should pass. Run: node evals/run.js
const { date, bad, good } = require("./cases.json"), C = require("../check.js");
const missed = bad.filter((t) => C.checkDraft(t, date).ok), falseAlarms = good.filter((t) => !C.checkDraft(t, date).ok);
module.exports = { bad: bad.length, caught: bad.length - missed.length, good: good.length, passed: good.length - falseAlarms.length, missed, falseAlarms };
if (require.main === module) console.log(JSON.stringify(module.exports, null, 2));
