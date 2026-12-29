# Good Through

Finds articles with old tax numbers, writes the fix, and holds it until a tax expert approves.

**[Open it](https://tonii-commits.github.io/good-through/)**

![Good Through](img/preview.webp)

I read ten Collective articles on December 28, 2026 and checked them against the IRS and Social Security. Five needed a fix that day. On January 1 it's nine, because readers start needing 2027 numbers next to the 2026 ones they're filing with. None of the ten named a tax reviewer.

## What's here

| File | What it does |
|---|---|
| `facts.js` | The approved tax numbers, with the first and last good day and the official page |
| `articles.js` | What each article says, in short notes |
| `check.js` | The rules. The page, the workflow and the Claude tools all use this one file |
| `studio.js`, `cards.js` | One expert answer becomes a page, a LinkedIn post with cards, an email and a video script |
| `n8n/` | The workflow: official pages, Slack, Claude, the check, approval, Sanity draft |
| `sanity/schemas.js` | Store each tax number once and let articles point to it |
| `sql/pages.sql`, `measure.js` | Google views through signup and first use, by page, and what to do next |
| `mcp/`, `.claude/skills/` | Four read-only Claude tools and three skills |
| `evals/` | Lines the check has to hold and lines it has to pass |

[GUIDE.md](GUIDE.md) is for the content team. It takes two minutes.

## Try it

```
node --test
node evals/run.js
```

Open the folder in Claude Code and ask "what's out of date on January 1?"

## What I tested

- The check on 68 lines: 44 it should hold, 24 it should pass. It got all of them. They're my own lines, so real drafts will find gaps. Add those to the file.
- The full workflow in n8n on my computer, with stand-ins for Slack, Claude and Sanity. That includes Claude being down, Claude getting a number wrong, a wrong number in the expert's note, someone who isn't allowed to approve, and an official page that changed or broke.
- The Sanity setup with Sanity's own schema checker, and the BigQuery query on sample rows in DuckDB. Neither has run on a real account.

## What it doesn't do

It checks numbers, the 1099-K rule and one common form mix-up. It doesn't check due dates, state rules or advice in plain words. A tax expert still reads everything, and nothing publishes itself.

An unofficial sample by [Tonii Cruz](https://www.linkedin.com/in/toniicruz), built with Claude Code. Not affiliated with Collective. Not tax advice.
