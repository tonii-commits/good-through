# For the content team

**To write something new.** In Slack, type `/write photographers: ` and then the tax expert's note. Add `s corp` after the audience if that's who it's for. You get four drafts back.

**If it says Held.** A number is old, wrong or can't be proven. The message says which one and why. Fix the note and send it again.

**To approve.** Only people on the list can. Read the words, not just the numbers. The check can't tell if advice is right for someone.

**When a tax number changes.** You get a message with the new number and every article that uses the old one. Open the official page, confirm it, then add it to `facts.js`. The IRS mileage page can run behind the news release, so check the IRS newsroom in late December.

**When you fix an article,** fix the AI Summary too. That's where I found a leftover.

**Every December:** add next year's numbers to `facts.js` as they come out. Social Security comes out in October, retirement limits in November, and mileage in December.

## Setup

1. Import `n8n/good-through.json`.
2. Add your Slack signing secret, Claude key and Sanity token as n8n credentials.
3. Replace `ADD-SLACK-USER-ID`, `ADD-PROJECT-ID` and `ADD-YOURS`.
4. Point your Slack `/write` command and buttons at the webhook.
5. Start with one tax expert and one kind of article for two weeks.
