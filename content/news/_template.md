---
title: A short headline that says what changed
summary: One or two sentences for the news list and the home page.
date: 2026-11-10
release: wittywilla/WittyMediaServer v0.6.3-alpha
image: home
draft: true
---

Copy this file to a new name that starts with the date, such as `2026-11-10-what-changed.md`.
The part after the date becomes the page's address: `/news/what-changed/`.

Then change the lines at the top:

- **title** and **summary**: what people see in lists.
- **date**: the day it's published, as year-month-day. The newest article leads the news and the home page.
- **updated**: the day of a big rewrite, if there is one. It counts as the article's newest day.
- **release**: the repository and tag it's about, or delete the line if it isn't about a release.
- **image**: a picture from content/shots.json, such as home, dvd-menu or wittytv-guide, or delete the line.
- **art**: a drawn picture of the article's own, instead of a screenshot: `images/news/art/<name>.webp` at 1600 by 900, with a `.jpg` beside it for link previews. Add **artAlt** (what it shows) **artCredit** (whose logos or work it uses), and **artAI** (the model that made it, such as `Claude Opus 5.6`) whenever AI did. `tools/news-art/art.html` draws ours.
- **draft**: delete this line when it's ready. A draft isn't published.

Write the article here, below the second line of dashes. **Bold**, *italic*, [links](https://example.com),
lists and `code` all work. Plain and short, as in the server's own pages.

To show another article inside this one, write `{{article: its-address}}` on a line of its own, under a heading.

For a longer article, **`_guide.md`** shows every block you can use: a short version, figures, timelines, cards, comparisons, quotes and more. Add `contents: true` at the top for a list of its parts.
