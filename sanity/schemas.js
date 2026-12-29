// Three pieces for Sanity. The idea: store each tax number once, and let articles point to it.
// Change the number in one place and every article shows the new one. Each article also gets a last good day.
const field = (name, title, type, more = {}) => ({ name, title, type, ...more });
const need = (r) => r.required();

const taxNumber = { name: "taxNumber", title: "Tax number", type: "document", fields: [
  field("name", "Name", "string", { validation: need }),
  field("unit", "Unit", "string", { options: { list: ["cents", "$", "%"] }, validation: need }),
  field("periods", "Values", "array", { validation: need, of: [{ type: "object", name: "period", fields: [
    field("value", "Value", "number", { validation: need }), field("from", "First good day", "date", { validation: need }), field("to", "Last good day", "date"),
    field("source", "Official page", "url", { validation: need }), field("approvedBy", "Approved by", "string", { validation: need })] }] })] };

// Goes inside an article's text in place of a typed number.
const numberInText = { name: "numberInText", title: "Tax number", type: "object", fields: [
  field("number", "Which number", "reference", { to: [{ type: "taxNumber" }], validation: need }),
  field("year", "Always use this year", "number", { description: "Leave empty to show today's number." })] };

const source = { name: "source", title: "Source", type: "object", fields: [field("name", "Name", "string"), field("url", "Link", "url", { validation: need })] };
const article = { name: "article", title: "Article", type: "document", fields: [
  field("title", "Title", "string", { validation: need }), field("slug", "Slug", "slug", { options: { source: "title" } }), field("audience", "Written for", "string"),
  field("answer", "Short answer", "text"), field("body", "Body", "array", { of: [{ type: "block", of: [{ type: "numberInText" }] }] }),
  field("linkedin", "LinkedIn post", "text"), field("email", "Email", "text"), field("video", "Video script", "text"), field("buttons", "Buttons to test", "array", { of: [{ type: "string" }] }), field("markup", "Who checked it, for search engines", "text"),
  field("goodThrough", "Last good day", "date", { validation: need }), field("approvedBy", "Tax expert", "string", { validation: need }), field("approvedAt", "Approved", "datetime"),
  field("sources", "Sources", "array", { of: [{ type: "source" }] })] };

module.exports = { schemaTypes: [taxNumber, numberInText, source, article] };
