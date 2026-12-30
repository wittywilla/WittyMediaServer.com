---
title: How to write an article
slug: article-guide
summary: Every block a news article can use, what each is for, and how to write it. Only shown when the site is built with --guide.
date: 2026-12-30
contents: true
---

:::short
- Write for a phone first. Most people read on one.
- One idea in each paragraph, two to four sentences long.
- Use a block when it makes something clearer, never to decorate.
:::

## Before you start

### Look at this guide

Run `node build.mjs --offline --guide` and open `/news/article-guide/`. Each example shows what you write, then what it looks like. The published site never has this page.

### Set up the top of the file

Copy `_template.md`. Besides the title, summary and picture, these lines help a long article:

- **contents: true** shows a list of the article's parts. Use it from about four parts up.
- **slug: its-address** gives the article an address of its own.
- The reading time is worked out for you.

## How to shape it

### Parts, then sections

Use `##` for the few big parts and `###` for the sections in them. If an article has more than six `##` headings, group them.

### A rhythm that's easy to read

:::steps
- Say it first | Open each section with its point, in one sentence.
- Then show it | Give the facts, in the block that fits them.
- Then say why it matters | One short paragraph. Leave out what the reader has already understood.
:::

### Which block to use

:::compare
- You have | Use | Not
- Two or three figures | stats | a paragraph full of numbers
- Things that happened, with dates | timeline | a list
- A few examples of one kind | cards | long bullet points
- Two things to compare | compare | a plain table
- One line people should remember | pull | bold text everywhere
:::

## The blocks

A block starts with three colons and its name, and ends with three colons alone. To put one block inside another, give the outer one four colons. A mistake stops the build and says what's wrong.

### short

The whole article in a few lines, right at the top. Add your own title after the name if you like.

::::show
:::short
- What happened.
- Why it matters to you.
:::
::::

### stats

One to four figures. The number, a bar, then what it means.

::::show
:::stats
- [5](https://example.com) | apps you can use today
- 0 | trackers on this site
:::
::::

### timeline

What happened, in order. The date, a bar, then the event. A title is optional.

::::show
:::timeline The first month
- November 2 | The first release.
- November 16 | The second, with a **new player**.
:::
::::

### cards

A few examples of the same kind. Each gets a card with a short title. `:::cards two` sets them in two columns on a wider screen; use it for an even number.

::::show
:::cards
- At home | Watch on the TV in the living room.
- On the way | Take the album you like with you.
:::
::::

### steps

Things to do, in order. They're numbered for you.

::::show
:::steps
- Download it | Pick your computer on the download page.
- Open it | It asks for your language first.
:::
::::

### compare

The first line is the headings. Use a full stop for an empty first heading. On a phone, each row becomes a card.

::::show
:::compare
- . | Before | Now
- Price | Free | Still free
- Screens | One | As many as you like
:::
::::

### pull

The one line to remember. At most two in an article. After the name, you can say who said it.

::::show
:::pull WittyWilla
Your media belongs at home.
:::
::::

### note, tip and warning

Something beside the main story. Add your own title after the name if you like.

::::show
:::note
This is still being built.
:::
::::

::::show
:::warning Make a copy first
Alpha versions can lose data.
:::
::::

### more

Details that not everyone needs, folded away. The words to press come after the name.

::::show
:::more How we checked
We read the source, then tried it ourselves.
:::
::::

### picture

A picture with a caption. Describe it for people who can't see it. `:::picture wide` lets it stand out past the text on a computer.

::::show
:::picture
![The WittyMediaServer logo](/images/icon-512.png)
Our logo.
:::
::::

### Another article, inside this one

`{{article: its-address}}` on a line of its own shows that article's text, one heading level down. The text is written once, so both always match.

## Before you publish

- Read it aloud. If you run out of breath, split the sentence.
- Every fact about someone else has a link to where it comes from.
- An opinion says it's an opinion.
- A picture made with AI has an `artAI` line.
- Look at it on a phone, or in a window about 390 wide.
