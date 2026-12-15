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

  const setTheme = (theme) => {
    root.dataset.theme = theme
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
        const src = `/images/looks/${st.form}/${st.exp}/${st.theme}.webp${data.v || ''}`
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
  // Download page: the switch that shows each file's name. Off unless turned on; the
  // inline script in the head sets the class before the page draws, so it doesn't jump.
  // There's one beside the tabs and one above each product's files; only one shows at a
  // time, and they all stay in step.
  const namesSwitches = $$('[data-file-names]')
  const nameBoxes = namesSwitches.map((l) => $('input', l))
  const namesOn = document.documentElement.classList.contains('file-names')
  for (const box of nameBoxes) {
    box.checked = namesOn
    box.addEventListener('change', () => {
      document.documentElement.classList.toggle('file-names', box.checked)
      for (const other of nameBoxes) other.checked = box.checked
      store.set('wms-site-file-names', box.checked ? '1' : null)
    })
  }
  for (const l of namesSwitches) l.hidden = false
  // Download page: a release channel that isn't out yet. Hovering or focusing it shows why;
  // a tap or click shows it too (there's no hover on a touch screen), until a tap elsewhere,
  // Escape, or a few seconds pass.
  for (const b of $$('[data-chan-soon]')) {
    const wrap = b.parentElement
    let timer
    const close = () => { wrap.classList.remove('open'); clearTimeout(timer) }
    b.addEventListener('click', () => {
      for (const w of $$('.chan-wrap.open')) if (w !== wrap) w.classList.remove('open')
      wrap.classList.add('open')
      clearTimeout(timer)
      timer = setTimeout(close, 4000)
    })
    b.addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close() })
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

  // ---------- the picture viewer ----------
  const viewer = $('#viewer')
  if (viewer && viewer.showModal) {
    const zooms = $$('.zoom')
    let at = 0, opener = null
    const show = (i) => {
      at = (i + zooms.length) % zooms.length
      const b = zooms[at], img = $('img', b)
      $('img', viewer).src = img.currentSrc || img.src
      $('img', viewer).alt = img.alt
      $('figcaption', viewer).innerHTML = b.closest('figure')?.querySelector('.cap')?.innerHTML || ''
    }
    // Without a script each picture is a link to the larger file; with one it opens here.
    zooms.forEach((b, i) => b.addEventListener('click', (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault(); opener = b; show(i); viewer.showModal()
    }))
    viewer.addEventListener('close', () => { opener?.focus(); opener = null })
    $('.prev', viewer)?.addEventListener('click', () => show(at - 1))
    $('.next', viewer)?.addEventListener('click', () => show(at + 1))
    $('.close', viewer)?.addEventListener('click', () => viewer.close())
    viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.matches('figure')) viewer.close() })
    viewer.addEventListener('keydown', (e) => {
      if (zooms.length < 2) return
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: zooms.length - 1 }[e.key]
      if (to != null) { e.preventDefault(); show(to) }
    })
    if (zooms.length < 2) $$('.nav-btn', viewer).forEach((b) => (b.hidden = true))
  }

  // ---------- anything newer on GitHub? ----------
  // The pages were made when the site was last built. This asks GitHub, at most
  // every ten minutes per visit, whether a release has come out since.
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const getJSON = async (url) => {
    const hit = session.get(url)
    if (hit && Date.now() - hit.at < 600000) return hit.data
    const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
    if (!r.ok) throw new Error(r.status)
    const data = await r.json()
    session.set(url, { at: Date.now(), data })
    return data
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
          const v = r.tag_name.replace(/^v(?=\d)/, '')
          const el = document.createElement('article')
          el.className = 'entry new'
          el.dataset.tags = 'release ' + name.toLowerCase()
          el.innerHTML = `<div class="when"><span class="pill">New</span><time datetime="${esc(r.published_at)}">${esc(day(r.published_at))}</time></div>` +
            `<div><h3><a href="${esc(r.html_url)}">${esc(name)} ${esc(v)}</a></h3><p>Just published on GitHub. Its page on this site comes with the next update.</p></div>` +
            `<svg class="i arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
          list?.prepend(el)
        }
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

;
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
  const HOME = ['Witty', 'Media', 'Server']
  const NAMES = [
    ['Dave’s', 'Media', 'Server'],
    ['Grandma’s', 'Media', 'Server'],
    ['Priya’s', 'Media', 'Server'],
    ['Mum’s', 'Media', 'Server'],
    ['Alex’s', 'Media', 'Server'],
    ['TheBasement', 'Media', 'Server'],
    ['Dorm', 'Room', 'Cinema'],
    ['Movie', 'Night', 'HQ'],
    ['The', 'Family', 'Vault'],
    ['Sam’s', 'Secret', 'Stash'],
    ['Couch', 'Cinema', ''],
    ['Binge', 'Station', ''],
    ['TheShed', 'Media', 'Server'],
    ['Nan’s', 'DVD', 'Shelf'],
    ['Not', 'Another', 'Subscription'],
  ]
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
  let fits = []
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
    fits = NAMES.filter((p) => measure(p, false) <= home * 1.12 && measure(p, true) <= room + 0.5)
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

  let last = -1
  const loop = async () => {
    await sleep(HOLD_HOME_FIRST)
    for (;;) {
      await ready()
      if (!fits.length) { await sleep(HOLD_HOME); continue }
      let i
      do i = Math.floor(Math.random() * fits.length); while (fits.length > 1 && i === last)
      last = i
      const name = fits[i] // the list can change while it's showing, if the window is resized
      await morph(HOME, name)
      await sleep(HOLD_JOKE)
      await morph(name, HOME)
      show(HOME, text(HOME).length, false)
      await sleep(HOLD_HOME)
    }
  }
  loop()
})()

;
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
  if (!box || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const LINES = [
    'Right at home.',
    'Right away, anywhere.',
    'Yours to keep.',
    'No Pro tier. No anchor fees.',
    'From the shelf to the sofa.',
    'Actually built in-house.',
    'Menus and all.',
    'Source included. No chores.',
    'No account. No fees.',
    'Cut the anchor. Keep the media.',
    'On every screen in the house.',
    'Unanchored. Unchained.',
    'Not rented. Owned.',
    'Open source. Not a chore.',
    'No kill switch included.',
    'No DRM. Some can’t say the same.',
    'Nothing phoning home. Unlike some.',
    'Your server, your rules.',
    'Turned up to eleven amps.',
    'Zero subscriptions.',
    'All amped up, no strings.',
    'Popcorn not included.',
    'Weigh anchor. Sail free.',
    'Disc menus? Of course.',
    'Our own work. Receipts included.',
    'Free. Like, actually free.',
    'No Patreon required.',
    'No upgrade nags. Ever.',
    'Your couch, your server.',
    'Not Ampslop. Never was.',
    'Ampflop could never.',
    'Open source. Take notes, Ampflop.',
    'No Pro tier. Sorry, Ampslop.',
    'No fingerprints. Looking at you.',
  ]
  // The first line stays first; the rest come in a fresh order each visit.
  for (let i = LINES.length - 1; i > 1; i--) { const j = 1 + Math.floor(Math.random() * i); [LINES[i], LINES[j]] = [LINES[j], LINES[i]] }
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
