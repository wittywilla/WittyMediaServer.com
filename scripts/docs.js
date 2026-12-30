// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The docs: the icons' tilt and light, the search over every app and guide, and the mark in
// "On this page". Everything on these pages works without it.
(() => {
  const room = document.querySelector('[data-docks]')
  if (room) {
    const tiles = [...room.querySelectorAll('.dk')]
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const light = (tile) => room.style.setProperty('--aura', tile && !tile.classList.contains('undocumented') ? getComputedStyle(tile).getPropertyValue('--app') : '')
    for (const tile of tiles) {
      const face = tile.firstElementChild
      face.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || still.matches || tile.classList.contains('undocumented')) return
        const r = tile.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
        face.style.setProperty('--ry', `${(x - .5) * 34}deg`)
        face.style.setProperty('--rx', `${(.5 - y) * 34}deg`)
        face.style.setProperty('--px', `${x * 100}%`)
        face.style.setProperty('--py', `${y * 100}%`)
      })
      face.addEventListener('pointerenter', () => light(tile))
      face.addEventListener('pointerleave', () => { light(null); face.style.removeProperty('--rx'); face.style.removeProperty('--ry') })
      face.addEventListener('focus', () => light(tile))
      face.addEventListener('blur', () => light(null))
      if (tile.classList.contains('undocumented')) {
        face.addEventListener('click', () => { face.dataset.shake = '' })
        face.addEventListener('animationend', () => { delete face.dataset.shake })
      }
    }

    const box = room.querySelector('[data-find]'), input = box.querySelector('input')
    const hits = room.querySelector('.dk-hits'), guides = [...hits.querySelectorAll('li')]
    const groups = [...room.querySelectorAll('.dk-group')], none = room.querySelector('[data-none]'), said = room.querySelector('[data-found]')
    box.hidden = false
    const find = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
      const fits = (el) => words.every((w) => el.dataset.words.includes(w))
      for (const t of tiles) t.hidden = !fits(t)
      for (const g of groups) g.hidden = !g.querySelector('.dk:not([hidden])')
      for (const g of guides) g.hidden = !words.length || !fits(g)
      const apps = tiles.filter((t) => !t.hidden).length, found = guides.filter((g) => !g.hidden).length
      hits.hidden = !found
      none.hidden = !!(apps + found)
      said.textContent = words.length ? `${apps} app${apps === 1 ? '' : 's'} and ${found} guide${found === 1 ? '' : 's'} found` : ''
    }
    input.addEventListener('input', find)
    addEventListener('pageshow', find) // the browser may bring back what was typed
  }

  const toc = document.querySelector('.doc-toc [data-toc]')
  if (toc) {
    const links = [...toc.querySelectorAll('a')]
    const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    const mark = () => {
      let at = -1
      heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < 140) at = i })
      links.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
    }
    let waiting = false
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; mark() }) } }, { passive: true })
    mark()
  }
})()
