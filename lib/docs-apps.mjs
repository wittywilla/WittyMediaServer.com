// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The apps on the docs page (content/docs-apps.json), and what every docs page shares: the list of an
// app's guides at the side, its icon, and the look of a guide's text.
import fs from 'node:fs'
import path from 'node:path'
import { icon, btn } from './layout.mjs'
import { CHANNELS, channelName } from './channels.mjs'
import { esc, hash, longDate, readJSON } from './util.mjs'

/** Reads the apps, finds each one's icon, and writes the stylesheet with their colours. */
export function loadApps({ root, d, save }) {
  const { groups, apps } = readJSON(path.join(root, 'content', 'docs-apps.json'))
  for (const a of apps) {
    if (!groups.some((g) => g.id === a.group)) throw new Error(`content/docs-apps.json: ${a.id} is in the group ${a.group}, which isn't there`)
    const own = path.join(root, 'images', 'docs-apps', `${a.id}.svg`)
    const mod = d.modules.find((m) => m.id === a.id)
    if (fs.existsSync(own)) { save(`images/docs-apps/${a.id}.svg`, fs.readFileSync(own)); a.icon = `/images/docs-apps/${a.id}.svg` }
    a.icon ||= mod?.icon64
    if (!a.icon) throw new Error(`content/docs-apps.json: ${a.id} has no icon. Add images/docs-apps/${a.id}.svg`)
    if (mod) a.page ||= `/modules/${a.id}/`
    a.path = `/docs/${a.id}/`
    a.views = {} // what there is to read for each branch: { alpha: { manual, guides } }
    a.releases = [] // newest first
    a.manual ||= []
    a.guides ||= []; a.also ||= []; a.next ||= []; a.docs ||= []
  }
  // Colours can't be style attributes (the page's security policy), so they're a small stylesheet for
  // the docs only. It also lets an app's icon grow into its page where the browser can do that.
  const css = `${apps.map((a) => `.app-${a.id}{--app:${a.color}}`).join('\n')}
@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}
${apps.map((a) => `.app-${a.id} :is(.dk-ico,.hero-ico) img{view-transition-name:ico-${a.id}}`).join('\n')}}
`
  save('docs/apps.css', css)
  return { groups, apps, head: `<link rel="stylesheet" href="/docs/apps.css?v=${hash(css, 8)}">\n` }
}

/** A name that may only break between its words: Witty|Media|Server. */
export const breakable = (name) => esc(name).replace(/([a-z])(?=[A-Z])/g, '$1<wbr>')

export const appIcon = (a, size) => `<img class="app-ico" src="${esc(a.icon)}" alt="" width="${size}" height="${size}" decoding="async">`

/** Where an app's docs for a branch are: its own page for the branch it starts on, and one below it for others. */
export const homeOf = (a, branch) => branch === a.start ? a.path : `${a.path}${branch}/`

/** The guides of one app for a branch, in their parts: [{ title, items: [{ title, path }] }]. */
export function parts(d, a, branch) {
  const v = a.views[branch]
  const out = [{ title: '', items: [{ title: 'Overview', path: homeOf(a, branch) }] }]
  if (a.id === 'wittymediaserver' && branch !== 'testing') for (const g of d.docs.groups) out.push({ title: g.title, items: g.items })
  else if (v.guides.length) out.push({ title: 'Guides', items: v.guides })
  return out
}

export function side(d, a, branch, here) {
  return `<a class="docs-all" href="/docs/">${icon('back')}All apps</a>
    <p class="docs-app app-${a.id}">${appIcon(a, 32)}<span>${esc(a.name)}<small>${esc(channelName(branch))}</small></span></p>
    ${parts(d, a, branch).map((p) => `<div class="docs-nav-group">${p.title ? `<h2>${esc(p.title)}</h2>` : ''}<ul>${p.items.map((x) => `<li><a href="${x.path}"${x.path === here ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></div>`).join('\n    ')}`
}

/** The same list as a menu above the text, on a phone. */
export const sideMenu = (d, a, branch, here) => `<details class="docs-menu">
      <summary>${icon('menu')}<span>Guides</span><span class="here">${esc(a.name)}</span></summary>
      <nav aria-label="Guides">
        ${side(d, a, branch, here)}
      </nav>
    </details>`

export const crumbs = (a, branch, last) => `<p class="doc-crumb"><a href="/docs/">Docs</a><span aria-hidden="true">/</span><a href="${homeOf(a, branch)}" class="app-${a.id}">${appIcon(a, 22)}${esc(a.name)}</a>${last ? `<span aria-hidden="true">/</span><span class="last">${esc(last)}</span>` : ''}</p>`

export const tocList = (toc) => `<ol>${toc.map((t) => `<li><a href="#${t.id}">${t.html}</a></li>`).join('')}</ol>`
export const tocSmall = (toc) => toc.length > 1 ? `<details class="doc-toc-small">
      <summary>${icon('list')}On this page</summary>
      <nav aria-label="On this page">${tocList(toc)}</nav>
    </details>` : ''
export const tocSide = (toc) => toc.length > 1 ? `<aside class="doc-toc" aria-labelledby="toc-title">
    <h2 id="toc-title">On this page</h2>
    <nav aria-label="On this page" data-toc>${tocList(toc)}</nav>
  </aside>` : ''

export function pager(list, here) {
  const i = list.findIndex((x) => x.path === here)
  const prev = list[i - 1], next = list[i + 1]
  if (i < 0 || (!prev && !next)) return ''
  return `<nav class="doc-pager" aria-label="Previous and next guides">
      ${prev ? `<a class="card prev" href="${prev.path}" rel="prev"><span class="label">${icon('back')}Previous</span><strong>${esc(prev.title)}</strong></a>` : '<span></span>'}
      ${next ? `<a class="card next" href="${next.path}" rel="next"><span class="label">Next${icon('arrow')}</span><strong>${esc(next.title)}</strong></a>` : ''}
    </nav>`
}

const NOTES = { NOTE: ['note', 'Note'], TIP: ['tip', 'Tip'], IMPORTANT: ['note', 'Important'], WARNING: ['warning', 'Careful'], CAUTION: ['warning', 'Careful'] }

/**
 * Gives a guide's plain HTML the look of our articles: numbered steps, notes from GitHub's
 * "> [!NOTE]" quotes, and tables that become small cards on a phone.
 */
export function polish(html) {
  html = html.replace(/<blockquote><p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*([\s\S]*?)<\/blockquote>/g, (_, k, rest) =>
    `<aside class="ab ab-note ${NOTES[k][0]}"><p class="ab-title">${NOTES[k][1]}</p><p>${rest}</aside>`)
  html = html.replace(/^<ol>/gm, '<ol class="doc-steps">')
  return html.replace(/<div class="table-wrap"([^>]*)><table><thead><tr>([\s\S]*?)<\/tr><\/thead><tbody>([\s\S]*?)<\/tbody><\/table><\/div>/g, (_, attrs, head, body) => {
    const names = [...head.matchAll(/<th>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim())
    const rows = body.replace(/<tr>([\s\S]*?)<\/tr>/g, (_, cells) => {
      let i = -1
      return `<tr role="row">${cells.replace(/<td>/g, () => { i++; return `<td role="cell"${i && names[i] ? ` data-label="${names[i]}"` : ''}>` })}</tr>`
    })
    return `<div class="table-wrap doc-table"${attrs}><table role="table"><thead role="rowgroup"><tr role="row">${head.replace(/<th>/g, '<th role="columnheader" scope="col">')}</tr></thead><tbody role="rowgroup">${rows}</tbody></table></div>`
  })
}

// ---------- which version ----------

/**
 * Two choices: the branch, then the release. Branches are links, so they work without a script;
 * so does the list of releases that stands in for the drop-down there.
 * `same` gives the page for the same job in another branch: { testing: '/docs/next/install/' }.
 */
export function versionPicker(a, branch, { release, same = {} } = {}) {
  const list = a.releases.filter((r) => r.branch === branch)
  const newest = list[0]
  const option = (r) => [r === newest ? same[branch] || homeOf(a, branch) : r.path, `${r.version}, ${longDate(r.date)}${r === newest ? ' (current)' : ''}`, r === (release || newest)]
  const options = list.length ? list.map(option) : [[homeOf(a, branch), a.repo ? 'The newest work, no release yet' : 'Comes with WittyMediaServer', true]]
  return `<div class="ver-box" role="group" aria-label="Version of these docs">
    <div class="ver-step"><span class="ver-label"><b aria-hidden="true">1</b>Branch</span>
      <ul class="ver-branches">${CHANNELS.map((c) => a.views[c.id] || a.releases.some((r) => r.branch === c.id)
        ? `<li><a href="${same[c.id] || homeOf(a, c.id)}"${c.id === branch ? ' aria-current="true"' : ''}>${c.name}</a></li>`
        : `<li><span class="off">${c.name}<span class="sr-only">, nothing here yet</span></span></li>`).reverse().join('')}</ul></div>
    <div class="ver-step"><label class="ver-label" for="ver-release"><b aria-hidden="true">2</b>Release</label>
      ${options.length > 1 ? `<select id="ver-release" data-ver-release>${options.map(([href, name, on]) => `<option value="${esc(href)}"${on ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>
      <noscript><ul class="ver-all">${options.map(([href, name, on]) => `<li><a href="${esc(href)}"${on ? ' aria-current="true"' : ''}>${esc(name)}</a></li>`).join('')}</ul></noscript>` : `<span class="ver-one" id="ver-release">${esc(options[0][1])}</span>`}</div>
  </div>`.replace('<label class="ver-label" for="ver-release">', options.length > 1 ? '<label class="ver-label" for="ver-release">' : '<span class="ver-label">').replace('Release</label>', options.length > 1 ? 'Release</label>' : 'Release</span>')
}

const EARLY = ['testing', 'nightly', 'alpha']

/** What to expect of this version: said loudly for an old release or one written in Go. */
export function versionNote(d, a, branch, release) {
  if (!EARLY.includes(branch)) return ''
  const name = channelName(branch)
  const newest = a.releases.find((r) => r.branch === branch)
  const r = release || newest
  const what = r ? `${a.name} ${r.version}` : `${a.name} in ${name}`
  const go = r ? r.go : a.views[branch]?.go
  const old = !!release && release !== newest
  const report = btn(d.site.docs.issues, 'Report a bug', { iconName: 'external', external: true })
  if (!old && !go) return `<p class="ver-mild">Bugs and changes are expected in ${name}. <a href="${esc(d.site.docs.issues)}" rel="noopener">Report what you find</a>.</p>`
  const says = old
    ? `<p><strong>${esc(what)}</strong> ${go ? 'is written in Go and ' : ''}isn’t the current ${name} release. Bugs are expected in Testing, Nightly and Alpha, and fixes only go into newer versions.</p>`
    : `<p><strong>${esc(what)}</strong> is ${r ? `the newest ${name} release` : 'the newest there is'}, but it’s written in Go, and the project is being rewritten in Rust. Bugs are expected in it.</p>`
  const next = old ? btn(homeOf(a, branch), `Go to ${newest.version}`, { kind: 'primary', iconName: 'arrow', after: true })
    : a.views.testing && branch !== 'testing' ? btn(homeOf(a, 'testing'), 'See the testing version', { iconName: 'arrow', after: true }) : ''
  return `<aside class="ab ab-note warning ver-note"><p class="ab-title">${old ? 'This is an old version' : 'This version won’t get fixes'}</p>
    ${says}
    <p>Problems in this version, and mistakes in its documentation, won’t be fixed. If the same problem is in a current release${go ? ' written in Rust' : ''}, please report it.</p>
    <div class="btn-row">${next}${report}</div></aside>`
}
