// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// When someone's device asks for reduced motion, the site's animations stay still
// (scripts/hero.js, scripts/brand.js, scripts/_seasons.js). A note says so once, and
// how to see them, until it's dismissed. It's text only: nothing here moves either.
(() => {
  'use strict'
  if (!window.matchMedia) return
  const KEY = 'wms-site-motion-note'
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let seen = false
  try { seen = localStorage.getItem(KEY) === 'seen' } catch { /* storage blocked: show it each visit */ }

  let note = null
  const hide = () => { note?.remove(); note = null }
  const show = () => {
    if (note || seen || !reduce.matches) return
    note = document.createElement('div')
    note.className = 'motion-note'
    note.setAttribute('role', 'status')
    const text = document.createElement('p')
    text.textContent = 'Your device asks for reduced motion, so this site’s animations are switched off: the headline and the name at the top stay still, and holiday logos don’t take turns. Everything else works as usual. To see them, turn off Reduce motion in your device’s accessibility settings.'
    const ok = document.createElement('button')
    ok.type = 'button'
    ok.className = 'btn small primary'
    ok.textContent = 'Got it'
    ok.addEventListener('click', () => {
      seen = true
      try { localStorage.setItem(KEY, 'seen') } catch { /* nothing to keep it in */ }
      hide()
    })
    note.append(text, ok)
    document.body.append(note)
  }
  show()
  reduce.addEventListener?.('change', () => (reduce.matches ? show() : hide()))
})()
