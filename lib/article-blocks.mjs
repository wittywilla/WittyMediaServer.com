// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The blocks a news article can use between its paragraphs: number cards, timelines, pull quotes
// and so on. Written as ":::name", its lines, then ":::". content/news/_guide.md shows every one
// of them, and `node build.mjs --guide` publishes that guide into the build at /news/article-guide/.
// To add a block: add a function here, its look in style/article.css, and an example in the guide.
import { esc } from './util.mjs'

/** The "- first | second | third" lines of a block, each split at its bars. Links keep their bars out of it. */
function items(lines, name, min = 2) {
  const out = []
  for (const line of lines) {
    if (!line.trim()) continue
    const m = /^\s*-\s+(.*)$/.exec(line)
    if (m) out.push(m[1])
    else if (out.length && /^\s+/.test(line)) out[out.length - 1] += ` ${line.trim()}`
    else throw new Error(`:::${name} takes lines that start with "- ", not: ${line.trim()}`)
  }
  if (!out.length) throw new Error(`:::${name} is empty`)
  return out.map((t) => {
    const parts = t.split(/\s+\|\s+/)
    if (parts.length < min) throw new Error(`:::${name} needs ${min} parts with " | " between them: ${t}`)
    return parts
  })
}
const title = (arg, tag = 'p') => (arg ? `<${tag} class="ab-title">${esc(arg)}</${tag}>` : '')
const note = (kind, word) => ({ arg, lines, md }) => `<aside class="ab ab-note ${kind}">${title(arg || word)}${md(lines)}</aside>`

/** name: ({ arg, lines, md, inline }) => HTML. `arg` is what follows the name on its first line. */
export const BLOCKS = {
  // The whole article in a few lines, for people who read nothing else.
  short: ({ arg, lines, md }) => `<aside class="ab ab-short">${title(arg || 'The short version')}${md(lines)}</aside>`,
  // The one sentence to remember. Its words are the article's own, or a quote with who said it after " | ".
  pull: ({ arg, lines, inline }) => `<figure class="ab ab-pull"><blockquote><p>${inline(lines.join(' ').trim())}</p></blockquote>${arg ? `<figcaption>${inline(arg)}</figcaption>` : ''}</figure>`,
  stats: ({ lines, inline }) => `<ul class="ab ab-stats">${items(lines, 'stats').map(([n, t]) => `<li><strong>${inline(n)}</strong><span>${inline(t)}</span></li>`).join('')}</ul>`,
  timeline: ({ arg, lines, inline }) => `<div class="ab ab-time">${title(arg)}<ol>${items(lines, 'timeline').map(([when, what]) => `<li><span class="when">${inline(when)}</span><p>${inline(what)}</p></li>`).join('')}</ol></div>`,
  // ":::cards two" sets them in two columns where there's room; best with an even number.
  cards: ({ arg, lines, inline }) => `<ul class="ab ab-cards${arg === 'two' ? ' two' : ''}">${items(lines, 'cards').map(([h, t]) => `<li><strong>${inline(h)}</strong><p>${inline(t)}</p></li>`).join('')}</ul>`,
  steps: ({ lines, inline }) => `<ol class="ab ab-steps">${items(lines, 'steps').map(([h, t]) => `<li><strong>${inline(h)}</strong><p>${inline(t)}</p></li>`).join('')}</ol>`,
  // Two things side by side. On a phone each row becomes a small card, so nothing is squeezed.
  compare: ({ lines, inline }) => {
    const [head, ...rows] = items(lines, 'compare', 3)
    return `<div class="ab ab-compare"><table role="table"><thead role="rowgroup"><tr role="row">${head.map((c) => `<th role="columnheader" scope="col">${c === '.' ? '<span class="sr-only">What</span>' : inline(c)}</th>`).join('')}</tr></thead><tbody role="rowgroup">${rows.map((r) => `<tr role="row">${r.map((c, k) => k ? `<td role="cell"><span class="who" aria-hidden="true">${inline(head[k])}</span><span>${inline(c)}</span></td>` : `<th role="rowheader" scope="row">${inline(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`
  },
  note: note('note', 'Note'),
  tip: note('tip', 'Tip'),
  warning: note('warning', 'Careful'),
  // Folded away until someone asks for it.
  more: ({ arg, lines, md }) => {
    if (!arg) throw new Error(':::more needs the words to press, such as ":::more How we checked"')
    return `<details class="ab ab-more"><summary>${esc(arg)}</summary><div>${md(lines)}</div></details>`
  },
  // A picture with its description, and a caption under it.
  picture: ({ arg, lines, inline }) => {
    const [first, ...caption] = lines.filter((l) => l.trim())
    const m = /^!\[([^\]]+)\]\((\/[^)\s]+)\)$/.exec((first || '').trim())
    if (!m) throw new Error(':::picture starts with ![what it shows](/images/…)')
    return `<figure class="ab ab-pic${arg === 'wide' ? ' wide' : ''}"><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy" decoding="async">${caption.length ? `<figcaption>${inline(caption.join(' '))}</figcaption>` : ''}</figure>`
  },
  // Only for the guide: what you write, then what it looks like.
  show: ({ lines, md }) => `<div class="ab ab-show"><pre class="code" tabindex="0"><code>${esc(lines.join('\n').trim())}</code></pre><div class="result">${md(lines)}</div></div>`,
}

/** ":::name words" at the start of a line opens a block; as many colons, alone, close it. More colons go around fewer. */
export const OPEN = /^(:{3,})\s*([a-z]+)(?:\s+(.*?))?\s*$/

export function block(name, arg, lines, { render, inline }) {
  if (!Object.hasOwn(BLOCKS, name)) throw new Error(`there is no article block called ":::${name}". There are: ${Object.keys(BLOCKS).join(', ')}`)
  return BLOCKS[name]({ arg: arg || '', lines, inline, md: (l) => render(l.join('\n')) })
}

/** The list of an article's parts, from its finished HTML: every h2, with the h3s under it. */
export function contents(html) {
  const parts = []
  for (const [, level, id, text] of html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)) {
    const words = text.replace(/<\/?a\b[^>]*>/g, '')
    if (level === '2') parts.push({ id, words, sub: [] })
    else parts[parts.length - 1]?.sub.push({ id, words })
  }
  if (parts.length < 2) return ''
  // A long list shows only its big parts on a phone, so the article itself isn't screens away.
  const long = parts.reduce((n, p) => n + 1 + p.sub.length, 0) > 14
  const link = (p) => `<a href="#${p.id}">${p.words}</a>`
  return `<nav class="ab-contents${long ? ' long' : ''}" aria-label="In this article"><details open><summary>In this article</summary><ol${parts.some((p) => p.sub.length) ? '' : ' class="flat"'}>${parts.map((p) => `<li>${link(p)}${p.sub.length ? `<ul>${p.sub.map((s) => `<li>${link(s)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol></details></nav>`
}

/** Minutes to read it, at 220 words a minute. */
export const minutes = (html) => Math.max(1, Math.round(html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 220))
