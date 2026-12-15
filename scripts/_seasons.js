// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Which holidays are on today, from content/quips.json (the build puts it in
// window.WMS_QUIPS, with each holiday's dates worked out: see lib/quips.mjs).
// The headline (scripts/hero.js) and the top-bar name (scripts/brand.js) mix
// their lines in, and the nearest holiday that has them dresses the logo up: its own colours,
// and hats, headbands, badges or charms.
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

  // The nearest holiday that dresses the logo up does: its colours, and each decoration in its place.
  const dressed = on.find((s) => s.decor.length || s.logo)
  const logo = document.querySelector('.topbar .brand img')
  if (!dressed || !logo) return
  if (dressed.logo) logo.src = `/images/decor/logo-${dressed.logo}.svg`
  for (const d of dressed.decor) {
    const img = document.createElement('img')
    img.className = `logo-decor place-${d.place}`
    img.src = `/images/decor/${d.image}.svg`
    img.alt = ''
    img.setAttribute('aria-hidden', 'true')
    logo.after(img)
  }
  logo.closest('.brand')?.classList.add('dressed')
})()
