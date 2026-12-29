# Good Through

A static page, an n8n workflow and four Claude tools that keep tax articles right. No build step for the page and no dependencies.

- `facts.js` holds the approved tax numbers. `articles.js` holds what each page says. `check.js` holds the rules. `studio.js` writes the four pieces. `cards.js` draws the cards. `measure.js` ranks pages.
- After changing `facts.js`, `articles.js`, `check.js` or `studio.js`, run `node n8n/build.js`.
- Only a person adds a number to `facts.js`, after opening the official page.
- Never add an article you didn't open. Write a short note of what it says. Don't copy it.
- If a number can't be proven, hold it. Never loosen a rule to let a draft through.
- Never publish. Everything ends as a draft that a tax expert approves.
- Explain changes in plain English first. Add a line to `evals/cases.json` for every new rule.
- Check with `node --test`, then open `index.html`.
