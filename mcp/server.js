#!/usr/bin/env node
// Gives Claude the same answers as the page. Speaks MCP over stdin and stdout. Read-only: it can't edit, send or publish.
const { ARTICLES, READ_ON } = require("../articles.js"), { FACTS } = require("../facts.js"), C = require("../check.js"), S = require("../studio.js");
const ro = { readOnlyHint: true }, day = { type: "string", description: "A date like 2027-01-01. Leave it out for today." };
const TOOLS = [
  { name: "whats_out_of_date", description: "List the articles with a wrong or old tax number on a given day, worst first, with the right number and its official source.", inputSchema: { type: "object", properties: { date: day } }, annotations: ro },
  { name: "check_draft", description: "Check tax copy before it goes out. Holds old numbers, numbers for the wrong thing, bad math, the cancelled 1099-K drop, a Schedule E mix-up, promises, and anything it can't prove. It doesn't check dates, state rules or plain-word advice, so a tax expert still reads it.", inputSchema: { type: "object", properties: { text: { type: "string", description: "The draft, up to 20,000 characters." }, date: day }, required: ["text"] }, annotations: ro },
  { name: "where_is_this_used", description: "Before changing a tax number, list every article that quotes it.", inputSchema: { type: "object", properties: { number: { type: "string", enum: Object.keys(FACTS) } }, required: ["number"] }, annotations: ro },
  { name: "write_pieces", description: "Turn a tax expert's note about mileage into a page, LinkedIn post, email and video script for one kind of customer. Returns drafts and their check. Nothing is saved.", inputSchema: { type: "object", properties: { who: { type: "string", enum: Object.keys(S.PEOPLE) }, setup: { type: "string", enum: ["llc", "scorp"] }, note: { type: "string", description: "One or two sentences from the expert." } }, required: ["who", "note"] }, annotations: ro },
];
const when = (d) => { if (d === undefined) return new Date().toISOString().slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(d) || Number.isNaN(Date.parse(d))) throw new Error("Send a date like 2027-01-01."); return d; };
function call(name, a = {}) {
  if (name === "whats_out_of_date") { const date = when(a.date); return { date, readOn: READ_ON, needAFix: C.count(ARTICLES, date), articles: C.list(ARTICLES, date).map((x) => ({ title: x.title, url: x.url, state: x.state, lines: x.lines.map((l) => ({ says: l.says, where: l.where, state: l.state, paste: C.fix(l), cost: C.cost(l), source: l.source && l.source.url })) })) }; }
  if (name === "check_draft") { if (typeof a.text !== "string" || !a.text.trim() || a.text.length > 20000) throw new Error("Send the draft as text, up to 20,000 characters."); return C.checkDraft(a.text, when(a.date)); }
  if (name === "where_is_this_used") { if (!Object.hasOwn(FACTS, a.number)) throw new Error(`Pick one of these: ${Object.keys(FACTS).join(", ")}.`); return { number: FACTS[a.number].name, values: FACTS[a.number].periods, articles: C.uses(ARTICLES, a.number) }; }
  if (name === "write_pieces") { if (typeof a.note !== "string" || !a.note.trim() || a.note.length > 600) throw new Error("Send the expert's note, up to 600 characters."); if (!Object.hasOwn(S.PEOPLE, a.who)) throw new Error(`Pick one of these: ${Object.keys(S.PEOPLE).join(", ")}.`); const k = S.pack(a.who, a.setup, a.note), date = when(); return { ...k, checks: Object.fromEntries(Object.entries(k.pieces).map(([n, t]) => [n, C.checkDraft(t, date)])) }; }
  throw new Error(`Unknown tool: ${name}`);
}
function handle(m) {
  const ok = (result) => ({ jsonrpc: "2.0", id: m.id, result });
  if (m.id === undefined) return null;
  if (m.method === "initialize") return ok({ protocolVersion: m.params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "good-through", version: "1.0.0" } });
  if (m.method === "ping") return ok({});
  if (m.method === "tools/list") return ok({ tools: TOOLS });
  if (m.method === "tools/call") { try { return ok({ content: [{ type: "text", text: JSON.stringify(call(m.params?.name, m.params?.arguments), null, 2) }] }); } catch (e) { return ok({ content: [{ type: "text", text: e.message }], isError: true }); } }
  return { jsonrpc: "2.0", id: m.id, error: { code: -32601, message: "Method not found" } };
}
if (require.main === module) require("node:readline").createInterface({ input: process.stdin }).on("line", (l) => {
  if (!l.trim()) return;
  let m; try { m = JSON.parse(l); } catch { process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"); return; }
  const r = handle(m); if (r) process.stdout.write(JSON.stringify(r) + "\n");
});
module.exports = { handle };
