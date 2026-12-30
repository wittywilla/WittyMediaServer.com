// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The download page: /download/ (the recommended version) and /download/<channel>/.
// Everything reads and works without scripts; a script only picks out this device,
// opens the part an address points at and remembers a chosen channel.
import { esc, longDate, size } from './util.mjs'
import { ctx, page, pageHead, ext, btn, icon, byVersion } from './layout.mjs'
import { classify, recommended } from './downloads.mjs'
import { serverDocker, relayDocker } from './sections/docker.mjs'
import { relayNew, relayDrawing } from './sections/remote.mjs'
import { APPS, PLANNED } from './standalone.mjs'
import { CHANNELS, channelName, channelOf, releaseIn, recommendedChannel, nearestChannel } from './channels.mjs'
import { versions } from './versions.mjs'

const gh = (repo) => `https://github.com/${repo}`
const inChannel = (releases, product, id) => releases.filter((r) => r.product === product && channelOf(r) === id)
const NEXT = {
  windows: 'Open the installer, and setup opens in your browser.',
  macos: 'Open the installer, and setup opens in your browser.',
  linux: 'Install it, then open http://this-computer:9797 in a browser.',
  freebsd: 'Install it, then open http://this-computer:9797 in a browser.',
}

/** The server and client apps page; /download/ is the hub that leads to it. */
const FULL = '/download/server-client/'

const fileRow = (f, what, primary = false) => `<a class="file${primary ? ' primary' : ''}" href="${esc(f.url)}" data-arch="${esc(f.arch)}" rel="noopener"><span class="what">${esc(what)}</span><span class="detail">${esc(f.archLabel)} · ${size(f.size)}</span><span class="fname">${esc(f.name)}</span>${icon('download')}</a>`

/** A system's files: the one to take in plain words, the rest folded. */
function systemCard(s, level = 4) {
  // A release made for each kind of Linux: those for a usual PC are all named, as only the visitor knows which one it is.
  const named = s.files.some((f) => f.distro)
  const rec = named ? s.files.filter((f) => f.arch === 'amd64' && (f.distro || f.ext === '.AppImage')) : recommended(s)
  const rest = s.files.filter((f) => !rec.includes(f))
  return `<div class="card sys" data-system="${s.id}">
  <div class="card-top"><h${level}>${esc(s.name)}</h${level}><span class="pill ok yours" hidden>Your system</span></div>
  <p class="muted">${named ? 'Take the one for your kind of Linux, or the AppImage for any other. ARM and 32-bit processors are below.' : s.id === 'linux' ? 'For Debian and Ubuntu, take the one that matches your processor. Other kinds of Linux are below.' : 'Take the one that matches your processor.'}</p>
  <div class="files">${rec.map((f, i) => fileRow(f, named ? f.kind : rec[0].kind, i === 0)).join('')}</div>
  ${rest.length ? `<details class="more-files"><summary>Other file types (${rest.length})</summary><div class="files">${rest.map((f) => fileRow(f, f.kind)).join('')}</div></details>` : ''}
</div>`
}

const fold = (id, title, note, body, open = false) => `<details class="where"${id ? ` id="${id}"` : ''}${open ? ' open' : ''}>
  <summary><span class="where-sum"><span class="where-title">${esc(title)}</span><span class="muted">${esc(note)}</span></span></summary>
  <div class="where-body">${body}</div>
</details>`

/** Equal tiles, one for each system, with the chosen one's panel under them. Without a script every panel is listed. */
const tileRow = (tiles) => `<div class="tiles">${tiles.map(([key, , title, note]) => `<a class="pick" href="#${key}" data-tile aria-controls="${key}"><strong>${esc(title)}</strong><span>${esc(note)}</span></a>`).join('')}</div>`
const tileSet = (tiles, label) => {
  const groups = Array.isArray(tiles[0]?.[1]) ? tiles : [['', tiles]]
  const fold = ([head, list]) => head ? `<details class="kind" open data-kind="${esc(head)}"><summary><h4 class="tiles-head" aria-level="3"><span>${esc(head)}</span><span class="kind-count">${list.length}</span></h4></summary>${tileRow(list)}</details>` : tileRow(list)
  return `${groups.length > 1 ? `<p class="js-only"><button type="button" class="btn small" data-kinds>Collapse all</button></p>` : ''}${groups.map(fold).join('')}
      ${groups.flatMap(([, list]) => list).map(([key, , title, note, body]) => `<section class="pick-panel" id="${key}" aria-label="${esc(`${label}: ${title}`)}" tabindex="-1">
        <h4 aria-level="3">${esc(title)}<span class="muted"> · ${esc(label)}</span></h4>
        <div class="where-body">${body}</div>
      </section>`).join('')}`
}

/** Two centered groups of tiles, one above the other: the server's, then the client apps'. */
function tileGroups(groups) {
  return `<div class="picks" data-picks>${groups.map((g, i) => `<div class="pick-group role role-${g.id}" id="${g.id}" tabindex="-1">
      ${roleHead(g.id, 3)}
      ${g.note ? `<p class="muted">${esc(g.note)}</p>` : ''}
      ${tileSet(g.tiles, g.id === 'server' ? 'Server' : 'Client app')}
    </div>`).join('')}</div>`
}

const KIND = { windows: 'Installer', macos: 'Installer', linux: 'Packages', freebsd: 'Package' }


/** The two products, said one way everywhere: this card head is used on the chooser page and on the
    server and client page, so they can't drift. */
const ROLES = {
  server: { icon: 'server', name: 'WittyMediaServer', kind: 'Server', badge: 'Required', line: 'Install on the computer that holds your media.' },
  client: { icon: 'devices', name: 'WittyMediaClient', kind: 'Client apps', badge: 'Optional', line: 'Watch on your phone, TV or computer. A web browser works too.' },
}
/** An app's own logo, before its name. The relay has none. */
const mark = (key) => key === 'relay' ? '' : `<img class="app-logo" src="${key === 'server' ? ctx.assets.logo : `/images/brand/${key}.svg`}" alt="" width="28" height="28">`
const roleHead = (key, level) => {
  const r = ROLES[key]
  return `<div class="role-head"><h${level} class="product">${mark(key)}<span>${r.name}</span></h${level}><p class="product-kind">${r.kind}</p><p class="role-line">${esc(r.line)}</p><span class="role-badge">${r.badge}</span></div>`
}
/** "Get it for this device": the server's button and the client app's, each chosen by the script. Without it, the lists. */
/** The client apps by kind of device. Unavailable ones stay in their group, tagged. */
function clientTiles(client, android, apkRows, desk, progress) {
  const file = (test) => client?.assets.find((a) => test.test(a.name))
  const vega = file(/\.vpkg$/i)
  const ipa = file(/\.ipa$/i)
  const note = (has, text) => has ? text : 'In progress'
  const check = '<p>Check yours under <strong>Settings → My Fire TV → About</strong>.</p>'
  const examples = (list) => `<p>For example: ${list}.</p>${check}`
  const own = (f) => `<div class="files">${fileRow({ ...f, arch: 'any', archLabel: 'Every model' }, 'Client app', true)}</div>`
  const none = progress('No download yet. Use the browser.')
  const mark = (text) => `<p class="muted tm">${text}</p>`
  return [
    ['Phones and tablets', [
      ['app-phone', 'phone', 'Android', note(android, 'Phones, tablets'), android ? `<p>For Android phones and tablets.</p>${apkRows}` : none + mark('Android, Android TV and Google TV are trademarks of Google LLC.')],
      ['app-ios', 'phone', 'iPhone and iPad', note(ipa, 'Apple'), ipa ? own(ipa) : none],
    ]],
    ['TVs and streaming sticks', [
      ['app-tv', 'tv', 'Android TV', note(android, 'And Google TV'), android ? `<p>For Android TV, and other TVs and boxes that run Android TV or Google TV. It is the same file as for phones.</p>${apkRows}` : none + mark('Android, Android TV and Google TV are trademarks of Google LLC.')],
      ['app-firetv', 'tv', 'Fire TV', note(android, 'Fire OS'), `<p>For Fire TV devices that run Fire OS, which is built on Android. The Android TV file is expected to work; it hasn’t been tried on every model.</p>${examples('Fire TV Stick 4K Max (2nd generation) and Fire TV Stick 4K (2nd generation)')}${apkRows || none}` + mark('Fire TV is a trademark of Amazon.com, Inc. or its affiliates.')],
      ['app-vega', 'tv', 'Fire TV Vega', note(vega, 'Vega OS'), `<p>Some newer Fire TV sticks run Vega OS, which can’t run the Android file.</p>${examples('Fire TV Stick HD (2026), Fire TV Stick 4K Select and Fire TV Stick 4K (3rd generation)')}${vega ? own(vega) : progress('No download yet.')}` + mark('Fire TV is a trademark of Amazon.com, Inc. or its affiliates.')],
      ['app-appletv', 'tv', 'Apple TV', 'In progress', progress('No download yet.')],
    ]],
    ...(desk.length ? [['Computers', desk.map((s) => [`app-${s.id}`, s.icon, s.name, 'Client app', systemCard(s)])]] : []),
    ['VR headsets', [['app-vr', 'sparkle', 'Meta Quest (Oculus)', 'In progress', `${progress('No download yet.')}${mark('Meta, Meta Quest and Oculus are trademarks of Meta Platforms, Inc. WittyMediaServer is not affiliated with, sponsored by or endorsed by Meta.')}`],
      ['app-steamvr', 'sparkle', 'SteamVR', 'Planned', `<p><span class="pill">Planned</span> For the future. No download yet.</p>${mark('Steam and SteamVR are trademarks and/or registered trademarks of Valve Corporation. WittyMediaServer is not affiliated with, sponsored by or endorsed by Valve.')}`]]],
  ]
}

function getBox(systems, apk, desk) {
  const share = `<button type="button" class="btn" data-share hidden>${icon('copy')}<span>Send this page to your computer</span></button><p class="share-said" role="status"></p>`
  const server = systems.flatMap((s) => recommended(s).map((f) => `<li class="get-one" data-os="${s.id}" data-arch="${esc(f.arch)}">
      <a class="btn primary large" href="${esc(f.url)}" rel="noopener">${icon('download')}<span>Get the server for ${esc(s.name)}</span></a>
      <p>${esc(f.archLabel)}, ${size(f.size)}. ${esc(NEXT[s.id] || '')}</p>
    </li>`))
  const elsewhere = ['android', 'ios'].map((os) => `<li class="get-one" data-os="${os}">${share}<p>The server runs on a computer, not on this device.</p></li>`)
  const browser = (why) => `<p><strong>Use a web browser.</strong> ${why}</p>`
  const others = (to, what) => `<a class="btn other-platforms" href="#${to}">${icon('arrow')}<span>Other Platforms<span class="sr-only"> for ${what}</span></span></a>`
  const own = (os) => {
    if (os === 'android') return apk ? `<a class="btn primary large" href="${esc(apk.url)}" rel="noopener">${icon('download')}<span>Get the Android client app</span></a><p>${size(apk.size)}</p>` : browser('The Android client app is in progress.')
    if (os === 'ios') return browser('The client app for iPhone and iPad is in progress.')
    const s = desk.find((x) => x.id === os)
    const f = s && recommended(s)[0]
    return f ? `<a class="btn large" href="${esc(f.url)}" rel="noopener">${icon('download')}<span>Get the client app for ${esc(s.name)}</span></a><p>${esc(f.archLabel)}, ${size(f.size)}. Or just use a web browser.</p>` : browser('There is no client app for this computer yet.')
  }
  const client = ['windows', 'macos', 'linux', 'freebsd', 'android', 'ios'].map((os) => `<li data-os="${os}" hidden>${own(os)}</li>`).join('')
  return `<div class="roles">
      <div class="role role-server">
        ${roleHead('server', 2)}
        <ul class="get" data-get>${server.join('')}${elsewhere.join('')}</ul>
        ${others('server', 'the server')}
      </div>
      <div class="role role-client">
        ${roleHead('client', 2)}
        <ul class="get client" data-client-get><li data-os="any">${browser('Or choose a client app for your device.')}</li>${client}</ul>
        ${others('client', 'client apps')}
      </div>
    </div>`
}

/** The logo's mark alone (the ring, the W and its dot), from images/brand/icon.svg. */
const MARK = '<svg x="75" y="75" width="50" height="50" viewBox="0 0 1024 1024"><defs><linearGradient id="orbit-mark" gradientUnits="userSpaceOnUse" x1="45.52" y1="45.52" x2="978.48" y2="978.48"><stop offset="0" stop-color="#9e85ff"/><stop offset="1" stop-color="#7955ff"/></linearGradient></defs><path fill="url(#orbit-mark)" d="M906.91 361.81C978.48 548.87 909.52 760.5 741.48 869.49C573.45 978.48 352.09 955.15 210.47 813.53C68.85 671.91 45.52 450.55 154.51 282.52C263.5 114.48 475.13 45.52 662.19 117.09C676.22 122.46 686.33 134.9 688.69 149.74C691.06 164.58 685.33 179.55 673.67 189.02C662 198.49 646.17 201.02 632.14 195.65C482.15 138.27 312.46 193.56 225.08 328.29C137.69 463.02 156.4 640.5 269.95 754.05C383.5 867.6 560.98 886.31 695.71 798.92C830.44 711.54 885.73 541.85 828.35 391.86C820.05 370.17 830.91 345.86 852.61 337.56C874.3 329.26 898.61 340.12 906.91 361.81ZM264.84 417.65C260.77 406.47 264.33 398.85 275.51 394.78L337.79 372.14C348.97 368.07 356.59 371.63 360.65 382.81L412.7 525.93C416.76 537.11 421.73 537.53 427.61 527.18L457.42 474.72C463.29 464.38 472.18 459.21 484.07 459.21L537.03 459.21C548.93 459.21 557.81 464.38 563.69 474.72L593.5 527.18C599.37 537.53 604.34 537.11 608.41 525.93L660.45 382.81C664.52 371.63 672.14 368.07 683.32 372.14L745.6 394.78C756.77 398.85 760.33 406.47 756.27 417.65L666.51 664.48C662.44 675.66 654.49 681.75 642.63 682.74L585.96 687.51C574.11 688.51 565.24 683.84 559.37 673.5L519.37 603.09C513.49 592.75 507.61 592.75 501.74 603.09L461.74 673.5C455.86 683.84 447 688.51 435.14 687.51L378.47 682.74C366.62 681.75 358.66 675.66 354.6 664.48L264.84 417.65Z"/><path class="mark-gap" d=""/><path class="mark-dot" d="M853.23 243.11C853.23 283.06 820.84 315.44 780.89 315.44C740.94 315.44 708.56 283.06 708.56 243.11C708.56 203.16 740.94 170.77 780.89 170.77C820.84 170.77 853.23 203.16 853.23 243.11Z"/></svg>'

/** The release channel chooser: dots in orbit round the logo, with the channel names beside them.
    The dots are links without a script and a radio group with one; the names repeat them for a pointer. */
export function chooser(releases, current, rec, product = 'server', base = '/download/') {
  const R = [36, 51, 66, 81, 96]
  const says = (c) => {
    const r = releaseIn(releases, product, c.id)
    return `${c.expect} ${r ? `Newest: ${r.version}.` : 'Nothing published yet.'}${c.id === rec ? ' Recommended.' : ''}`
  }
  const dots = CHANNELS.map((c, i) => {
    return `<a class="orbit-dot p-${c.id}${c.id === current ? ' on' : ''}" href="${base}${c.id}/" data-orbit="${c.id}" data-name="${esc(c.name)}" data-say="${esc(says(c))}" title="${esc(c.name)}" aria-label="${esc(`${c.name} channel. ${says(c)}`)}"><span aria-hidden="true"></span></a>`
  }).join('')
  const rings = CHANNELS.map((c, i) => `<circle class="ring p-${c.id}${c.id === current ? ' on' : ''}" data-lit="${c.id}" cx="100" cy="100" r="${R[i]}"/><circle class="ring-hit" data-ring="${c.id}" cx="100" cy="100" r="${R[i]}"/>`).join('')
  const names = CHANNELS.map((c) => `<a class="orbit-key p-${c.id}${c.id === current ? ' on' : ''}" href="${base}${c.id}/" data-ring="${c.id}" tabindex="-1" aria-hidden="true"><span></span>${esc(c.name)}</a>`).join('')
  const now = CHANNELS.find((c) => c.id === current)
  return `<div class="orbit-pick p-${current}" id="channels" data-orbit-pick data-rec="${rec || ''}">
    <div class="orbit-field" role="group" aria-label="Release channel">
      <svg class="orbit-art" viewBox="-12 -12 224 224" aria-hidden="true" focusable="false">${rings}${MARK}</svg>
      <div class="orbit-spin">${dots}</div>
    </div>
    <div class="orbit-words">
      <p class="orbit-invite">Pick your orbit once; every download follows.</p>
      <div class="orbit-keys">${names}</div>
      <p class="orbit-name" aria-live="polite"><strong>${esc(now.name)}</strong> <span>${esc(says(now))}</span></p>
    </div>
  </div>`
}

export function download(channel = null) {
  const { d } = ctx
  const { site, releases } = d
  const rec = recommendedChannel(releases)
  const id = channel || rec || 'alpha'
  const path = channel ? `/download/${channel}/` : FULL
  const server = releaseIn(releases, 'server', id)
  const near = nearestChannel(releases, 'server', id)
  const name = channelName(id)
  const expect = CHANNELS.find((c) => c.id === id).expect

  const back = id !== rec && rec ? `<p><a class="more" href="${FULL}" data-channel-pick="">${icon('back')}Back to the recommended version</a></p>` : ''
  // Both links go to /download/ when the nearest channel is the recommended one: show one.
  const goNear = near && btn(near === rec ? FULL : `/download/${near}/`, `Go to ${channelName(near)} downloads`, { kind: 'primary large', iconName: 'arrow', after: true }).replace('<a ', near === rec ? '<a data-channel-pick="" ' : '<a ')

  // The client apps' own channel, or the nearest one that has any.
  const appsFrom = releaseIn(releases, 'client', id) ? id : nearestChannel(releases, 'client', id)
  const history = versions([
    { key: 'server', label: 'Server', list: inChannel(releases, 'server', id) },
    { key: 'client', label: 'Client app', list: inChannel(releases, 'client', server ? appsFrom : id) },
  ])

  let body
  if (!server) {
    body = `<section class="section dl">
  <div class="wrap stack center">
    ${chooser(releases, id, rec)}
    <h2>Nothing published in ${name} yet</h2>
    <p class="muted">${esc(expect)}</p>
    <div class="btn-row center">${near
    ? goNear
    : btn(gh(site.repos.server), 'Follow the project on GitHub', { kind: 'primary large', iconName: 'github', external: true })}</div>
    ${near && near === rec ? '' : back}
    ${history}
  </div>
</section>`
  } else {
    const c = classify(server.assets)
    const clientFrom = appsFrom
    const client = clientFrom ? releaseIn(releases, 'client', clientFrom) : null
    const apps = client ? classify(client.assets) : null
    const android = apps?.systems.find((s) => s.id === 'android')
    const apk = android ? recommended(android)[0] : null
    const desk = apps?.systems.filter((s) => s.id !== 'android') || []
    const apkRows = android ? `<div class="files">${android.files.map((f, i) => fileRow(f, 'Android client app', i === 0)).join('')}</div>` : ''
    const progress = (text) => `<p><span class="pill warn">In progress</span> ${esc(text)}</p>`
    const clientNote = !client ? 'No client app has a release yet. Your server works in any web browser.'
      : clientFrom !== id ? `Client apps have nothing in ${name} yet, so these are from ${channelName(clientFrom)} (${client.version}).` : `Client apps version ${client.version}.`

    const sums = [['Server', c, server], ['Client apps', apps, client]].filter(([, x]) => x)
    const checks = `<ul class="plain">${sums.map(([label, x, r]) => `<li><strong>${label} ${esc(r.version)}:</strong> ${x.sums ? `${ext(x.sums.url, 'checksums')}${x.sig ? ` and ${ext(x.sig.url, 'their signature')}` : ''}, ` : ''}${ext(r.url, 'every file on GitHub')}.</li>`).join('')}</ul>`

    body = `<section class="section dl">
  <div class="wrap stack">
    ${chooser(releases, id, rec)}
    <div class="dl-hero">
      <p class="chan-line"><span class="chan-dot p-${id}" aria-hidden="true"></span><span><strong>${id === rec ? 'Recommended' : name}: version ${esc(server.version)}</strong>, ${esc(longDate(server.date))}${id === rec ? ` (${name})` : ''}</span></p>
      <p class="muted"><a href="#${server.anchor}">What’s new in it, and earlier versions</a>.</p>
      ${getBox(c.systems, apk, desk)}
      ${back}
      <p><a class="more" href="/download/">${icon('back')}All downloads</a></p>
    </div>
    <h2 class="center gap-above">Every download</h2>
        ${tileGroups([
      { id: 'server', note: 'Take the tile for the computer that holds your media.', tiles: [
        ...c.systems.map((s) => [`get-${s.id}`, s.icon, s.name, KIND[s.id] || 'Download', systemCard(s)]),
        ...(id === rec ? [['get-docker', 'container', 'Docker or NAS', 'Storage boxes too', serverDocker(site)]] : []),
      ] },
      { id: 'client', note: clientNote, tiles: clientTiles(client, android, apkRows, desk, progress) },
    ])}

    ${history}

    <div class="narrow-col stack">
      <div class="notice info" id="upgrade"><div><p><strong>Coming from an earlier version?</strong> Back up your data folder first.</p><p><span class="pill warn">In progress</span> The next version is planned to find your old setup, offer your old settings as a download, then bring over your settings, people, libraries and watch history. Not everything will come across, and your old files are left as they are.</p></div></div>
      ${fold('checks', 'Checksums and signatures', 'To check a download', `${checks}<p>The downloads aren’t code-signed yet, so Windows and macOS warn about them. On Windows, choose <em>More info</em>, then <em>Run anyway</em>. On a Mac, right-click the installer and choose <em>Open</em>.</p>`)}
      <p class="muted center">${esc(site.say.noMedia)} It comes “as is”, with no warranty: see the <a href="/legal/">legal notes</a>. New to this? <a href="/start/">Start here</a>.</p>
    </div>
  </div>
</section>`
  }

  const head = pageHead({ eyebrow: 'Download', title: 'Get WittyMediaServer', lead: 'First the server, then a client app if you want one.' })
  return { path, html: page({ path, title: channel ? `${name} downloads` : 'Download', description: channel ? `WittyMediaServer downloads in the ${name} channel. ${expect}` : 'Download WittyMediaServer: first the server, then a client app if you want one.', body: head.replace('class="page-head"', 'class="page-head mid"') + body, active: '/download/' }) }
}

/** /download/: a chooser, not a download page. One large choice, then each standalone app. */
export function downloadHub() {
  const { d } = ctx
  const { releases } = d
  const platforms = (key) => {
    const r = releaseIn(releases, key, recommendedChannel(releases, key))
    const names = r ? classify(r.assets).systems.map((x) => x.name) : []
    if (key === 'relay') names.push('Docker')
    return names.length ? names.join(', ') : 'No download yet'
  }
  const WHAT = {
    reader: 'Read books, PDFs and comics, with notes and a pen.',
    player: 'Play discs and files, with real DVD and Blu-ray menus.',
    renamer: 'Names films, shows, music, games and discs properly, and can undo it.',
    relay: 'Passes your connection on when your server can’t be reached from away.',
  }
  const has = (key, base) => {
    const all = Object.fromEntries(CHANNELS.map((c) => {
      const r = releaseIn(releases, key, c.id)
      const near = nearestChannel(releases, key, c.id)
      const say = r ? `In ${c.name}: ${r.version}` : near ? `Nothing published in ${c.name} yet. Nearest: ${channelName(near)}, ${releaseIn(releases, key, near).version}` : `Nothing published in ${c.name} yet`
      return [c.id, { say, href: `${base}${c.id}/` }]
    }))
    return `<p class="hub-on hub-channel" data-has="${esc(JSON.stringify(all))}">${esc(all[recommendedChannel(releases, key) || 'alpha'].say)}</p>`
  }
  const card = ([key, a]) => `<article class="card hub-app" id="${key}">
        <h3 class="product">${mark(key)}<span>${esc(a.name)}</span></h3>
        <p>${esc(WHAT[key])}</p>
        <p class="hub-on">${esc(platforms(key))}</p>
        ${has(key, `/download/${key}/`)}
        <span class="pill">${key === 'relay' ? 'Helper for your server' : 'Works on its own'}</span>
        ${btn(`/download/${key}/`, `Get ${a.name}`, { kind: 'primary', iconName: 'arrow', after: true })}
      </article>`
  const body = `<section class="section dl hub">
  <div class="wrap stack center">
    ${chooser(releases, recommendedChannel(releases) || 'alpha', recommendedChannel(releases))}
    <article class="hub-main">
      <img src="${ctx.assets.logo}" alt="" width="96" height="96">
      <h2>Server and client apps</h2>
      <div class="hub-parts">
        <a class="hub-part role-server" href="${FULL}#server" aria-label="WittyMediaServer, the server (required): see its downloads">${roleHead('server', 3)}</a>
        <a class="hub-part role-client" href="${FULL}#client" aria-label="WittyMediaClient, the client apps (optional): see their downloads">${roleHead('client', 3)}</a>
      </div>
      ${has('server', '/download/')}
      ${btn(FULL, 'Choose your downloads', { kind: 'primary large', iconName: 'arrow', after: true })}
    </article>
    <div class="stack" id="apps">
      <h2 class="center">Standalone apps</h2>
      <p class="center muted">Each is its own download, with its own page.</p>
      <div class="hub-apps">${Object.entries(APPS).map(card).join('')}</div>
    </div>
    <div class="stack" id="planned">
      <h2 class="center">Planned apps</h2>
      <p class="center muted">Named in the project’s plans. No date yet, and nothing to download.</p>
      <div class="hub-apps">${PLANNED.map(([, name, line]) => `<article class="card hub-app planned">
        <h3>${esc(name)}</h3>
        <p>${esc(line)}</p>
        <span class="pill">Planned</span>
        <p class="hub-none">Not available yet</p>
      </article>`).join('')}</div>
    </div>
  </div>
</section>`
  const head = pageHead({ title: 'Download', lead: 'Choose what you want to get.' })
  return { path: '/download/', html: page({ path: '/download/', title: 'Download', description: 'Choose what to download: WittyMediaServer and its client apps, or a standalone app.', body: head.replace('class="page-head"', 'class="page-head mid"') + body, active: '/download/' }) }
}

/** A standalone app's download page, /download/<app>/ and /download/<app>/<channel>/. */
export function appDownload(key, channel = null) {
  const { d } = ctx
  const { site, releases } = d
  const app = APPS[key]
  const base = `/download/${key}/`
  const rec = recommendedChannel(releases, key)
  const id = channel || rec || 'alpha'
  const path = channel ? `${base}${channel}/` : base
  const release = releaseIn(releases, key, id)
  const near = nearestChannel(releases, key, id)
  const name = channelName(id)
  const expect = CHANNELS.find((c) => c.id === id).expect
  const relay = key === 'relay' ? `<div class="stack" id="docker-setup"><h2 class="center">Run it with Docker</h2><p class="when-next center"><span class="pill warn">In progress</span> WittyRelay has been rewritten and isn’t released yet. The steps here are for today’s download.</p>${relayDocker(gh(site.repos.relay))}</div>
  <div class="stack when-next"><h2 class="center">The rewritten WittyRelay</h2><p class="center"><span class="pill warn">In progress</span> Not released yet. <a href="/remote/#relay">How it works with your server</a>.</p>${relayDrawing()}${relayNew()}</div>` : ''
  const about = `<div class="btn-row center">${app.about ? btn(app.about, key === 'relay' ? 'What a relay is for' : `About ${app.name}`, { iconName: 'arrow', after: true }) : ''}${btn('/download/#apps', 'All downloads', { iconName: 'back' })}${btn(gh(site.repos[key]), 'GitHub', { kind: 'ghost', iconName: 'github', external: true })}</div>`

  let body
  if (!release) {
    body = `${chooser(releases, id, rec, key, base)}<h2>${near ? `${name} has no ${esc(app.name)} yet` : `${esc(app.name)} has no release yet`}</h2>
    <p class="muted">${esc(expect)}</p>
    ${near ? `<div class="btn-row center">${btn(near === rec ? base : `${base}${near}/`, `Go to the ${channelName(near)} download`, { kind: 'primary large', iconName: 'arrow', after: true })}</div>` : ''}
    ${relay}${about}`
  } else {
    const c = classify(release.assets)
    const own = (os) => {
      const s = c.systems.find((x) => x.id === os)
      const f = s && recommended(s)[0]
      if (f) return `<a class="btn primary large" href="${esc(f.url)}" rel="noopener">${icon('download')}<span>Get ${esc(app.name)} for ${esc(s.name)}</span></a><p>${esc(f.archLabel)}, ${size(f.size)}.</p>`
      return `<p>There is no ${esc(app.name)} download for this device.</p>`
    }
    const box = c.systems.length
      ? `<ul class="get client" data-client-get><li data-os="any"><p>Choose your download below.</p></li>${['windows', 'macos', 'linux', 'freebsd', 'android', 'ios'].map((os) => `<li data-os="${os}" hidden>${own(os)}</li>`).join('')}</ul>`
      : key === 'relay' ? `<div class="btn-row center"><a class="btn primary large" href="#docker-setup">${icon('arrow')}<span>Set it up with Docker</span></a></div>` : `<div class="btn-row center">${btn(release.url, 'Every file on GitHub', { kind: 'primary large', iconName: 'external', external: true })}</div>`
    const sums = c.sums ? `${ext(c.sums.url, 'checksums')}${c.sig ? ` and ${ext(c.sig.url, 'their signature')}` : ''}, ` : ''
    const files = c.systems.length ? `<div class="stack picks" id="files" data-picks tabindex="-1"><h2 class="center">Every download</h2><div class="pick-group">${tileSet(c.systems.map((s) => [`get-${s.id}`, s.icon, s.name, s.id === 'android' ? 'Phones, tablets, TVs' : KIND[s.id] || 'Download', systemCard(s, 3)]), app.name)}</div></div>` : ''
    body = `${chooser(releases, id, rec, key, base)}
    <div class="dl-hero role role-server">
      <p class="chan-line"><span class="chan-dot p-${id}" aria-hidden="true"></span><span><strong>${id === rec ? 'Recommended' : name}: version ${esc(release.version)}</strong>, ${esc(longDate(release.date))}${id === rec ? ` (${name})` : ''}</span></p>
      <p><strong>${esc(app.needs)}</strong></p>
      ${box}
      ${c.systems.length ? `<a class="btn other-platforms" href="#files">${icon('arrow')}<span>Other Platforms</span></a>` : ''}
    </div>
    ${files}
    ${versions([{ key, label: app.name, list: inChannel(releases, key, id) }])}
    ${relay}
    <div class="narrow-col stack">${fold('checks', 'Checksums and signatures', 'To check a download', `<p>${sums}${ext(release.url, 'every file on GitHub')}.</p>`)}</div>
    ${about}`
  }
  const title = channel ? `${app.name}: ${name} download` : `Get ${app.name}`
  const head = pageHead({ eyebrow: 'Standalone app', title: `Get ${app.name}`, lead: byVersion(esc(site.say[app.say]), app.say === 'relay' && esc(site.say.relayNext)) })
  return { path, html: page({ path, title, description: `Download ${app.name}${channel ? ` from the ${name} channel` : ''}.`, body: head.replace('class="page-head"', 'class="page-head mid"').replace(/<h1[^>]*>/, (h) => h + mark(key)) + `<section class="section dl"><div class="wrap stack center">${body}</div></section>`, active: '/download/' }) }
}
