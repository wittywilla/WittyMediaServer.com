// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The version selector on a download page: every release of the page's channel, newest first, with
// its date, its files and its notes. Without a script every version is listed; with one, the chosen
// version shows. News links and old release addresses point at a version's #v-… anchor.
import { esc, longDate, size } from './util.mjs'
import { ext } from './layout.mjs'
import { classify } from './downloads.mjs'
import { render } from './markdown.mjs'

const row = (a, what, detail) => `<a class="file" href="${esc(a.url)}" rel="noopener"><span class="what">${esc(what)}</span><span class="detail">${detail}</span></a>`

function files(r) {
  const c = classify(r.assets)
  const known = c.systems.flatMap((s) => s.files.map((f) => row(f, `${s.name} · ${f.kind}`, `${esc(f.name)} · ${esc(f.archLabel)} · ${size(f.size)}`)))
  const rest = [c.sums, c.sig, ...c.others].filter(Boolean).map((a) => row(a, a.name, size(a.size)))
  return known.length + rest.length ? `<div class="files">${[...known, ...rest].join('')}</div>` : `<p class="muted">No files. ${ext(r.url, 'See it on GitHub')}.</p>`
}

/** Notes come from outside this repository: raw HTML is already shown as text; pictures and
 *  repeated heading ids are taken out too. */
function notes(r) {
  const link = (u) => /^(https?:|#|\/)/i.test(u) ? u : `https://github.com/${r.repo}/blob/${r.tag}/${u.replace(/^\.\//, '')}`
  const md = (text) => render(String(text).replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1'), { headingShift: 2, link }).replace(/(<h\d) id="[^"]*"/g, '$1')
  const parts = [
    r.notes ? md(r.notes) : '',
    !r.notes && r.changelog ? `<h4>Everything in this version</h4>${md(r.changelog)}` : '',
    r.prs.length ? `<h4>Pull requests</h4><ul>${r.prs.map((p) => `<li><a href="${esc(p.url)}" rel="noopener">${esc(p.title)}</a> <span class="muted">#${esc(p.number)}</span></li>`).join('')}</ul>` : '',
  ].join('')
  return parts || `<p class="muted">This release has no notes of its own.${r.compare ? ` ${ext(r.compare, 'See every change on GitHub')}.` : ''}</p>`
}

/** `groups`: [{ key, label, list }], one selector for each product on the page. */
export function versions(groups) {
  const shown = groups.filter((g) => g.list.length)
  if (!shown.length) return ''
  return `<div class="narrow-col stack versions-box" id="versions"><h2 class="center">Versions and release notes</h2>${shown.map((g) => `<div class="stack" data-versions>
    <p class="js-only center rel-pick"><label for="pick-${g.key}">${esc(g.label)} version</label> <select id="pick-${g.key}">${g.list.map((r, i) => `<option value="${r.anchor}">${esc(r.version)}, ${esc(longDate(r.date))}${i ? '' : ' (newest)'}</option>`).join('')}</select></p>
    ${g.list.map((r, i) => `<article class="rel${i ? '' : ' on'}" id="${r.anchor}" tabindex="-1">
      <h3>${esc(r.productName)} ${esc(r.version)}</h3>
      <p class="muted">Released ${esc(longDate(r.date))}. ${ext(r.url, 'On GitHub')}${r.article ? `. <a href="/news/${r.article.slug}/">${esc(r.article.title)}</a>` : ''}</p>
      ${files(r)}
      <details class="more-files"><summary>Release notes<span class="sr-only"> for ${esc(r.productName)} ${esc(r.version)}</span></summary><div class="prose">${notes(r)}</div></details>
    </article>`).join('')}
  </div>`).join('')}</div>`
}
