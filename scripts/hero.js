// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The headline's second line cycles through short taglines: a cursor erases one
// back to what it shares with the next and types the rest. Each line stays up long
// enough to read, but not so long that nobody notices it changes. Quicker than the name in the top bar (scripts/brand.js), which
// changes only now and then. Nothing moves for anyone who asks for reduced motion,
// and screen readers hear both lines once, from the hidden label beside it.
(() => {
  'use strict'
  const box = document.querySelector('.hero h1 .hero-type')
  const Q = window.WMS_QUIPS
  if (!box || !Q) return

  // The lines are in content/quips.json. The first stays first; the rest come in a fresh
  // order each visit. Holidays that are on (scripts/_seasons.js) take every other turn,
  // one holiday after another, the nearest first, so each of them gets seen.
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const base = [Q.headline.first, ...shuffle([...Q.headline.lines])]
  const lists = (window.WMS_SEASONS || []).map((s) => shuffle([...s.headline]))
  const seasonal = []
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) seasonal.push(l[i])
  const LINES = seasonal.length ? base.flatMap((line, i) => [seasonal[i % seasonal.length], line]) : base

  // Nothing moves for anyone who asks for reduced motion: a holiday's line just stands in.
  if (!window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (seasonal.length) box.textContent = seasonal[0]
    return
  }

  const HOLD_FIRST = 4000 // before the first change
  const HOLD = 4500       // each line, once typed
  const TYPE = 48, ERASE = 26 // ms a character: about twice the top bar's pace

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const show = (s, caret) => { box.innerHTML = esc(s) + (caret ? '<i class="type-caret"></i>' : '') }

  // The tallest line decides the space the headline takes at this width, so
  // nothing below it moves when a narrow screen wraps the longer one.
  const holder = box.parentElement
  const ghost = document.createElement('span')
  ghost.className = 'hero-measure'
  ghost.setAttribute('aria-hidden', 'true')
  ghost.style.width = `${holder.getBoundingClientRect().width}px`
  holder.after(ghost)
  const fit = () => {
    ghost.style.width = `${holder.getBoundingClientRect().width}px`
    const tallest = Math.max(...LINES.map((l) => { ghost.textContent = l; return ghost.getBoundingClientRect().height }))
    box.style.minHeight = `${Math.ceil(tallest)}px`
  }
  box.style.display = 'block'
  fit()
  addEventListener('resize', fit)

  // Waits while the tab is hidden, or the headline is off screen.
  let seen = true
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { seen = e.isIntersecting }).observe(box)
  const ready = async () => { while (document.hidden || !seen) await sleep(400) }

  // Erases back to what the two lines share, then types the rest.
  const morph = async (from, to) => {
    let keep = 0
    while (keep < from.length && keep < to.length && from[keep] === to[keep]) keep++
    for (let n = from.length; n >= keep; n--) { show(from.slice(0, n), true); await sleep(ERASE) }
    await sleep(160)
    for (let n = keep; n <= to.length; n++) { show(to.slice(0, n), true); await sleep(TYPE + (Math.random() * 24 - 12)) }
  }

  const run = async () => {
    show(LINES[0], true)
    await sleep(HOLD_FIRST)
    for (let i = 0; ; i = (i + 1) % LINES.length) {
      await ready()
      await morph(LINES[i], LINES[(i + 1) % LINES.length])
      await sleep(HOLD)
    }
  }
  run()
})()
