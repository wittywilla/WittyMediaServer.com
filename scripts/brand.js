// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The name in the top bar, now and then, types itself into the kind of name
// people give their own servers ("Dave’sMediaServer"), then back again.
// WittyMediaServer stays up far longer than any joke name. Nothing moves for
// anyone who asks for reduced motion, and screen readers always hear the real
// name from the link's label.
(() => {
  'use strict'
  const box = document.querySelector('.topbar .brand > span')
  if (!box || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  // [before, highlighted, after]: the highlighted part takes the accent, as "Media" does.
  // The joke names are in content/quips.json; holidays that are on (scripts/_seasons.js)
  // take every other turn, one holiday after another.
  const HOME = ['Witty', 'Media', 'Server']
  const NAMES = window.WMS_QUIPS?.names || []
  const SEASONAL = []
  const lists = (window.WMS_SEASONS || []).map((s) => s.names)
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) SEASONAL.push(l[i])
  const HOLD_HOME_FIRST = 9000   // before the first change
  const HOLD_HOME = 16000        // the real name, between jokes
  const HOLD_JOKE = 2800         // a joke name
  const TYPE = 75, ERASE = 40    // ms a character

  const text = (p) => p.join('')
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  // Shows the first n characters of a name, with "Media" (or its stand-in) in the accent.
  const html = (p, n, typing) => {
    const a = p[0].length, b = a + p[1].length
    const t = text(p).slice(0, n)
    return esc(t.slice(0, a)) + (n > a ? `<b>${esc(t.slice(a, b))}</b>` : '') + esc(t.slice(b)) + (typing ? '<i class="caret" aria-hidden="true"></i>' : '')
  }
  const show = (p, n, typing) => { box.innerHTML = html(p, n, typing) }

  // Only names about the size of the real one are used, and only those that fit the room they
  // have, cursor included. Beside the menu that room is fixed by the stylesheet (style/site.css),
  // so nothing here ever changes the name's size and the menu never moves. On smaller screens
  // the buttons are held to the right edge, so the room is the space before them.
  // Measured on an invisible copy, so the real name never flickers, and again once the font has
  // loaded and whenever the window's size changes, since both change how wide a name is.
  let fits = [], fitsSeasonal = []
  const bar = box.closest('.wrap')
  const fit = () => {
    const nav = bar?.querySelector('.nav'), tools = bar?.querySelector('.tools')
    const room = nav?.offsetWidth || !tools ? box.clientWidth
      : tools.getBoundingClientRect().left - box.getBoundingClientRect().left - 12
    const ghost = document.createElement('span')
    ghost.setAttribute('aria-hidden', 'true')
    ghost.className = 'brand-measure'
    box.after(ghost)
    const measure = (p, caret) => { ghost.innerHTML = html(p, text(p).length, caret); return ghost.getBoundingClientRect().width }
    const home = measure(HOME, false)
    const ok = (p) => measure(p, false) <= home * 1.12 && measure(p, true) <= room + 0.5
    fits = NAMES.filter(ok)
    fitsSeasonal = SEASONAL.filter(ok)
    ghost.remove()
  }
  fit()
  document.fonts?.ready.then(fit)
  let pending = 0
  addEventListener('resize', () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(fit) })

  // Waits while the tab is hidden, or while someone's pointing at or focused on the name.
  const link = box.closest('a')
  let held = false
  link.addEventListener('pointerenter', () => { held = true })
  link.addEventListener('pointerleave', () => { held = false })
  link.addEventListener('focus', () => { held = true })
  link.addEventListener('blur', () => { held = false })
  const ready = async () => { while (document.hidden || held) await sleep(400) }

  // Erases back to what two names share, then types the rest.
  const morph = async (from, to) => {
    const a = text(from), b = text(to)
    let keep = 0
    while (keep < a.length && keep < b.length && a[keep] === b[keep]) keep++
    for (let n = a.length; n >= keep; n--) { show(from, n, true); await sleep(ERASE) }
    await sleep(220)
    for (let n = keep; n <= b.length; n++) { show(to, n, true); await sleep(TYPE + (Math.random() * 40 - 20)) }
  }

  let last = -1, turn = 0, next = 0
  const pick = () => {
    // Every other joke is a holiday's, while one is on.
    if (fitsSeasonal.length && (turn++ % 2 === 0 || !fits.length)) return fitsSeasonal[next++ % fitsSeasonal.length]
    let i
    do i = Math.floor(Math.random() * fits.length); while (fits.length > 1 && i === last)
    last = i
    return fits[i]
  }
  const loop = async () => {
    await sleep(HOLD_HOME_FIRST)
    for (;;) {
      await ready()
      if (!fits.length && !fitsSeasonal.length) { await sleep(HOLD_HOME); continue }
      const name = pick() // the lists can change while it's showing, if the window is resized
      await morph(HOME, name)
      await sleep(HOLD_JOKE)
      await morph(name, HOME)
      show(HOME, text(HOME).length, false)
      await sleep(HOLD_HOME)
    }
  }
  loop()
})()
