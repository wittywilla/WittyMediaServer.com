#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// WittyMediaServer.com - The website of WittyMediaServer and every project under it.
// Copyright (C) 2026 WittyWilla and contributors
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published
// by the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.

// Checks the built site and the words we write, so pages stay consistent:
//   node check.mjs        check site/ as it was last built
// build.mjs runs the same checks at the end of every build.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkQuips } from './lib/quips.mjs'

// Names that never appear on the site: other media servers. Stored encoded so
// they aren't written out in this repository either.
const NEVER = ['UGxleA==', 'SmVsbHlmaW4=', 'QW1wQ2hvcg==', 'RW1ieQ=='].map((b) => Buffer.from(b, 'base64').toString())

// The one exception: a news article about one of them may name it, in the
// article itself and in its title, summary and button wherever other pages show them.
// Every other page, and every other name, is still checked.
// The Ampchor article may name all of them: it sets out what came before Ampchor.
const NAMED_IN = Object.fromEntries(NEVER.map((name) => [name, 'content/news/2026-12-10-about-ampchor.md']))
// Two more articles say why we wrote that one, so they may name Ampchor, and only Ampchor.
const ALSO = { [NEVER[2]]: ['content/news/2026-12-30-hate-ai.md', 'content/news/2026-12-30-moving-from-claude-to-chatgpt.md'],
  // Recommended to people who would rather not use software made with AI.
  ...Object.fromEntries([0, 1, 3].map((i) => [NEVER[i], ['content/made-with-ai.md']])) }
// The renamer's documentation says which players and servers its files are for.
const COMPATIBLE = /(^|\/)docs\/wittymediarenamer\//
const ALSO_PAGES = { [NEVER[2]]: ['news/why-i-hate-ai-yet-i-still-use-it/index.html', 'news/moving-from-claude-to-chatgpt/index.html'], ...Object.fromEntries([0, 1, 3].map((i) => [NEVER[i], ['made-with-ai/index.html']])) }
const plain = (t) => t.replace(/&#39;|&apos;|[‘’]/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ')

// How we spell things. Checked in what we write (content/ and lib/), not in
// release notes fetched from GitHub, which say what they said.
const WORDS = [
  [/Plasma Big ?Screen/g, 'Plasma Bigscreen'],
  [/\bcatalogue/gi, 'catalog'],
  [/\bBlu-Ray|\bBluray\b|\bBlu Ray\b/g, 'Blu-ray'],
  [/\bWitty ?media ?server\b(?<!WittyMediaServer)/g, 'WittyMediaServer'],
  [/\bWitty Media Client\b|\bWittymediaclient\b/g, 'WittyMediaClient'],
  [/\bDVD's\b/g, 'DVD’s (curly apostrophe)'],
  [/\bclick here\b/gi, 'a link that says where it goes'],
  [/\buser's\b|\bthe user\b/gi, '“you” and “your”'],
]

export function check({ root, out, d }) {
  const problems = []
  const err = (message) => problems.push({ level: 'error', message })
  const warn = (message) => problems.push({ level: 'warning', message })
  const rel = (f) => path.relative(root, f).replace(/\\/g, '/')

  // ---- our own words ----
  const ours = [...walk(path.join(root, 'content')), ...walk(path.join(root, 'lib'))].filter((f) => /\.(md|json|mjs)$/.test(f))
  for (const f of ours) {
    const text = fs.readFileSync(f, 'utf8')
    for (const name of NEVER) {
      // A link to the named article's page is fine anywhere: its address isn't the name said aloud.
      const md = NAMED_IN[name]
      const seen = md ? text.split(`/news/${path.basename(md, '.md').replace(/^\d{4}-\d{2}-\d{2}-/, '')}/`).join(' ') : text
      if (md !== rel(f) && !ALSO[name]?.includes(rel(f)) && new RegExp(`\\b${name}\\b`, 'i').test(seen)) err(`${rel(f)} names another media server`)
    }
    for (const [re, want] of WORDS) {
      re.lastIndex = 0
      const m = re.exec(text)
      if (m) warn(`${rel(f)}: “${m[0]}”, write ${want}`)
    }
    if (f.endsWith('.md')) {
      const body = text.replace(/^---[\s\S]*?---/, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
      if (/(?<![!\[(])!(?![\[=(])/.test(body.replace(/\]\([^)]*\)/g, ''))) warn(`${rel(f)}: no exclamation marks, please`)
    }
  }

  // ---- the built pages ----
  if (!fs.existsSync(out)) { err('site/ is missing: run node build.mjs'); return problems }
  const files = walk(out)
  const have = new Set(files.map((f) => '/' + path.relative(out, f).replace(/\\/g, '/')))
  const exists = (p) => have.has(p) || have.has(p.replace(/\/?$/, '/index.html'))
  // Each named article's own page, and its title and summary as other pages show them.
  const named = Object.entries(NAMED_IN).filter(([, md]) => fs.existsSync(path.join(root, md))).map(([name, md]) => {
    const text = fs.readFileSync(path.join(root, md), 'utf8')
    const field = (k) => plain((text.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [, ''])[1].trim())
    const page = path.join(out, 'news', path.basename(md, '.md').replace(/^\d{4}-\d{2}-\d{2}-/, ''), 'index.html')
    return { name, page, said: [field('title'), field('summary'), field('button')].filter(Boolean) }
  })
  for (const f of files.filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(f, 'utf8')
    const where = rel(f)
    const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')
    for (const name of NEVER) {
      if (name !== NEVER[2] && COMPATIBLE.test(where)) continue
      if (ALSO_PAGES[name]?.some((p) => where.endsWith(`/${p}`) || where === p)) continue
      let seen = plain(text)
      for (const n of named.filter((n) => n.name === name)) {
        if (n.page === f) seen = ''
        for (const s of n.said) seen = seen.split(s).join(' ')
      }
      if (new RegExp(`\\b${name}\\b`, 'i').test(seen)) err(`${where} shows the name of another media server`)
    }
    for (const m of html.matchAll(/\s(?:href|src)="(\/[^"#?]*)/g)) {
      const p = m[1]
      if (!exists(p)) err(`${where} links to ${p}, which isn't in the site`)
    }
    // Every page says that AI was heavily used (AI_LINE in lib/layout.mjs). Pages that only send people on have no <main>.
    if (html.includes('<main') && !html.includes('class="ai-line"')) err(`${where} doesn't say that the project is built with heavy use of AI`)
    for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) err(`${where} has a picture with no description (alt)`)
    if (!/<title>[^<]+<\/title>/.test(html)) err(`${where} has no title`)
    if (!/<meta name="description" content="[^"]+"/.test(html)) warn(`${where} has no description`)
    if ((html.match(/<h1[\s>]/g) || []).length !== 1 && !where.endsWith('404.html')) warn(`${where} should have exactly one main heading`)
    if (Buffer.byteLength(html) > 200_000) warn(`${where} is ${Math.round(Buffer.byteLength(html) / 1000)} KB; pages should stay under 200 KB`)
    if (/\sstyle="/.test(html)) err(`${where} has a style attribute, which the page’s security policy blocks`)
  }
  // The front page's "New" line is the newest article by the day it was updated, with nothing set by hand.
  const newsDir = path.join(root, 'content', 'news')
  const newest = fs.readdirSync(newsDir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => { const t = fs.readFileSync(path.join(newsDir, f), 'utf8').split(/^---\s*$/m)[1] || ''; const field = (k) => (t.match(new RegExp(`^${k}:\\s*(.*?)\\s*$`, 'm')) || [])[1]; return { f, when: field('updated') || field('date') || f.slice(0, 10), draft: field('draft') === 'true' } })
    .filter((n) => !n.draft).sort((x, y) => y.when.localeCompare(x.when) || y.f.localeCompare(x.f))[0]
  if (newest) {
    const address = `/news/${newest.f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '')}/`
    const home = fs.readFileSync(path.join(out, 'index.html'), 'utf8')
    if (!home.includes(`class="version" href="${address}"`)) err(`the front page’s “New” line doesn’t lead to the newest article, ${address}`)
  }
  // GitHub not answering stops a publish (the workflow looks for these words); repositories that
  // answered with no releases yet are fine, and the pages say "no release yet".
  if (d && d.releasesUnanswered?.length) warn(`no releases were found: is GitHub reachable? It didn't answer for ${d.releasesUnanswered.join(', ')}`)
  else if (d && d.releases.length === 0) warn('nothing released yet on GitHub: the download pages say so')
  if (d && d.modules.length === 0) warn('no modules were found: is the catalog reachable?')
  return problems
}

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.dirname(fileURLToPath(import.meta.url))
  const problems = [...checkQuips(root), ...check({ root, out: path.join(root, 'site') })]
  for (const p of problems) console.log(`${p.level === 'error' ? '✗' : '!'} ${p.message}`)
  const errors = problems.filter((p) => p.level === 'error').length
  console.log(problems.length ? `${errors} problems, ${problems.length - errors} warnings.` : 'All good.')
  process.exitCode = errors ? 1 : 0
}
