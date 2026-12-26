// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// What each picture was taken on (content/shots.json "taken"): version, branch, layout and theme, said
// once and quietly with the picture, with a link to its own credits, so an outdated one can be found and retaken.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const branchSays = (v) => `${v.branch} branch${v.commit ? ` (${v.commit})` : ''}`

/** One version's line for one picture. */
export function takenMeta(v, id, title, next, short) {
  const anchor = `/credits/#pic-${next ? 'next-' : ''}${id}`
  const theme = next ? `<span data-theme-for="${esc(id)}">${esc(v.theme)}</span>` : esc(v.theme)
  const link = `<a href="${esc(anchor)}">Credits<span class="sr-only"> for this picture: ${esc(title)}</span></a>`
  // Under the front page's top pictures: the same facts in one short line.
  if (short) return `<span class="taken">${esc(v.version)} · ${esc(v.branch)} · ${esc(v.layout)} · ${theme} · ${link}</span>`
  return `<span class="taken">${esc(v.version)}, ${esc(branchSays(v))} · ${esc(v.layout)} layout, ${theme} colors · <a href="${esc(anchor)}">Credits<span class="sr-only"> for this picture: ${esc(title)}</span></a></span>`
}

const PICTURE = /<img\b[^>]*\bsrc="\/images\/(?:next\/)?(?:shots|looks|themed)\/[^>]*>/g

/** The line under one part of a page, for what each version shows there. */
function line(taken, part) {
  const imgs = part.match(PICTURE) || []
  // The front page's top pair says it all in its own one-line caption.
  if (!imgs.length || part.startsWith('<section class="hero"')) return ''
  const captioned = part.includes('class="taken"')
  const seen = (hidden) => imgs.filter((i) => !new RegExp(`class="[^"]*\\b${hidden}\\b`).test(i))
  const from = (list) => [...new Set(list.map((i) => /src="\/images\/next\//.test(i) ? 'next' : 'today'))]
  const say = (kinds) => {
    const { today, next } = taken
    const out = []
    if (kinds.includes('next')) out.push(`${captioned ? 'Pictures from the testing branch' : `Pictures from ${next.version}, ${branchSays(next)},`} are of the in-progress version and will change before release.`)
    if (kinds.includes('today') && !captioned) out.push(`${kinds.includes('next') ? 'Others here are' : 'Pictures here are'} from ${today.version}, ${branchSays(today)}. <a href="/credits/">Picture credits</a>.`)
    else if (kinds.includes('today') && kinds.includes('next')) out.push(`Others here are from ${today.version}.`)
    return out.join(' ')
  }
  const now = from(seen('when-next')), later = from(seen('when-today'))
  const a = captioned && !now.includes('next') ? '' : say(now), b = say(later)
  if (!a && !b) return ''
  return `<p class="taken-line">${a ? `<span class="when-today">${a}</span>` : ''}${b ? `<span class="when-next">${b}</span>` : ''}</p>`
}

/** Adds that line to every top-level section (or page heading) that shows a picture, and to anything left over. */
export function sayTaken(taken, body) {
  if (!taken) return body
  const tag = /<(\/?)(section|header)\b[^>]*>/g
  let depth = 0, start = 0, done = 0, out = '', loose = ''
  for (const m of body.matchAll(tag)) {
    if (!m[1]) { if (!depth++) start = m.index; continue }
    if (!depth || --depth) continue
    const part = body.slice(start, m.index)
    loose += body.slice(done, start)
    out += body.slice(done, start) + part + line(taken, part) + m[0]
    done = m.index + m[0].length
  }
  loose += body.slice(done)
  return out + body.slice(done) + line(taken, loose)
}
