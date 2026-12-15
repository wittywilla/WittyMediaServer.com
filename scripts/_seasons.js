// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Which holidays are on today, from content/quips.json (the build puts it in
// window.WMS_QUIPS, with each holiday's dates worked out: see lib/quips.mjs).
// The headline (scripts/hero.js) and the top-bar name (scripts/brand.js) mix
// their lines in, and the nearest holiday with a hat puts it on the logo.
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

  const hat = on.find((s) => s.hat)
  const logo = document.querySelector('.topbar .brand img')
  if (!hat || !logo) return
  const img = document.createElement('img')
  img.className = `logo-hat hat-${hat.hat}`
  img.src = `/images/hats/${hat.hat}.svg`
  img.alt = ''
  img.setAttribute('aria-hidden', 'true')
  logo.after(img)
  logo.closest('.brand')?.classList.add('has-hat')
})()
