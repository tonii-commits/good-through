---
name: make-cards
description: Make on-brand LinkedIn cards from an approved piece. Use when someone asks for a carousel, quote card or number card.
---
1. Start from a piece a tax expert approved. If it isn't approved, stop.
2. Brand rules are in `BRAND` in `cards.js`: two colors plus white, one typeface, one idea per card, logo bottom left, source bottom right.
3. Use four cards: who it's for, the number, what it means for them, what counts.
4. Keep the big line under six words and the small line under twelve. Write every number the way the approved piece does, with its year.
5. Run `check_draft` on the words from all four cards together.
6. Draw them with `card()` and look at each one. Nothing should touch the edge or run past the logo.
