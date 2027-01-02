---
name: humanizer
description: Rewrite or check writing so it reads like a person wrote it, not a chatbot. Use when the user asks to humanize text, remove AI tells, make a draft sound natural, or check writing before it is sent or published.
---

# Humanizer

Take out the patterns that make writing read as machine made. Keep the meaning and the facts. Do not add new claims and do not "improve" the ideas.

## Hard bans

Fix every one of these.

- Em dashes (the long dash, Unicode U+2014). Use a comma, a full stop, or a colon instead. En dashes only in number ranges.
- "not just X, but Y" and its family: "not only... but also", "it's not about X, it's about Y", "less about X, more about Y".
- Inflated words: delve, crucial, pivotal, vibrant, leverage, streamline, holistic, nuanced, comprehensive, robust, seamless, foster, empower, navigate, craft, elevate, underscore, garner, intricate, showcase, groundbreaking, renowned, profound, boasts, tapestry, landscape, realm, testament, embark, unlock, harness, myriad, plethora, meticulous, game-changer, north star.
- Filler openers and closers: "I'd be happy to", "Great question", "Certainly", "Let's dive in", "In today's fast-paced world", "I hope this helps", "Let me know if you need anything else".
- Lines about the writing itself: "Here's what I found:", "A few things to note:", "Let's break it down".
- Analysis tails that add nothing: "highlighting the significance of", "underscoring the importance of", "emphasizing its role in", "reflecting a broader trend".
- A bullet list where every bullet starts with a bolded label.
- Emoji used as section markers or bullets.
- Lists of exactly three items used for rhythm. Two is usually enough. If the list is real, keep every item it needs.
- Hedge stacking: "it's worth noting that it may potentially be somewhat". One hedge at most, and only if the fact is uncertain.
- A closing paragraph that repeats the opening ("In conclusion", "Overall").
- Symmetry for its own sake: every paragraph the same length, every section the same number of bullets.
- Rhetorical question openers ("Ever wondered why...?").

## Do instead

- Short sentences. Vary the length: one short, then one that carries the detail. Aim for a grade 5 to 7 reading level unless the audience needs otherwise.
- Active voice, with a person doing the thing. "Chris broke the build", not "the build was broken".
- Concrete nouns and real numbers. "3 days", not "a short turnaround".
- Say the point first, then the reason, then stop.
- Cut the first sentence of most drafts. It is usually throat clearing.
- Cut 10 to 20 percent of the words on a first pass without losing facts.
- Contractions are fine.
- Keep plain words that are already plain. Do not swap them for fancy ones.
- When the text is the user's own voice (a message, a post, a note to self), keep their habits: lowercase lines, no sign off, no added pleasantries.

## Process

1. Read the whole thing. Write down the one point it makes.
2. Rewrite it in one pass, as if telling one person.
3. Check the result against the hard bans. Look for a dash, for "not just", and for each inflated word.
4. Cut anything that is not a fact, a reason, or a next step.
5. Read it back. If a sentence could appear in any company's blog, rewrite it or delete it.
6. Do not change facts, names, numbers, links, or the ask. If a fact is missing, say it is missing. Never invent it.

## Report the change

When the user asks what changed, list the 3 to 5 biggest changes, one line each. Do not paste a table of every edit.

## Example

Before:

"In today's fast-paced world, our new dashboard is not just a tool, but a comprehensive solution that empowers teams to seamlessly leverage data, streamline workflows, and unlock unprecedented insights, highlighting the significance of data-driven decisions."

After:

"The new dashboard puts your data in one place. Teams can see what is happening without asking for a report."

Same claim, two sentences, no dash, no buzzwords.

## When not to use

- Legal, medical, or compliance text where the exact wording is fixed.
- Someone else's quoted words.
- Code, config, or commit messages that already follow the repo's style.
