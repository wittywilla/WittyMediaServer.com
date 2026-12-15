// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Which holidays are on today, from content/quips.json (the build puts it in
// window.WMS_QUIPS, with each holiday's dates worked out: see lib/quips.mjs).
// The headline (scripts/hero.js) and the top-bar name (scripts/brand.js) mix
// their lines in, and holidays that have them dress the logo up: their own colours, and hats,
// headbands, badges or charms, taking turns with a slow fade when several are on.
// Add ?quip-date=2026-12-20 to any page to see the site as it is on that day.
(() => {
  'use strict'
  const Q = window.WMS_QUIPS
  window.WMS_SEASONS = []
  if (!Q) return
  const pad = (n) => String(n).padStart(2, '0')
  const asked = new URLSearchParams(location.search).get('quip-date') || ''
  const now = new Date()
  const today = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const away = (day) => Math.abs(Date.parse(day) - Date.parse(today))

  // Several can be on at once; the one whose day is nearest comes first.
  const on = []
  for (const s of Q.seasons) {
    const w = s.on.find(([from, to]) => from <= today && today <= to)
    if (w) on.push({ ...s, day: w[2] })
  }
  on.sort((a, b) => away(a.day) - away(b.day))
  window.WMS_SEASONS = on

  // Holidays that dress the logo up do: their own colours, and each decoration in its place.
  // When more than one is on, they take turns, nearest first, fading slowly from one to the next.
  const dressed = on.filter((s) => s.decor.length || s.logo)
  const logo = document.querySelector('.topbar .brand img')
  const brand = logo?.closest('.brand')
  if (!dressed.length || !brand) return
  brand.classList.add('dressed')
  const looks = dressed.map((s) => {
    const parts = []
    const add = (src, cls) => {
      const img = document.createElement('img')
      img.className = `logo-look ${cls}`
      img.src = src
      img.alt = ''
      img.setAttribute('aria-hidden', 'true')
      brand.insertBefore(img, logo.nextSibling)
      parts.push(img)
    }
    // Added in reverse, so decorations sit above the colours.
    for (const d of [...s.decor].reverse()) add(`/images/decor/${d.image}.svg`, `logo-decor place-${d.place}`)
    if (s.logo) add(`/images/decor/logo-${s.logo}.svg`, 'logo-colours')
    return parts
  })
  let showing = 0
  const show = (i) => looks.forEach((parts, j) => parts.forEach((p) => p.classList.toggle('on', i === j)))
  show(0)
  // Nothing changes for anyone who asks for reduced motion: the nearest holiday stays.
  if (looks.length < 2 || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  setInterval(() => { if (!document.hidden) show(showing = (showing + 1) % looks.length) }, 8000)
})()
