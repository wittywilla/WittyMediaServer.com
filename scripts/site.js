// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// wittymediaserver.com: the few things that need a script. Every page works
// without it; this adds the theme picker, the phone menu, filters, the picture
// viewer, copy buttons, and a check for anything newer on GitHub.
(() => {
  'use strict'
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const root = document.documentElement
  const KEY = 'wms-site-theme'
  const store = {
    get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} },
  }
  const session = {
    get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)) } catch { return null } },
    set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch {} },
  }

  // ---------- themes ----------
  const light = matchMedia('(prefers-color-scheme: light)')
  const autoTheme = () => (light.matches ? 'light' : 'default')
  const current = () => store.get(KEY) || autoTheme()

  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  // Things that change without focus moving are read out from here.
  const live = document.createElement('div')
  live.className = 'sr-only'; live.setAttribute('aria-live', 'polite')
  document.body.append(live)
  let liveTimer
  const announce = (text) => { clearTimeout(liveTimer); live.textContent = ''; liveTimer = setTimeout(() => { live.textContent = text }, 120) }

  // Tab and Shift+Tab go round the given controls and no further.
  const visible = (el) => !el.disabled && !el.hidden && el.getClientRects().length > 0
  const trapTab = (e, controls) => {
    const list = controls.filter(visible)
    if (e.key !== 'Tab' || !list.length) return
    const i = list.indexOf(document.activeElement)
    const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i === list.length - 1 || i < 0 ? 0 : i + 1)
    e.preventDefault(); list[next].focus()
  }

  const themeName = (theme) => $(`.swatch[data-theme="${theme}"] .nm`)?.textContent.trim() || theme

  // The in-progress version's pictures follow the site's theme, where that picture was taken in it.
  // Only the address changes, so a picture still loads lazily and keeps its description.
  const themePictures = (theme) => {
    for (const img of $$('img[data-themed]')) {
      const has = img.dataset.themed.split(' ').includes(theme), id = img.dataset.shot
      const src = has ? `/images/themed/${theme}/${id}.webp` : `/images/next/shots/${id}.webp`
      if (img.getAttribute('src') === src) continue
      img.setAttribute('src', src)
      const link = img.closest('a.zoom'); if (link) link.setAttribute('href', src)
      for (const s of $$(`[data-theme-for="${id}"]`)) s.textContent = themeName(has ? theme : 'default')
    }
  }
  const setTheme = (theme) => {
    root.dataset.theme = theme
    themePictures(theme)
    // The browser's own bar takes the page's colour.
    const meta = $('meta[name="theme-color"]')
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim() || meta.content
    // A radio group: the chosen theme is the one stop for Tab, arrows move between them.
    for (const b of $$('.swatch')) { const on = b.dataset.theme === theme; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1 }
    const auto = $('.themes-pop .auto')
    if (auto) {
      const following = !store.get(KEY)
      auto.setAttribute('aria-pressed', String(following))
      const now = $('.auto-now', auto); if (now) now.textContent = ` (${themeName(autoTheme())})`
    }
  }
  // Colours cross-fade over 200 ms where the browser can do it cheaply, all at once
  // otherwise, and at once for anyone who asks for less motion.
  const applyTheme = (theme, instant) => {
    if (theme === root.dataset.theme) return setTheme(theme)
    if (!instant && !calm.matches && document.startViewTransition) document.startViewTransition(() => setTheme(theme))
    else setTheme(theme)
  }
  applyTheme(current(), true)
  light.addEventListener?.('change', () => { if (!store.get(KEY)) applyTheme(autoTheme()) })

  const pop = $('#themes')
  const themeBtn = $('[data-theme-btn]')
  const isOpen = () => !!pop?.hasAttribute('open')
  const closePop = (refocus) => {
    if (!isOpen()) return
    pop.removeAttribute('open'); themeBtn?.setAttribute('aria-expanded', 'false')
    if (refocus) themeBtn?.focus()
  }
  const choose = (theme) => {
    store.set(KEY, theme); applyTheme(theme)
    announce(`${themeName(theme)} theme`)
  }
  themeBtn?.addEventListener('click', (e) => {
    e.stopPropagation()
    if (isOpen()) return closePop()
    setMenu(false)
    pop.setAttribute('open', ''); themeBtn.setAttribute('aria-expanded', 'true')
    ;($('.swatch[aria-checked="true"]', pop) || $('.swatch', pop))?.focus()
  })
  pop?.addEventListener('click', (e) => {
    e.stopPropagation()
    const sw = e.target.closest('.swatch')
    if (sw) choose(sw.dataset.theme)
    if (e.target.closest('.auto')) { store.set(KEY, null); applyTheme(autoTheme()); announce(`Matching your device: ${themeName(autoTheme())} theme`) }
  })
  pop?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); return closePop(true) }
    trapTab(e, [...$$('.swatch[tabindex="0"]', pop), ...$$('button:not(.swatch)', pop)])
    const list = $$('.swatch', pop)
    const i = list.indexOf(document.activeElement)
    if (i < 0) return
    const step = { ArrowRight: 1, ArrowDown: 2, ArrowLeft: -1, ArrowUp: -2 }[e.key]
    const to = e.key === 'Home' ? list[0] : e.key === 'End' ? list[list.length - 1] : step ? list[(i + step + list.length) % list.length] : null
    if (to) { e.preventDefault(); choose(to.dataset.theme); to.focus() }
  })
  // A click outside closes it. Focus goes back to the button unless the click put it somewhere else.
  document.addEventListener('click', () => {
    if (!isOpen()) return
    const a = document.activeElement
    closePop(!a || a === document.body || pop.contains(a))
  })
  // Focus that leaves the picker some other way (a click elsewhere, a screen reader's own keys) closes it.
  pop?.addEventListener('focusout', (e) => { if (e.relatedTarget && !pop.contains(e.relatedTarget) && e.relatedTarget !== themeBtn) closePop() })
  // Footer links can open the picker too.
  for (const a of $$('[data-open-themes]')) a.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); scrollTo({ top: 0 }); themeBtn?.click() })

  // ---------- the phone's More sheet ----------
  const menuBtn = $('.tabbar .menu-btn'), drawer = $('#drawer'), scrim = $('.scrim')
  function setMenu(open) {
    if (!drawer || !menuBtn || drawer.classList.contains('open') === open) return
    drawer.classList.toggle('open', open); scrim?.classList.toggle('open', open)
    menuBtn.setAttribute('aria-expanded', String(open))
    drawer.inert = !open
    if (open) $('a', drawer)?.focus()
  }
  if (drawer) drawer.inert = true
  menuBtn?.addEventListener('click', () => { closePop(); setMenu(!drawer.classList.contains('open')) })
  scrim?.addEventListener('click', () => setMenu(false))
  document.addEventListener('keydown', (e) => {
    if (!drawer?.classList.contains('open')) return
    if (e.key === 'Escape') { setMenu(false); menuBtn.focus() }
    // While the sheet is open, Tab goes round its links and the button that closes it.
    trapTab(e, [...$$('a', drawer), menuBtn])
  })
  matchMedia('(min-width: 1140px)').addEventListener?.('change', (m) => { if (m.matches) setMenu(false) })

  // ---------- Try it: a screen, a layout and colours, and Home in them ----------
  const tryBox = $('[data-try]')
  if (tryBox) {
    let data
    try { data = JSON.parse(tryBox.dataset.try) } catch { data = null }
    if (data) {
      const q = new URLSearchParams(location.search)
      const exps = new Map(data.exps.map((x) => [x.id, x]))
      const names = new Map(data.themes.map((t) => [t.id, t.name]))
      const has = (form, exp, theme) => (data.have?.[form]?.[exp] || []).includes(theme)
      const st = { form: q.get('on') === 'phone' ? 'phone' : 'desktop', exp: exps.has(q.get('look')) ? q.get('look') : data.exps[0].id, theme: null, own: true }
      if (names.has(q.get('colours'))) { st.theme = q.get('colours'); st.own = false } else st.theme = exps.get(st.exp).theme
      const stage = $('.try-stage', tryBox), screen = $('.try-screen', tryBox), img = $('img', screen)
      const ownBtn = $('[data-try-own]', tryBox), keepBtn = $('[data-try-keep]', tryBox)
      const siteTheme = current()
      let want = ''
      const pick = (group, attr, value) => { for (const b of $$(`${group} [${attr}]`, tryBox)) { const on = b.getAttribute(attr) === value; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1 } }
      const show = (say) => {
        // A layout with no pictures on this screen gives way to the first that has some, and a pair with
        // no picture to the layout's own colours, or else the first colours it has.
        const any = (exp) => (data.have?.[st.form]?.[exp] || []).length > 0
        if (!any(st.exp)) st.exp = data.exps.find((e) => any(e.id))?.id || st.exp
        if (!has(st.form, st.exp, st.theme)) { st.theme = has(st.form, st.exp, exps.get(st.exp).theme) ? exps.get(st.exp).theme : (data.have?.[st.form]?.[st.exp] || [st.theme])[0]; st.own = st.theme === exps.get(st.exp).theme }
        const x = exps.get(st.exp), tname = names.get(st.theme) || st.theme
        pick('.seg', 'data-form', st.form); pick('.layouts', 'data-exp', st.exp); pick('.colours', 'data-theme', st.theme)
        for (const b of $$('.colours [data-theme]', tryBox)) b.disabled = !has(st.form, st.exp, b.dataset.theme)
        for (const b of $$('.layouts [data-exp]', tryBox)) b.disabled = !any(b.dataset.exp)
        stage.dataset.form = st.form
        const { w, h } = data.size[st.form]
        const nextPic = !['stable', 'beta', 'alpha'].includes(document.documentElement.dataset.channel) && data.next?.[st.form]?.[st.exp]?.includes(st.theme)
        const src = `/images/${nextPic ? 'next/' : ''}looks/${st.form}/${st.exp}/${st.theme}.webp${data.v || ''}`
        const old = $('[data-try-old]', tryBox)
        if (old) old.hidden = !!nextPic
        want = src
        screen.classList.add('loading')
        const next = new Image(); next.src = src
        const swap = () => {
          if (want !== src) return
          img.width = w; img.height = h; img.src = src
          img.alt = `Home in the ${x.name} layout, with ${tname} colours, on ${st.form === 'phone' ? 'a phone' : 'a computer'}`
          screen.classList.remove('loading')
        }
        ;(next.decode ? next.decode() : Promise.resolve()).then(swap, swap)
        $('[data-try-title]', tryBox).textContent = `${x.name}, in ${tname}`
        $('[data-try-desc]', tryBox).textContent = x.description || ''
        ownBtn.hidden = st.theme === x.theme
        $('span', ownBtn).textContent = `Use ${x.name}’s own colours: ${names.get(x.theme) || x.theme}`
        // The page itself wears the colours being tried, until another page is opened, unless kept.
        // The first time it's at once: a cross-fade as the page opens reads as a flash.
        applyTheme(st.theme, !say)
        keepBtn.hidden = st.theme === (store.get(KEY) || siteTheme)
        const u = new URL(location.href)
        u.searchParams.set('look', st.exp); u.searchParams.set('on', st.form)
        st.own ? u.searchParams.delete('colours') : u.searchParams.set('colours', st.theme)
        history.replaceState(null, '', u)
        if (say) announce(`${x.name}, ${tname}, on ${st.form === 'phone' ? 'a phone' : 'a computer'}`)
      }
      addEventListener('wms-version', () => show(false))
      // Each group is a radio group: one Tab stop, and the arrows move and choose.
      const group = (sel, attr, set) => {
        const box = $(sel, tryBox)
        box.addEventListener('click', (e) => { const b = e.target.closest(`[${attr}]`); if (b && !b.disabled) { set(b.getAttribute(attr)); show(true) } })
        box.addEventListener('keydown', (e) => {
          const list = $$(`[${attr}]`, box).filter((b) => !b.disabled)
          const i = list.indexOf(document.activeElement)
          const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
          if (i < 0 || !d) return
          e.preventDefault()
          const to = list[(i + d + list.length) % list.length]
          set(to.getAttribute(attr)); show(true); to.focus(); to.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        })
      }
      group('.seg', 'data-form', (v) => { st.form = v })
      group('.layouts', 'data-exp', (v) => { st.exp = v; if (st.own) st.theme = exps.get(v).theme })
      group('.colours', 'data-theme', (v) => { st.theme = v; st.own = v === exps.get(st.exp).theme })
      ownBtn.addEventListener('click', () => { st.theme = exps.get(st.exp).theme; st.own = true; show(true) })
      keepBtn.addEventListener('click', () => { store.set(KEY, st.theme); setTheme(st.theme); keepBtn.hidden = true; announce(`${names.get(st.theme)} kept for this site`) })
      show(false)
      const chosen = $('.layouts [aria-checked="true"]', tryBox)
      if (chosen) chosen.parentElement.scrollLeft = chosen.offsetLeft - chosen.parentElement.clientWidth / 2 + chosen.clientWidth / 2
    }
  }

  // ---------- copy buttons ----------
  for (const b of $$('[data-copy]')) {
    b.hidden = !navigator.clipboard
    b.addEventListener('click', async () => {
      const text = $(b.dataset.copy)?.innerText
      if (!text) return
      try {
        await navigator.clipboard.writeText(text.trim())
        const was = b.innerHTML; b.innerHTML = b.dataset.done; b.setAttribute('aria-label', 'Copied'); announce('Copied')
        setTimeout(() => { b.innerHTML = was; b.setAttribute('aria-label', 'Copy') }, 1600)
      } catch {}
    })
  }

  // ---------- filters: modules, news, gallery ----------
  for (const box of $$('[data-filter-list]')) {
    const list = $(box.dataset.filterList)
    const items = $$('[data-tags]', list)
    const chips = $$('.chip[data-value]', box)
    const input = $('input[type="search"]', box)
    const empty = $(box.dataset.empty || '#none')
    const count = $('[data-count]', box)
    const param = box.dataset.param || 'show'
    let value = new URLSearchParams(location.search).get(param) || 'all'
    if (!chips.some((c) => c.dataset.value === value)) value = 'all'
    let said
    const run = (say) => {
      const q = (input?.value || '').trim().toLowerCase()
      let shown = 0
      for (const it of items) {
        const ok = (value === 'all' || it.dataset.tags.split(' ').includes(value)) && (!q || (it.dataset.text || it.textContent).toLowerCase().includes(q))
        it.hidden = !ok
        if (ok) shown++
      }
      for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.value === value))
      if (empty) empty.hidden = shown > 0
      if (count) count.textContent = shown === 1 ? '1 shown' : `${shown} shown`
      // Groups whose items are all hidden hide too.
      for (const g of $$('[data-group]', list)) g.hidden = !$$('[data-tags]', g).some((x) => !x.hidden)
      // Say how many are left, once typing pauses.
      if (say) { clearTimeout(said); said = setTimeout(() => announce(shown ? (shown === 1 ? '1 shown' : `${shown} shown`) : (empty?.textContent.trim() || 'Nothing matches')), say) }
    }
    for (const c of chips) c.addEventListener('click', () => {
      value = c.dataset.value
      const u = new URL(location.href)
      value === 'all' ? u.searchParams.delete(param) : u.searchParams.set(param, value)
      history.replaceState(null, '', u)
      run(1)
    })
    input?.addEventListener('input', () => run(600))
    box.hidden = false
    run()
  }

  // ---------- downloads: point out the visitor's own system ----------
  const sysGuess = (() => {
    const ua = navigator.userAgent, p = navigator.userAgentData?.platform || navigator.platform || ''
    if (/android/i.test(ua)) return 'android'
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
    if (/win/i.test(p) || /windows/i.test(ua)) return 'windows'
    if (/mac/i.test(p) || /mac os/i.test(ua)) return 'macos'
    if (/freebsd/i.test(ua)) return 'freebsd'
    if (/linux|x11/i.test(p + ua)) return 'linux'
    return null
  })()
  if (sysGuess) {
    for (const card of $$(`[data-system="${sysGuess}"]`)) {
      card.classList.add('mine')
      const tag = $('.yours', card); if (tag) tag.hidden = false
      card.parentElement?.prepend(card)
    }
    for (const el of $$(`[data-for-system="${sysGuess}"]`)) el.hidden = false
    archGuess(sysGuess).then((arch) => { if (arch) for (const card of $$(`[data-system="${sysGuess}"]`)) preferArch(card, arch) })
  }
  // Which processor: every Mac browser's user agent says "Intel" whatever the Mac,
  // so ask Chromium's client hints first, then the name WebGL gives the graphics
  // (Apple silicon's are "Apple M…" or "Apple GPU"). A Mac that tells us neither is
  // most likely Apple silicon, which every Mac since 2020 has.
  async function archGuess(sys) {
    try {
      const h = await navigator.userAgentData?.getHighEntropyValues?.(['architecture', 'bitness'])
      if (h?.architecture === 'arm') return 'arm64'
      if (h?.architecture === 'x86') return h.bitness === '32' ? '386' : 'amd64'
    } catch { /* not offered */ }
    if (sys !== 'macos') return /aarch64|arm64/i.test(navigator.userAgent) ? 'arm64' : null
    try {
      const gl = document.createElement('canvas').getContext('webgl')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      const gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER) || '')
      if (/apple (m\d|gpu)/i.test(gpu)) return 'arm64'
      if (/intel|amd|radeon|nvidia/i.test(gpu)) return 'amd64'
    } catch { /* no WebGL */ }
    return 'arm64'
  }
  // Puts that architecture's file first and marks it as the one to get.
  function preferArch(card, arch) {
    const list = $('.files', card)
    const mine = list && $$(`.file[data-arch="${arch}"]`, list)[0]
    if (!mine) return
    for (const f of $$('.file', list)) f.classList.toggle('primary', f === mine)
    list.prepend(mine)
  }
  // Release channels: a pick is remembered on this device until the way back is pressed.
  const rootEl = document.documentElement
  // "Your version": the same setting as the download page's channels.
  for (const pick of $$('[data-version]')) {
    const [, app = '', page] = /^\/download\/((?:reader|player|renamer|relay)\/)?(?:(stable|beta|alpha|nightly|testing)\/)?/.exec(location.pathname) || []
    pick.value = page || rootEl.dataset.channel || 'testing'
    pick.addEventListener('change', () => {
      store.set('wms-site-channel', pick.value)
      if (location.pathname.startsWith('/download/') && location.pathname !== '/download/') return location.assign(`/download/${app}${pick.value}/`)
      rootEl.dataset.channel = pick.value
      dispatchEvent(new Event('wms-version'))
    })
  }
  // The docs version (lib/sections/docs-version.mjs): testing unless another was chosen. At /docs/ an
  // address that points into one version's list shows that list, without changing what was chosen.
  const docsPick = document.querySelector('[data-docs-pick]')
  for (const a of $$('[data-docs-version]')) a.addEventListener('click', () => store.set('wms-docs-version', a.dataset.docsVersion))
  const panels = document.querySelector('.docs-panels')
  if (panels) {
    const show = () => {
      const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
      const id = target?.closest('[data-docs-panel]')?.dataset.docsPanel || (store.get('wms-docs-version') === 'release' ? 'release' : 'testing')
      for (const p of $$('[data-docs-panel]', panels)) p.hidden = p.dataset.docsPanel !== id
      if (docsPick) docsPick.value = docsPick.querySelector(`[data-id="${id}"]`).value
      panels.dataset.shown = id
      target?.scrollIntoView()
    }
    addEventListener('hashchange', show)
    show()
  }
  if (docsPick) {
    docsPick.addEventListener('change', () => {
      store.set('wms-docs-version', docsPick.selectedOptions[0].dataset.id)
      location.assign(docsPick.value)
    })
    // Coming back with the Back button shows the page's own version again.
    if (!panels) addEventListener('pageshow', () => { docsPick.value = [...docsPick.options].find((o) => o.defaultSelected).value })
  }
  for (const a of $$('[data-channel-pick]')) a.addEventListener('click', () => store.set('wms-site-channel', a.dataset.channelPick || rootEl.dataset.recommended || null))
  // The release channel chooser: each dot sets the same setting as the header's.
  const orbits = $$('[data-orbit-pick]')
  if (orbits.length) {
    // Off the download pages, and on the chooser page, a pick stays put; on a download page it goes to that channel's page.
    const stays = !/^\/download\/./.test(location.pathname)
    const page = /^\/download\/(?:(?:reader|player|renamer|relay)\/)?(stable|beta|alpha|nightly|testing)\//.exec(location.pathname)?.[1]
    const mark = (id) => {
      for (const o of orbits) {
        for (const d of $$('[data-orbit]', o)) {
          const on = d.dataset.orbit === id
          d.classList.toggle('on', on)
          d.setAttribute('aria-checked', String(on))
          d.tabIndex = on ? 0 : -1
          if (on) { const n = $('.orbit-name', o); n.firstElementChild.textContent = d.dataset.name; n.lastElementChild.textContent = d.dataset.say }
        }
        for (const k of $$('.orbit-key', o)) k.classList.toggle('on', k.dataset.ring === id)
        for (const r of $$('[data-lit]', o)) r.classList.toggle('on', r.dataset.lit === id)
        o.classList.remove('p-stable', 'p-beta', 'p-alpha', 'p-nightly', 'p-testing')
        o.classList.add(`p-${id}`)
      }
      for (const el of $$('[data-has]')) {
        const now = JSON.parse(el.dataset.has)[id]
        if (!now) continue
        el.textContent = now.say
        // The server and client tile keeps its one button; each app card's goes to the channel's page.
        const button = el.closest('.hub-app')?.querySelector('a.btn')
        if (button) button.href = now.href
      }
    }
    const pick = (dot) => {
      const id = dot.dataset.orbit
      store.set('wms-site-channel', id)
      rootEl.dataset.channel = id
      for (const select of $$('[data-version]')) select.value = id
      if (!stays) { try { sessionStorage.setItem('wms-scroll', String(scrollY)) } catch {} return location.assign(dot.getAttribute('href')) }
      dot.classList.remove('popped'); void dot.offsetWidth; dot.classList.add('popped')
      dispatchEvent(new Event('wms-version'))
    }
    for (const o of orbits) {
      const dots = $$('[data-orbit]', o)
      $('.orbit-field', o).setAttribute('role', 'radiogroup')
      dots.forEach((dot, i) => {
        dot.setAttribute('role', 'radio')
        dot.addEventListener('click', (e) => { e.preventDefault(); pick(dot) })
        dot.addEventListener('keydown', (e) => {
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
          if (e.key === ' ') { e.preventDefault(); return pick(dot) }
          if (!step) return
          e.preventDefault()
          const next = dots[(i + step + dots.length) % dots.length]
          next.focus()
          // Where picking would leave the page, arrows only move; Enter or Space picks.
          if (stays) pick(next)
        })
      })
      for (const ring of $$('[data-ring]', o)) ring.addEventListener('click', (e) => { e.preventDefault(); pick(dots.find((d) => d.dataset.orbit === ring.dataset.ring)) })
    }
    mark(page || rootEl.dataset.channel || orbits[0].dataset.rec || 'alpha')
    // The next page starts where this one was, with the dots where they had got to.
    try { const y = sessionStorage.getItem('wms-scroll'); sessionStorage.removeItem('wms-scroll'); if (y) scrollTo({ top: Number(y), behavior: 'instant' }) } catch {}
    for (const spin of $$('.orbit-spin')) spin.style.animationDelay = `-${(Date.now() / 1000) % 90}s`
    addEventListener('wms-version', () => mark(rootEl.dataset.channel))
  }
  // The kinds of device on a download page fold away, and stay as they were left.
  const kinds = $$('details.kind')
  if (kinds.length) {
    const read = () => { try { return JSON.parse(store.get('wms-kinds') || '{}') } catch { return {} } }
    const toggle = $('[data-kinds]')
    const label = () => { if (toggle) toggle.textContent = kinds.some((k) => k.open) ? 'Collapse all' : 'Expand all' }
    const holds = (k, id) => Boolean($(`[aria-controls="${id}"]`, k))
    const saved = read()
    // Closed, but for the kind this device is (or computers, when that isn't known) and any left open.
    const own = [`app-${sysGuess}`, ...(sysGuess === 'android' ? ['app-phone'] : [])]
    const mine = kinds.find((k) => own.some((id) => holds(k, id)))
    const first = mine || kinds.find((k) => k.dataset.kind === 'Computers')
    for (const k of kinds) k.open = k === mine || (saved[k.dataset.kind] ?? k === first)
    const keep = (list) => store.set('wms-kinds', JSON.stringify(Object.assign(read(), Object.fromEntries(list.map((k) => [k.dataset.kind, k.open])))))
    for (const k of kinds) {
      $('summary', k).addEventListener('click', () => setTimeout(() => keep([k])))
      // A folded kind doesn't leave its download panel open below.
      k.addEventListener('toggle', () => {
        if (!k.open) for (const t of $$('[data-tile][aria-expanded="true"]', k)) t.click()
        label()
      })
    }
    toggle?.addEventListener('click', () => { const open = !kinds.some((k) => k.open); for (const k of kinds) k.open = open; keep(kinds); label() })
    // A jump to these tiles (Other Platforms) opens them.
    addEventListener('click', (e) => {
      const to = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1)
      const target = to && document.getElementById(to)
      if (target) for (const k of kinds) if (target.contains(k) || holds(k, to)) k.open = true
    })
    label()
  }
  // Download page: the one button for this device.
  const get = $('[data-get]')
  if (get) {
    const mine = $$(`.get-one[data-os="${sysGuess}"]`, get)
    const show = (el) => { for (const x of $$('.get-one', get)) x.classList.toggle('on', x === el) }
    if (!mine.length) get.classList.add('all')
    else {
      show(mine.find((x) => x.dataset.arch === (sysGuess === 'macos' ? 'arm64' : 'amd64')) || mine[0])
      archGuess(sysGuess).then((arch) => { const el = mine.find((x) => x.dataset.arch === arch); if (el) show(el) })
    }
  }
  for (const list of $$('[data-client-get]')) {
    const mine = $(`li[data-os="${sysGuess}"]`, list)
    if (mine) for (const li of $$('li', list)) li.hidden = li !== mine
  }
  // On a phone: share or copy the page's address, to open it on the computer.
  for (const b of $$('[data-share]')) {
    if (!navigator.share && !navigator.clipboard) continue
    b.hidden = false
    b.addEventListener('click', async () => {
      const url = location.origin + location.pathname, said = b.nextElementSibling
      try {
        if (navigator.share) await navigator.share({ title: 'WittyMediaServer downloads', url })
        else { await navigator.clipboard.writeText(url); said.textContent = 'Link copied.' }
      } catch (e) { if (e.name !== 'AbortError') said.textContent = url }
    })
  }
  // Download pages: one version shows at a time, picked from the list or by the address (#v-…).
  for (const box of $$('[data-versions]')) {
    const select = $('select', box), panels = $$('.rel', box)
    const show = (id) => {
      if (!panels.some((p) => p.id === id)) return
      select.value = id
      for (const p of panels) p.classList.toggle('on', p.id === id)
    }
    const fromAddress = () => show(location.hash.slice(1))
    select.addEventListener('change', () => { show(select.value); history.replaceState(null, '', `#${select.value}`) })
    addEventListener('hashchange', fromAddress)
    fromAddress()
  }
  // An address that points into a folded part opens it.
  const openTo = () => {
    const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!t) return
    for (let el = t; el; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true
    t.scrollIntoView()
  }
  addEventListener('hashchange', openTo)
  openTo()
  // News: with a channel chosen, its releases show; when it has none, everything does.
  const chosen = rootEl.dataset.channel
  if (chosen) {
    const all = $$('article.entry[data-channel]')
    if (all.some((e) => e.dataset.channel === chosen)) for (const e of all) e.classList.toggle('off-channel', e.dataset.channel !== chosen)
  }
  // Product tabs on the download page.
  const tabs = $('[data-tabs]')
  if (tabs) {
    const links = $$('a[href^="#"]', tabs)
    const panels = links.map((a) => $(a.getAttribute('href')))
    const show = (id, focus) => {
      links.forEach((a, i) => {
        const on = a.getAttribute('href') === `#${id}`
        a.setAttribute('aria-selected', String(on))
        a.tabIndex = on ? 0 : -1
        if (panels[i]) panels[i].hidden = !on
        if (on && focus) a.focus()
      })
    }
    tabs.setAttribute('role', 'tablist')
    links.forEach((a, i) => {
      a.setAttribute('role', 'tab'); a.id ||= `tab-${a.hash.slice(1)}`
      if (panels[i]) { panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', a.id); a.setAttribute('aria-controls', panels[i].id) }
      a.addEventListener('click', (e) => { e.preventDefault(); show(a.hash.slice(1)); history.replaceState(null, '', a.hash) })
      a.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        const to = e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : d ? (i + d + links.length) % links.length : -1
        if (to >= 0) { e.preventDefault(); show(links[to].hash.slice(1), true) }
      })
    })
    // The address can name a tab, or something inside one, such as #docker: open the tab it's in.
    const start = location.hash.slice(1)
    const inside = start && panels.find((p) => p && p.querySelector(`#${CSS.escape(start)}`))
    show(links.some((a) => a.hash === `#${start}`) ? start : inside ? inside.id : links[0].hash.slice(1))
    if (inside) document.getElementById(start)?.scrollIntoView()
  }

  // ---------- Docker cards: how and where to run it, and which graphics ----------
  // The choices can come from the address too: ?run=run&nas=synology&gpu=nvidia.
  const asked = new URLSearchParams(location.search)
  for (const card of $$('[data-docker]')) {
    const keys = card.dataset.docker.split(' ')
    const codes = JSON.parse($('[data-docker-code]', card)?.textContent || '{}')
    const code = $('.docker-code code', card)
    const pick = {}
    for (const k of keys) {
      const values = $$(`[data-pick="${k}"]`, card).map((b) => b.dataset.value)
      pick[k] = values.includes(asked.get(k)) ? asked.get(k) : values[0]
    }
    const show = () => {
      for (const el of $$(keys.map((k) => `[data-${k}]`).join(','), card)) {
        el.hidden = keys.some((k) => el.dataset[k] && !el.dataset[k].split(' ').includes(pick[k]))
      }
      for (const b of $$('[data-pick]', card)) b.setAttribute('aria-pressed', String(pick[b.dataset.pick] === b.dataset.value))
      const text = codes[keys.map((k) => pick[k]).join('|')]
      if (code && text != null) code.textContent = text
    }
    for (const b of $$('[data-pick]', card)) b.addEventListener('click', () => { pick[b.dataset.pick] = b.dataset.value; show() })
    for (const el of $$('[data-js]', card)) el.hidden = false
    show()
  }

  // ---------- a header that fits ----------
  const bar = $('.topbar .wrap')
  if (bar) {
    const fit = () => {
      rootEl.classList.remove('slim', 'tight')
      const full = () => matchMedia('(min-width: 1140px)').matches && bar.scrollWidth > bar.clientWidth
      // First the menu loses its pictures; only if that isn't enough does it go to the bottom bar.
      if (full()) rootEl.classList.add('slim')
      if (full()) rootEl.classList.add('tight')
    }
    fit()
    addEventListener('resize', fit)
    addEventListener('load', fit)
    document.fonts?.ready.then(fit)
    const name = $('.topbar .brand')
    if (name && window.MutationObserver) new MutationObserver(fit).observe(name, { subtree: true, childList: true, characterData: true })
  }

  // ---------- download tiles: one panel for the chosen one ----------
  // Each group has its own chosen tile; the visitor's own system is chosen to begin with.
  for (const group of $$('[data-picks] .pick-group')) {
    const tiles = $$('[data-tile]', group), panels = $$('.pick-panel', group)
    const show = (key) => {
      for (const t of tiles) { t.setAttribute('role', 'button'); t.setAttribute('aria-expanded', String(t.getAttribute('aria-controls') === key)) }
      for (const p of panels) p.hidden = p.id !== key
    }
    const fromHash = () => {
      const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1))
      const panel = target && target.closest('.pick-panel')
      if (!panel || !group.contains(panel)) return false
      show(panel.id); target.scrollIntoView()
      return true
    }
    for (const t of tiles) {
      const toggle = (e) => { e.preventDefault(); show(t.getAttribute('aria-expanded') === 'true' ? '' : t.getAttribute('aria-controls')) }
      t.addEventListener('click', toggle)
      t.addEventListener('keydown', (e) => { if (e.key === ' ') toggle(e) })
    }
    if (!fromHash()) {
      const own = [`get-${sysGuess}`, `app-${sysGuess}`, ...(sysGuess === 'android' ? ['app-phone'] : [])]
      show(own.find((key) => panels.some((p) => p.id === key)) || '')
    }
    addEventListener('hashchange', fromHash)
  }

  // ---------- the feature carousel ----------
  // It slides on its own, and stops for a pointer, focus, a finger, the Pause button, a pick from the
  // list, or a device that asks for less motion. Without a script it is a row to scroll, with links.
  const feat = $('[data-feat]')
  if (feat) {
    const track = $('.feat-track', feat), cards = $$('.feat-card', feat), links = $$('[data-feat-go]', feat), pause = $('[data-feat-pause]', feat)
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    let at = 0, stopped = still.matches, held = false, seen = true
    const mark = (i) => {
      at = i
      links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    }
    const stop = (value) => { stopped = value; pause.textContent = value ? 'Play' : 'Pause' }
    const go = (i, say) => {
      const n = (i + cards.length) % cards.length
      const far = Math.abs(n - at) > 1
      track.scrollTo({ left: cards[n].offsetLeft - cards[0].offsetLeft, behavior: still.matches || far ? 'instant' : 'smooth' })
      if (far) { track.classList.remove('fade'); void track.offsetWidth; track.classList.add('fade') }
      mark(n)
      if (say) announce(cards[n].getAttribute('aria-label'))
    }
    stop(stopped)
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); stop(true); go(i, true) }))
    $('[data-feat-prev]', feat).addEventListener('click', () => { stop(true); go(at - 1, true) })
    $('[data-feat-next]', feat).addEventListener('click', () => { stop(true); go(at + 1, true) })
    pause.addEventListener('click', () => stop(!stopped))
    let settle
    track.addEventListener('scroll', () => {
      clearTimeout(settle)
      settle = setTimeout(() => mark(Math.round(track.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft))), 120)
    }, { passive: true })
    const main = $('.feat-main', feat)
    main.addEventListener('mouseenter', () => (held = true))
    main.addEventListener('mouseleave', () => (held = false))
    track.addEventListener('touchstart', () => stop(true), { passive: true })
    still.addEventListener?.('change', () => stop(still.matches))
    if (window.IntersectionObserver) new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.4 }).observe(main)
    setInterval(() => { if (!stopped && !held && seen && !document.hidden && !feat.contains(document.activeElement)) go(at + 1) }, 6000)
  }

  // ---------- the picture viewer ----------
  const viewer = $('#viewer')
  if (viewer && viewer.showModal) {
    const zooms = $$('.zoom')
    let at = 0, opener = null
    // Only the pictures of the version being shown.
    const shown = () => zooms.filter((z) => z.offsetParent !== null)
    const show = (i) => {
      const list = shown()
      at = (i + list.length) % list.length
      const b = list[at], img = $('img', b)
      $('img', viewer).src = img.currentSrc || img.src
      $('img', viewer).alt = img.alt
      $('figcaption', viewer).innerHTML = b.closest('figure')?.querySelector('.cap')?.innerHTML || ''
    }
    // Without a script each picture is a link to the larger file; with one it opens here.
    zooms.forEach((b) => b.addEventListener('click', (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault(); opener = b; show(shown().indexOf(b)); viewer.showModal()
    }))
    viewer.addEventListener('close', () => { opener?.focus(); opener = null })
    $('.prev', viewer)?.addEventListener('click', () => show(at - 1))
    $('.next', viewer)?.addEventListener('click', () => show(at + 1))
    $('.close', viewer)?.addEventListener('click', () => viewer.close())
    viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.matches('figure')) viewer.close() })
    viewer.addEventListener('keydown', (e) => {
      if (zooms.length < 2) return
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: shown().length - 1 }[e.key]
      if (to != null) { e.preventDefault(); show(to) }
    })
    if (zooms.length < 2) $$('.nav-btn', viewer).forEach((b) => (b.hidden = true))
  }

  // ---------- anything newer on GitHub? ----------
  // The pages were made when the site was last built. This asks GitHub, at most
  // every ten minutes per visit, whether a release has come out since.
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const day = (d) => new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const getJSON = async (url) => {
    const hit = session.get(url)
    if (hit && Date.now() - hit.at < 600000) return hit.data
    const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    if (!r.ok) throw new Error(r.status)
    const data = await r.json()
    session.set(url, { at: Date.now(), data })
    return data
  }
  // Which releases the home page lists. What's turned off is kept, so a new app shows by itself.
  const REL = 'wms-site-releases'
  const channelOf = (tag) => /nightly/i.test(tag) ? 'nightly' : /testing|-test\b/i.test(tag) ? 'testing' : /alpha/i.test(tag) ? 'alpha' : /beta|-rc\b/i.test(tag) ? 'beta' : /^v?0\./.test(tag) ? 'alpha' : 'stable'
  let pickReleases = () => {}
  const relMenu = $('.rel-menu')
  if (relMenu) {
    const list = $('[data-choosable]'), fold = relMenu.closest('details'), none = document.createElement('p')
    none.className = 'rel-none'; none.textContent = 'No release matches. Choose more apps or channels.'; none.hidden = true
    list.after(none)
    const boxes = $$('input', relMenu), off = (n) => boxes.filter((b) => b.name === n && !b.checked).map((b) => b.value)
    pickReleases = () => {
      const apps = off('app'), channels = off('channel'), newest = !off('newest').length, seen = new Set()
      // Whoever picks their apps sees each of them; otherwise the list stays at three.
      const most = newest && apps.length ? Infinity : 3
      let n = 0
      for (const el of $$('.entry', list)) {
        const { app, channel } = el.dataset
        const ok = !apps.includes(app) && !channels.includes(channel) && !(newest && seen.has(app)) && n < most
        if (ok) { seen.add(app); n++ }
        el.hidden = !ok
      }
      none.hidden = n > 0
      fold.classList.toggle('chosen', !!(apps.length || channels.length || !newest))
    }
    try {
      const saved = JSON.parse(store.get(REL)) || {}
      for (const b of boxes) if (saved[b.name]?.includes(b.value)) b.checked = false
    } catch {}
    relMenu.addEventListener('change', () => {
      const now = { app: off('app'), channel: off('channel'), newest: off('newest') }
      store.set(REL, Object.values(now).some((x) => x.length) ? JSON.stringify(now) : null)
      pickReleases()
    })
    relMenu.addEventListener('reset', () => setTimeout(() => { store.set(REL, null); pickReleases() }))
    relMenu.addEventListener('submit', (e) => e.preventDefault())
    document.addEventListener('click', (e) => { if (fold.open && !fold.contains(e.target)) fold.open = false })
    fold.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fold.open) { fold.open = false; $('summary', fold).focus() } })
    pickReleases()
  }
  for (const box of $$('[data-live-releases]')) {
    const repos = box.dataset.liveReleases.split(' ')
    const known = new Set((box.dataset.known || '').split(' '))
    const built = box.dataset.built
    const list = $(box.dataset.list || '.feed', box.closest('section') || document)
    const note = $('.live-note', box.closest('section') || document)
    Promise.all(repos.map((repo) => getJSON(`https://api.github.com/repos/${repo}/releases?per_page=6`).then((rs) => rs.map((r) => ({ ...r, repo })))))
      .then((all) => {
        const fresh = all.flat().filter((r) => !r.draft && !known.has(`${r.repo}@${r.tag_name}`) && r.published_at > built)
          .sort((a, b) => b.published_at.localeCompare(a.published_at))
        for (const r of fresh.reverse()) {
          const name = r.repo.split('/')[1]
          const v = r.tag_name.replace(/^(?:v|build-)(?=\d)/, '')
          const el = document.createElement('article')
          el.className = 'entry new'
          el.dataset.app = name.toLowerCase().replace('wittymedia', '').replace('witty', '')
          el.dataset.channel = channelOf(r.tag_name)
          el.dataset.tags = 'release ' + name.toLowerCase()
          el.innerHTML = `<div class="when"><span class="pill">New</span><time datetime="${esc(r.published_at)}">${esc(day(r.published_at))}</time></div>` +
            `<div><h3><a href="${esc(r.html_url)}">${esc(name)} ${esc(v)}</a></h3><p>Just published on GitHub. Its page on this site comes with the next update.</p></div>` +
            `<svg class="i arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
          list?.prepend(el)
        }
        pickReleases()
        // The home page leaves its release list out until there's something in it.
        if (fresh.length) box.hidden = false
        if (note) note.textContent = fresh.length ? `${fresh.length === 1 ? 'One release' : fresh.length + ' releases'} came out on GitHub since this page was made.` : 'Checked GitHub just now. Nothing newer.'
      })
      .catch(() => { if (note) note.textContent = '' })
  }
  const catBox = $('[data-catalog-live]')
  if (catBox) {
    getJSON(catBox.dataset.catalogLive).then((c) => {
      if (c && +c.serial > +catBox.dataset.serial) {
        catBox.hidden = false
        $('[data-catalog-msg]', catBox).textContent = `The catalog has changed since this page was made (version ${c.serial}, this page shows ${catBox.dataset.serial}). Your server's store always shows the newest.`
      }
    }).catch(() => {})
  }
})()
