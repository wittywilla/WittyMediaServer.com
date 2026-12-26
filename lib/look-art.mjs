// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// A small drawing of each of the server's looks, made from its own data: where the menu sits,
// how Home is laid out, and its colors. Drawings, not screenshots.
import { esc } from './util.mjs'

const rect = (x, y, w, h, fill, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${esc(fill)}"/>`
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')

// Each desktop menu: what it draws, and the box left over for the page.
const NAV = {
  topTabs: (c) => [many(4, (i) => rect(46 + i * 18, 5, 14, 6, i ? c.surface : c.accent, 3)), [8, 16, 144, 78]],
  floatingGlassBar: (c) => [rect(30, 4, 100, 10, c.surface, 5) + many(4, (i) => rect(40 + i * 21, 7, 15, 4, i ? c.fg : c.accent)), [8, 20, 144, 74]],
  sidebar: (c) => [rect(0, 0, 36, 100, c.surface, 0) + many(5, (i) => rect(6, 10 + i * 11, 24, 5, i ? c.fg : c.accent)), [42, 8, 112, 86]],
  rail: (c) => [rect(0, 0, 14, 100, c.surface, 0) + many(5, (i) => rect(4, 10 + i * 12, 6, 6, i ? c.fg : c.accent)), [20, 8, 134, 86]],
  railDrawer: (c) => [rect(0, 0, 14, 100, c.surface, 0) + many(5, (i) => rect(4, 10 + i * 12, 6, 6, i ? c.fg : c.accent, 3)), [20, 8, 134, 86]],
  cableBar: (c) => [rect(0, 0, 160, 14, c.surface, 0) + rect(6, 4, 30, 6, c.accent, 0), [8, 20, 144, 74]],
  bevelBar: (c) => [rect(6, 4, 148, 11, c.surface, 2) + many(4, (i) => rect(12 + i * 36, 7, 28, 5, i ? c.fg : c.accent, 1)), [8, 20, 144, 74]],
  crossbar: (c) => [many(6, (i) => rect(12 + i * 25, 24, 10, 10, i === 1 ? c.accent : c.surface, 5)), [34, 40, 92, 54]],
  teleKeys: (c) => [rect(0, 0, 160, 10, c.surface, 0) + ['#ff0000', '#00ff00', '#ffff00', '#00ffff'].map((k, i) => rect(8 + i * 37, 90, 33, 6, k, 0)).join(''), [8, 16, 144, 68]],
}

// The page inside that box: a large picture on top where the look has one, then its rows.
function home(c, { hero, rows }, [x, y, w, h]) {
  let out = '', top = y
  if (hero === 'billboard' || hero === 'banner') {
    const hh = h * (hero === 'billboard' ? .48 : .3)
    out += rect(x, top, w, hh, c.surface) + rect(x + 6, top + hh - 14, w * .35, 4, c.fg) + rect(x + 6, top + hh - 7, 18, 4, c.accent)
    top += hh + 5
  }
  const left = y + h - top
  const tiles = (cols, lines) => many(cols * lines, (i) => {
    const tw = (w - (cols - 1) * 4) / cols, th = (left - (lines - 1) * 4) / lines
    return rect(x + (i % cols) * (tw + 4), top + Math.floor(i / cols) * (th + 4), tw, th, i ? c.surface : c.accent)
  })
  if (rows === 'list' || rows === 'crossbar') out += many(Math.floor(left / 9), (i) => rect(x, top + i * 9, rows === 'list' ? w : w * .7, 6, i ? c.surface : c.accent, 1))
  else if (rows === 'tiles') out += tiles(3, 1)
  else if (rows === 'widgets') out += tiles(4, 2)
  else if (rows === 'carousel') out += [.14, .2, .26, .2, .14].reduce((a, part, i) => {
    const cw = w * part - 4, ch = i === 2 ? left : i % 2 ? left * .82 : left * .64
    return [a[0] + rect(a[1], top + (left - ch) / 2, cw, ch, i === 2 ? c.accent : c.surface), a[1] + cw + 5]
  }, ['', x])[0]
  else out += tiles(rows === 'library' ? 4 : rows === 'overlap' ? 3 : 6, left > 45 ? 2 : 1)
  return out
}

export function lookArt(look, themes) {
  const theme = themes.find((t) => t.id === look.theme)
  const c = { ...look.preview, fg: theme?.colors.fg2 || '#888888' }
  const [menu, box] = (NAV[look.nav?.desktop] || NAV.topTabs)(c)
  return `<svg class="look-art" viewBox="0 0 160 100" aria-hidden="true" focusable="false">${rect(0, 0, 160, 100, c.bg, 0)}${menu}${home(c, look.home || {}, box)}</svg>`
}
