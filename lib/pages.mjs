// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Every page on the site. Each function returns { path, html }.
import { chooser } from './download-page.mjs'
import { CHANNELS, channelOf, recommendedChannel } from './channels.mjs'
import { appsSection } from './standalone.mjs'
export { appDownload, downloadHub } from './download-page.mjs'
import { featureCarousel } from './sections/features.mjs'
import { esc, join, longDate, shortDate, isoDate, size } from './util.mjs'
import { render, inline, plain } from './markdown.mjs'
import { contents, minutes } from './article-blocks.mjs'
import { lookArt } from './look-art.mjs'
import { ticker as promiseTicker, section as promiseSection } from './promises.mjs'
import {
  ctx, page, icon, ext, btn, shotImg, shotOf, windowShot, shotCard, viewer, credit, sectionHead, pageHead, stage,
  entry, releaseSummary, moduleCard, moduleIcon, groupName, groupTag, DELIVERY, byVersion } from './layout.mjs'
import { freeBand } from './sections/everywhere.mjs'
export { download } from './download-page.mjs'
export { karaokePage } from './sections/karaoke.mjs'

const d = () => ctx.d
const gh = (repo) => `https://github.com/${repo}`

// ======================================================================
// Home
// ======================================================================

export function home() {
  const { site, latest, news, releases, themes, experiences } = d()
  const s = site.say
  const newest = news[0]
  const server = latest.server
  const versionLink = newest
    ? `<a class="version" href="/news/${newest.slug}/"><span class="pill">${newest.release ? esc(newest.release.version) : 'New'}</span>${esc(newest.title)}${icon('arrow')}</a>`
    : server ? `<a class="version" href="${server.path}"><span class="pill">${esc(server.version)}</span>The latest release${icon('arrow')}</a>` : ''
  const head = (title, intro, id) => `<div class="section-head mid"><h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2>${intro ? `<p>${intro}</p>` : ''}</div>`
  const articles = news.slice(0, 2)

  const body = `
${promiseTicker(d().promises)}
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-head">
      <p class="eyebrow">Self-hosted · Open source · Made with AI</p>
      <h1><span>Your media.</span><span class="accent"><span class="hero-type" aria-hidden="true">Right at home.</span><span class="sr-only">Right at home.</span></span></h1>
    </div>
    <div class="hero-copy">
      <p class="lead">${esc(s.lead)}</p>
      <p class="sub">${esc(s.what)}</p>
      <div class="btn-row">
        ${btn('/download/server-client/', 'Download', { kind: 'primary large', iconName: 'download' })}
        ${btn('/server/', 'See what it does', { kind: 'large', iconName: 'arrow', after: true })}
      </div>
      ${versionLink}
      <div class="dots" role="group" aria-label="Runs on">${s.platforms.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
    </div>
    <div class="hero-pic">
      ${stage('home', 'phone-home', { eager: true, latest: true })}
      <p class="stage-cap">${credit('home', { latest: true, short: true })}</p>
    </div>
  </div>
</section>

${featureCarousel()}

${appsSection()}

<section class="section">
  <div class="wrap">
    ${head('First the server, then the app', 'The server holds your library. The apps are optional.')}
    <div class="two-up">
      <article class="card">
        <div class="card-top"><span class="tile">${icon('server')}</span><h3>1. The server</h3></div>
        <p>Install it on the computer that holds your media: Windows, macOS, Linux, FreeBSD or Docker.</p>
        <div class="btn-row">${btn('/download/server-client/#server', 'Get the server', { kind: 'primary', iconName: 'download' })}${btn('/server/', 'About the server', { kind: 'ghost' })}</div>
      </article>
      <article class="card">
        <div class="card-top"><span class="tile">${icon('devices')}</span><h3>2. A client app, if you want one</h3></div>
        <p>Any web browser works. There are apps for some devices, and more are in progress.</p>
        <div class="btn-row">${btn('/download/server-client/#client', 'Get a client app', { kind: 'primary', iconName: 'download' })}${btn('/client/', 'About the client apps', { kind: 'ghost' })}</div>
      </article>
    </div>
    <p class="center muted mt-6">Want more? <a href="/modules/">Modules</a> add features, and <a href="/projects/">every project</a> is listed.</p>
  </div>
</section>

${freeBand()}

${promiseSection(d().promises)}

<section class="section">
  <div class="wrap">
    ${head('What’s new', '<a href="/news/">All news and releases</a>')}
    ${articles.length ? `<div class="grid two gap-lg news-cards">
      ${articles.map(articleCard).join('\n      ')}
    </div>` : ''}
    <div class="narrow-col mt-8" ${liveAttrs()}${releases.length ? '' : ' hidden'}>
      ${releaseChoice(releases)}
      <div class="feed" id="home-feed" data-choosable>
        ${homeReleases(releases).map((r) => entry({ kind: 'release', ...r })).join('')}
      </div>
      <p class="live-note" aria-live="polite"></p>
    </div>
  </div>
</section>

${cta()}
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'WittyMediaServer', applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Windows, macOS, Linux, FreeBSD', description: `${s.lead} ${s.what}`, url: site.url, license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    softwareVersion: server?.version, downloadUrl: `${site.url}/download/`, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@type': 'Person', name: site.ownerFullName, alternateName: site.ownerName, url: site.ownerLinks },
  }).replace(/</g, '\\u003c')}</script>`
  return { path: '/', html: page({ path: '/', title: site.name, description: 'Your own media, on the screens in your home. Free, open source, and built with heavy use of AI.', body, active: '/' }) }
}

function cta() {
  const { site } = d()
  return `<section class="section">
  <div class="wrap">
    <div class="cta">
      <h2>Try it on a computer you already have</h2>
      <p>Install the server, open its page in a browser, and point it at a folder of films. Setup takes a few minutes.</p>
      <div class="btn-row">
        ${btn('/download/server-client/', 'Download', { kind: 'primary large', iconName: 'download' })}
        ${btn('/start/', 'New to media servers?', { kind: 'large', iconName: 'arrow', after: true })}
      </div>
    </div>
  </div>
</section>`
}

/** The line under pictures of the test server. */
function creditsLine() {
  return `<p class="credits-line">Every work on that server is named, with its licence, in ${ext(d().site.docs.credits, 'the credits')}.</p>`
}

function articleCard(a) {
  return `<article class="card link">
  ${a.art ? artImg(a) : a.image && shotOf(a.image) ? shotImg(a.image, { alt: '' }) : '<div class="art" aria-hidden="true"><img src="' + ctx.assets.brandLogo + '" alt="" width="96" height="96" loading="lazy" decoding="async"></div>'}
  <div class="body">
    <div class="when"><time datetime="${isoDate(a.date)}">${longDate(a.date)}</time>${a.release ? `<span class="pill mono">${esc(a.release.version)}</span>` : ''}</div>
    <h3><a class="cover" href="/news/${a.slug}/">${esc(a.title)}</a></h3>
    <p>${esc(a.summary)}</p>
    <span class="go">Read it${icon('arrow')}</span>
  </div>
</article>`
}

/** The home page's releases: a few of each app and channel, so there's something to choose from.
 *  Only the newest of the three newest apps show until somebody chooses otherwise (scripts/site.js). */
function homeReleases(releases) {
  const count = {}, apps = new Set()
  return releases.filter((r) => (count[`${r.product} ${channelOf(r)}`] = (count[`${r.product} ${channelOf(r)}`] || 0) + 1) <= 3).map((r) => {
    const off = apps.has(r.product) || apps.size >= 3
    apps.add(r.product)
    return { item: r, off }
  })
}

/** The small menu above them: which apps, which channels, and whether to show only the newest of each app. */
function releaseChoice(releases) {
  const apps = [...new Map(releases.map((r) => [r.product, r.productName])).entries()].sort((a, b) => a[1].localeCompare(b[1]))
  const channels = CHANNELS.filter((c) => releases.some((r) => channelOf(r) === c.id))
  const box = (name, id, label) => `<label><input type="checkbox" name="${name}" value="${id}" checked> ${esc(label)}</label>`
  return `<div class="rel-bar"><h3>Latest releases</h3>
        <details class="rel-choose js-only"><summary>${icon('sliders')}<span>Choose</span></summary>
          <form class="rel-menu" aria-label="Which releases to show">
            <fieldset><legend>Apps</legend>${apps.map(([id, n]) => box('app', id, n)).join('')}</fieldset>
            <fieldset><legend>Channels</legend>${channels.map((c) => box('channel', c.id, c.name)).join('')}</fieldset>
            <div class="rel-foot">${box('newest', '1', 'Only the newest of each app')}<button type="reset">Reset</button></div>
          </form>
        </details></div>`
}

function liveAttrs() {
  const { site, releases } = d()
  const repos = ['server', 'client', 'player', 'reader', 'renamer'].map((k) => site.repos[k]).filter(Boolean)
  const known = releases.map((r) => `${r.repo}@${r.tag}`).join(' ')
  return `data-live-releases="${repos.join(' ')}" data-known="${esc(known)}" data-built="${ctx.built}" data-list=".feed"`
}

// ======================================================================
// The server
// ======================================================================
const PROGRESS = '<span class="pill warn">In progress</span>'
const SERVER_PICS = { films: 'movies', discs: 'dvd-menu', tv: 'wittytv-guide', music: 'music', books: 'comics', photos: 'photos', games: 'games', everyone: 'home' }
const SERVER_DOES = [
  ['films', 'film', 'Movies and shows', ['Pick up where you stopped', 'Posters and details fetched for you', 'Collections of your own']],
  ['discs', 'disc', 'DVDs and Blu-rays', ['Play disc images with their menus', 'Needs a module', 'Encrypted discs aren’t played']],
  ['tv', 'tv', 'Live TV and channels', ['Make channels from your own library', 'Live TV needs a module, and a tuner or a source of your own', 'Encrypted channels aren’t played']],
  ['music', 'music', 'Music and audiobooks', ['Albums, artists and playlists', 'Lyrics and karaoke', 'Books that remember your place']],
  ['books', 'book', 'Books and comics', ['Read in the browser', 'Highlights and notes']],
  ['photos', 'photo', 'Photos and videos', ['Browse by date and album', 'Watch your home videos']],
  ['games', 'game', 'Games', ['Play your own game files', 'Needs a module']],
  ['everyone', 'users', 'Everyone at home', ['A profile for each person', 'Limits for children', 'Watch together']],
  ['wittytube', 'layers', 'WittyTube', ['A video site of your own', 'In progress']],
]

/** A picture from the media server itself, saying which version it shows. */
const pagePic = (id) => shotOf(id) ? `<figure class="page-pic${/^phone-/.test(id) ? ' tall' : ''}">${shotImg(id)}<figcaption>${credit(id)}</figcaption></figure>` : ''
const picCredits = '<p class="center muted small">Every picture shows openly licensed or public-domain media: <a href="/credits/">credits</a>.</p>'
/** These pages share one shape: a centered heading, then blocks of one width. */
const centeredPage = (html) => html.replace('class="page-head"', 'class="page-head mid"').replaceAll('class="section-head"', 'class="section-head mid"')

export function server() {
  const { site } = d()
  const body = `
${pageHead({ eyebrow: 'The server', title: 'What the server is for', lead: 'It keeps your media on your own computer and shows it on the screens in your home.' })}
<section class="section">
  <div class="wrap stack">
    <div class="duo">
      ${SERVER_DOES.filter(([id]) => id !== 'wittytube').map(([id, i, title, list]) => `<article class="card" id="${id}">${pagePic(SERVER_PICS[id])}<div class="card-top"><span class="tile">${icon(i)}</span><h2 class="col-h">${esc(title)}</h2></div><ul class="ticks">${list.map((t) => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}</ul>${id === 'music' ? '<p class="center"><a class="btn small" href="/karaoke/">Karaoke and light shows</a></p>' : ''}</article>`).join('\n      ')}
    </div>
    <article class="card band" id="wittytube"><h2 class="col-h">WittyTube</h2><p><span class="pill warn">In progress</span> A video site of your own.</p><a class="btn" href="/wittytube/">See WittyTube</a></article>
    ${picCredits}
    <div class="narrow-col stack center">
      <h2>Good to know</h2>
      <p>${esc(site.say.noMedia)} Add only media you have the right to use.</p>
      <p>It is made for Windows, macOS, Linux, FreeBSD and Docker.</p>
      <div class="btn-row center">${btn('/download/server-client/', 'Download', { kind: 'primary large', iconName: 'download' })}${btn('/docs/', 'Read the guides', { kind: 'large', iconName: 'arrow', after: true })}</div>
    </div>
  </div>
</section>`
  return { path: '/server/', html: page({ path: '/server/', title: 'The server', description: 'What WittyMediaServer is being built to do with your own media.', body: centeredPage(body), active: '/server/' }) }
}

// ======================================================================
// The apps (WittyMediaClient)
// ======================================================================
const FEATURES = {
  "head": [
    "",
    "Browser",
    "Desktop app",
    "iPhone and iPad",
    "Apple TV",
    "Android phone and tablet",
    "Android TV"
  ],
  "rows": [
    [
      "From away, peer to peer",
      "No: needs the app",
      "Yes",
      "Yes",
      "Yes, and joins by a code",
      "Yes",
      "Yes, and joins by a code"
    ],
    [
      "Server’s pages, modules’ pages included",
      "Yes",
      "Yes",
      "Yes",
      "Yes",
      "Yes",
      "Yes"
    ],
    [
      "Layout options",
      "Yes",
      "Yes",
      "Not yet",
      "Not yet",
      "Yes",
      "Yes"
    ],
    [
      "Sign in with your phone (QR and PIN)",
      "Yes",
      "Yes",
      "Yes",
      "Yes",
      "Yes",
      "Yes"
    ],
    [
      "Saved servers first, removing old ones",
      "—",
      "Yes",
      "Yes",
      "Yes",
      "Yes",
      "Yes"
    ],
    [
      "Karaoke that sets itself up",
      "Yes",
      "Yes",
      "Yes",
      "Written, not run yet",
      "Yes",
      "Yes"
    ],
    [
      "Live TV guide with channel sets",
      "Yes",
      "Yes",
      "The server’s page",
      "Its own guide",
      "The server’s page",
      "Its own guide"
    ]
  ]
}

export function client() {
  const { site } = d()
  const body = `
${pageHead({ eyebrow: 'Client apps', title: 'Client apps for your server', lead: 'They are optional. Any web browser works too.' })}
<section class="section">
  <div class="wrap stack">
    <div class="two-up">
      <article class="card"><div class="card-top"><span class="tile">${icon('server')}</span><h2 class="col-h">First the server</h2></div><p>An app shows what your server holds, so set up the server first.</p><div class="btn-row">${btn('/download/server-client/#server', 'Get the server', { kind: 'primary', iconName: 'download' })}</div></article>
      <article class="card"><div class="card-top"><span class="tile">${icon('devices')}</span><h2 class="col-h">Then a client app</h2></div><p>See which devices have a download. The rest are <span class="pill warn">In progress</span>.</p><div class="btn-row">${btn('/download/server-client/#client', 'Get a client app', { kind: 'primary', iconName: 'download' })}</div></article>
    </div>
    <h2 class="center">On a phone-sized screen</h2>
    <p class="center muted">The server’s own web pages, as a phone shows them. No app needed.</p>
    <div class="phones">${['phone-home', 'phone-movies', 'phone-film', 'phone-guide'].map(pagePic).join('')}</div>
    ${picCredits}
    <p class="center muted">${esc(site.say.noMedia)}</p>
  </div>
</section>`
  return { path: '/client/', html: page({ path: '/client/', title: 'Client apps', description: 'Optional apps for your WittyMediaServer.', body: centeredPage(body), active: '/client/' }) }
}

// ======================================================================
// WittyMediaPlayer and WittyReader
// ======================================================================
export function player() {
  const { site, latest, repos } = d()
  const r = latest.player
  const body = `
${pageHead({
    eyebrow: 'Desktop player', title: 'WittyMediaPlayer', lead: esc(site.say.player),
    buttons: [r ? btn('/download/player/', 'Download', { kind: 'primary', iconName: 'download' }) : '', btn(gh(site.repos.player), 'Follow on GitHub', { kind: r ? 'ghost' : 'primary', iconName: 'github', external: true })].join(''),
    meta: r ? `<span class="pill mono">${esc(r.version)}</span><span>Released ${longDate(r.date)}</span><span>${esc(site.say.appsLicence)}</span>` : `<span class="pill warn">No release yet</span><span>Windows only for now</span><span>${esc(site.say.appsLicence)}</span>`,
  })}
<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'What it does', title: 'Discs and files, on your own computer', intro: 'Using the same disc engines as WittyMediaServer, with no server and no account.' })}
    <div class="grid three">
      ${[
        ['disc', 'Real disc menus', 'DVDs and Blu-rays with their own menus: arrows, Enter and the mouse work the disc’s buttons, with title, chapter and angle controls.'],
        ['film', 'Ordinary files', 'MKV, MP4, AVI, WebM, MP3, FLAC and more, with audio and subtitle choice. Subtitle files beside a video are found by themselves.'],
        ['download', 'Straight from the drive', 'Plays from a disc drive, an .iso or .img image, or a VIDEO_TS or BDMV folder, and can copy a disc to one image to keep.'],
        ['music', 'Audio CDs', 'Plays and copies CDs on a CD screen of its own, to FLAC, ALAC, MP3, AAC, Opus and more, with tags and cover art.'],
        ['sparkle', 'WittyVisualizer', 'Seventeen light shows that follow the music, with a flash limiter and a calm mode. Off until you turn it on.'],
        ['search', 'Why this title', 'Play main feature plays the film the disc engines rank first. Disc → Why this title says why, Versions, Editions and Episodes list the rest, and your own pick is remembered per disc.'],
        ['package', 'A real installer', 'An MSI installer and a proper uninstaller, with fixes for keyboard and screen-reader use.'],
        ['shield', 'Nothing unlocked', 'Copy-protected discs get a plain message. The disc engines read discs; they never decrypt them.'],
        ['lock', 'Keeps to itself', 'No telemetry. Nothing leaves your computer unless you press a button that says so.'],
      ].map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section tint">
  <div class="wrap narrow">
    <h2>Not yet</h2>
    <ul class="mt-4 prose">
      <li>Blu-ray menus written in Java don’t run. The disc plays its titles instead, and the window says so.</li>
      <li>Sound is stereo with the built-in playback. Surround tracks are mixed down, unless you choose to play through the VLC libraries you’ve installed yourself.</li>
      <li>Windows only for now, on Windows 10 version 1809 or newer. Nothing in the design stops other systems.</li>
    </ul>
    <p class="mt-6 muted">A copy-protected disc gets a plain message, and nothing here unlocks it. Thank you to VideoLAN and the VLC contributors: if VLC is installed, the player can use its libraries as an option. They aren’t included and aren’t needed.</p>
  </div>
</section>
<div class="wrap"><p class="center mt-6"><a href="/wittytube/">WittyTube</a>: a video site of your own, with looks from the years you remember. <span class="pill warn">In progress</span></p></div>
${cta()}`
  return { path: '/player/', html: page({ path: '/player/', title: 'WittyMediaPlayer', description: site.say.player, body, active: '/player/' }) }
}

export function reader() {
  const { site, latest } = d()
  const r = latest.reader
  const body = `
${pageHead({
    eyebrow: 'Desktop reader', title: 'WittyReader', lead: esc(site.say.reader),
    buttons: [r ? btn('/download/reader/', 'Download', { kind: 'primary', iconName: 'download' }) : '', btn(gh(site.repos.reader), 'GitHub', { kind: 'ghost', iconName: 'github', external: true })].join(''),
    meta: r ? `<span class="pill mono">${esc(r.version)}</span><span>Released ${longDate(r.date)}</span><span>Windows, macOS and Linux</span><span>${esc(site.say.appsLicence)}</span>` : `<span class="pill warn">No release yet</span><span>${esc(site.say.appsLicence)}</span>`,
  })}
<section class="section">
  <div class="wrap">
    ${windowShot('reader-comic', { title: 'The comic reader', caption: 'The same comic reader, as WittyMediaServer shows it' })}
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'What it does', title: 'The Witty readers, on their own', intro: 'The same readers as WittyMediaServer, for when you don’t run a server.' })}
    <div class="grid three">
      ${[
        ['book', 'Books, PDFs and comics', 'EPUB with WittyEbook, PDFs with WittyPDF, and comics and manga with WittyComics.'],
        ['sparkle', 'Study tools', 'Highlights, notes, bookmarks, citations, reading aloud, and a pen with pressure, from WittyInk.'],
        ['list', 'Your library', 'Continue reading, search, filters, and covers and titles taken from the files themselves.'],
        ['lock', 'On your device', 'Books, positions and notes stay with you. The only outside request is a dictionary look-up, off until you turn it on.'],
        ['shield', 'Books can’t run code', 'EPUB files are sandboxed with scripts blocked, and PDF scripts and forms are off.'],
        ['copy', 'Notes go with you', 'Export a book’s notes and import them on another device, or save a readable summary.'],
        ['palette', 'Themes', 'Witty, Light, Paper, Cinema, Evergreen, High contrast, Midnight and True black, or match this device.'],
        ['layers', 'Big files', 'Large PDFs and comics are read in pieces, so they open quickly, and a book only counts as finished when you reach its end.'],
        ['download', 'Opens your files', 'Installers for Windows, macOS and Linux (.deb, .rpm and AppImage), with books, PDFs and comics opening in it from your files.'],
      ].map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('\n      ')}
    </div>
    <p class="mt-6 muted">There are installers for Windows, macOS and Linux, and a copy on your own web server can be installed from a phone’s browser. WittyReader doesn’t connect to your server: to read books that are on it, open them in a browser.</p>
  </div>
</section>
${cta()}
${viewer()}`
  return { path: '/reader/', html: page({ path: '/reader/', title: 'WittyReader', description: site.say.reader, body, active: '/reader/' }) }
}

// ======================================================================
// Every project
// ======================================================================
export function projects() {
  const { projects: P, modules, latest, repos } = d()
  const byRepo = new Set(P.projects.map((p) => p.repo.toLowerCase()))
  const fromCatalog = modules.filter((m) => !byRepo.has(String(m.repo).toLowerCase())).map((m) => ({
    name: m.name, repo: m.repo, kind: m.latest ? 'module' : 'library', page: `/modules/${m.id}/`, summary: m.summary, module: m,
  }))
  const all = [...P.projects, ...fromCatalog]
  const versionOf = (p) => {
    const key = Object.entries(d().site.repos).find(([, r]) => r === p.repo)?.[0]
    if (key && latest[key]) return latest[key].version
    return p.module?.latest?.version || null
  }
  const card = (p) => {
    const v = versionOf(p)
    const lic = p.licence || p.module?.latest?.license || null
    const live = repos[p.repo]?.exists !== false
    return `<article class="card project link">
    ${p.module ? moduleIcon(p.module, 44) : p.logo ? `<img src="/images/brand/${p.logo}.svg" alt="" width="44" height="44">` : `<span class="tile${p.kind === 'planned' ? ' muted' : ''}">${icon(p.icon || 'layers')}</span>`}
    <h3>${p.page ? `<a href="${esc(p.page)}">${esc(p.name)}</a>` : `<a href="${gh(p.repo)}" rel="noopener">${esc(p.name)}</a>`}${v ? `<span class="pill mono">${esc(v)}</span>` : p.kind === 'planned' ? '<span class="pill muted">Design only</span>' : ''}</h3>
    <p>${p.say === 'relay' ? byVersion(esc(d().site.say.relay), esc(d().site.say.relayNext)) : esc(p.say ? d().site.say[p.say] : p.summary)}</p>
    ${p.status ? `<p class="muted">${esc(p.status)}</p>` : ''}
    ${live ? `<div class="links"><a href="${gh(p.repo)}" rel="noopener">${esc(p.repo)}</a>${lic ? `<span class="muted">${esc(lic)}</span>` : ''}</div>` : ''}
  </article>`
  }
  const body = `
${pageHead({ eyebrow: 'The whole project', title: 'Every project', lead: `WittyMediaServer is made of many projects, each with its own repository, versions and releases. Here they all are. ${esc(d().site.say.licences)}` })}
${P.groups.map((g) => {
    const list = all.filter((p) => p.kind === g.id)
    if (!list.length) return ''
    return `<section class="section" id="${g.id}">
  <div class="wrap">
    ${sectionHead({ title: g.title, intro: esc(g.intro) })}
    <div class="grid ${g.id === 'app' ? 'two' : 'three'}">
      ${list.map(card).join('\n      ')}
    </div>
  </div>
</section>`
  }).join('\n')}`
  return { path: '/projects/', html: page({ path: '/projects/', title: 'Every project', description: 'The server, its apps, its modules and the parts they’re built from, each a project of its own.', body, active: '/projects/' }) }
}

// ======================================================================
// Modules
// ======================================================================
export function modulesPage() {
  const { site, modules, catalog } = d()
  const listed = modules
  const groups = [...new Set(listed.map((m) => m.group || 'other'))].sort((a, b) => groupName(a).localeCompare(groupName(b)))
  const count = (g) => listed.filter((m) => (m.group || 'other') === g).length
  const body = `
${pageHead({
    eyebrow: 'Module catalog', title: 'Modules', lead: esc(site.say.modules),
    buttons: [btn(site.docs.modules, 'How modules work', { iconName: 'external', after: true, external: true }), btn(gh(site.repos.catalog), 'The catalog on GitHub', { kind: 'ghost', iconName: 'github', external: true })].join(''),
    meta: `<span>${listed.length} modules</span>${catalog.generated ? `<span>Catalog updated ${longDate(catalog.generated)}</span>` : ''}`,
  })}
<section class="section tight">
  <div class="wrap stack">
    <div class="trio">${['dvd-menu', 'wittytv-guide', 'games'].map(pagePic).join('')}</div>
    <p class="center muted">Disc menus, Live TV and games each come from a module.</p>
    <div class="duo">
      <article class="card center"><h2 class="col-h">Karaoke and light shows</h2><p>Music in your library can be turned into karaoke.</p><a class="btn" href="/karaoke/">See karaoke</a></article>
      <article class="card center"><h2 class="col-h">WittyTube</h2><p><span class="pill warn">In progress</span> A video site of your own. Not in the catalog yet.</p><a class="btn" href="/wittytube/">See WittyTube</a></article>
    </div>
    ${picCredits}
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${orbit()}
    <div class="notice info mt-8">${icon('puzzle')}<p>Nothing is installed from this page. On your server, an administrator adds modules from <strong>Settings → Modules → Browse the store</strong>, which reads this same catalog.</p></div>
    <div class="notice mt-4" data-catalog-live="${esc(site.catalogLive)}" data-serial="${esc(catalog.serial ?? 0)}" hidden>${icon('sparkle')}<p data-catalog-msg></p></div>
    <div class="toolbar mt-8" data-filter-list="#mods" data-empty="#mods-none" data-param="group" hidden>
      <div class="filters" role="group" aria-label="Show">
        <button type="button" class="chip" data-value="all" aria-pressed="true">All <span class="n">${listed.length}</span></button>
        ${groups.map((g) => `<button type="button" class="chip" data-value="${esc(g)}" aria-pressed="false">${esc(groupName(g))} <span class="n">${count(g)}</span></button>`).join('')}
      </div>
      <label class="search">${icon('search')}<span class="sr-only">Search modules</span><input type="search" placeholder="Search modules" autocomplete="off"></label>
    </div>
    <h2 class="sr-only">Every module</h2>
    <div class="mods" id="mods">
      ${listed.map(moduleCard).join('\n      ')}
    </div>
    <p class="empty mt-4" id="mods-none" hidden>No module matches that. Try another word, or show all.</p>
  </div>
</section>
<section class="section tint">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'How they work', title: 'Safe to add, easy to take away' })}
    <div class="grid three">
      ${[
        ['shield', 'Signed', 'Each version’s files are listed with their checksums, and the list is signed. The server checks both before anything runs.'],
        ['lock', 'Limited', 'A module lists what it asks for, such as the network or a folder of its own. The server keeps its own list of which modules may have each, and starts their programs in a sandbox where the system has one.'],
        ['puzzle', 'Yours to remove', 'Turn a module off or remove it whenever no library or other module needs it. Your media, watch history and settings stay as they are.'],
      ].map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}
    </div>
    <p class="mt-6 muted">Modules work with server 0.6.0-alpha and later. Each module page says which server versions it fits, and which module API it was built for. ${esc(site.say.modulesPages)} Server 0.8.0-alpha takes modules built for API 3 and API 4, so a module works as before until it is upgraded.</p>
  </div>
</section>`
  return { path: '/modules/', html: page({ path: '/modules/', title: 'Modules', description: site.say.modules, body: centeredPage(body), active: '/modules/' }) }
}

// The download pages' release channel chooser, sharing their stored setting.
function orbit() {
  const { releases } = d()
  const rec = recommendedChannel(releases)
  return chooser(releases, rec || 'alpha', rec)
}

export function modulePage(m) {
  const { site, modules } = d()
  const v = m.latest
  const req = (m.requires || []).map((id) => modules.find((x) => x.id === id)).filter(Boolean)
  const usedBy = modules.filter((x) => (x.requires || []).includes(m.id))
  const fits = (x) => x.minServer ? `${x.minServer}${x.maxServer ? ` to ${x.maxServer}` : ' and later'}` : 'Any'
  const platformNames = (x) => Object.keys(x.platforms || {}).map((p) => p.replace('darwin', 'macOS').replace('windows', 'Windows').replace('linux', 'Linux').replace('freebsd', 'FreeBSD').replace('-', ' '))
  const PERMS = { programs: 'Other programs, such as FFmpeg', data: 'A folder of its own', network: 'The network', devices: 'This machine’s devices, such as a TV tuner' }
  const facts = [
    v && ['Version', `<span class="pill mono">${esc(v.version)}</span>${v.released ? ` <span class="muted">${longDate(v.released)}</span>` : ''}`],
    v && ['Works with', `Server ${esc(fits(v))}`],
    v?.api && ['Module API', v.api >= 4 && v.delivery !== 'library' ? `${esc(v.api)}: describes what it adds to every app in its own <code>sdui.json</code>` : esc(v.api)],
    ['Group', esc(groupName(m.group))],
    m.publisher && ['Publisher', m.publisher.url ? ext(m.publisher.url, esc(m.publisher.name)) : esc(m.publisher.name)],
    v?.license && ['Licence', esc(v.license)],
    v?.delivery && ['How it runs', esc(DELIVERY[v.delivery] || v.delivery)],
    v?.permissions?.length && ['Asks for', `<ul>${v.permissions.map((p) => `<li>${esc(PERMS[p] || p)}</li>`).join('')}</ul>`],
    m.needs?.length && ['Needs', `<ul>${m.needs.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`],
    req.length && ['Comes with', req.map((x) => `<a href="/modules/${x.id}/">${esc(x.name)}</a>`).join(', ')],
    usedBy.length && ['Used by', usedBy.map((x) => `<a href="/modules/${x.id}/">${esc(x.name)}</a>`).join(', ')],
    v?.platforms && ['Systems', esc(platformNames(v).join(', ') || 'Any')],
  ].filter(Boolean)
  const body = `
<header class="page-head">
  <div class="wrap">
    <a class="crumb" href="/modules/">${icon('back')}All modules</a>
    <div class="mod-head">
      ${m.icon64 ? `<img src="${m.icon64}" alt="" width="88" height="88">` : `<span class="tile">${icon('puzzle')}</span>`}
      <div class="stack tight">
        <p class="eyebrow">${esc(groupName(m.group))}</p>
        <h1>${esc(m.name)}</h1>
      </div>
    </div>
    <p class="lead">${esc(m.summary)}</p>
    <div class="btn-row">${m.repo ? btn(gh(m.repo), 'Repository', { kind: 'primary', iconName: 'github', external: true }) : ''}${m.repo && v ? btn(`${gh(m.repo)}/releases`, 'Releases', { kind: 'ghost', iconName: 'external', after: true, external: true }) : ''}</div>
  </div>
</header>
<section class="section">
  <div class="wrap layout-side">
    <div class="stack">
      <div class="prose">${render(m.description || m.summary)}</div>
      ${m.updates ? `<div class="prose"><h2>What an update to it changes</h2><p>${inline(m.updates)}</p></div>` : ''}
      ${m.stays ? `<div class="prose"><h2>What stays with the server</h2><p>${inline(m.stays)}</p></div>` : ''}
      ${m.versions?.length > 1 ? `<div class="prose"><h2>Versions</h2></div>
      <div class="table-wrap"><table><thead><tr><th>Version</th><th>Released</th><th>Works with server</th></tr></thead><tbody>
        ${m.versions.map((x) => `<tr><td><code>${esc(x.version)}</code></td><td>${x.released ? shortDate(x.released) : ''}</td><td>${esc(fits(x))}</td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </div>
    <aside><dl class="facts">${facts.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl></aside>
  </div>
</section>
<section class="section">
  <div class="wrap">
    ${v ? orbit() : ''}
    <div class="notice info mt-8">${icon('puzzle')}<p>${v ? `To add it, go to <strong>Settings → Modules → Browse the store</strong> on your server.` : `It comes inside the modules that use it, so there’s nothing to add.`}</p></div>
  </div>
</section>`
  return { path: `/modules/${m.id}/`, html: page({ path: `/modules/${m.id}/`, title: `${m.name}`, description: m.summary, body, active: '/modules/', image: m.icon64 || undefined }) }
}

// ======================================================================
// News, articles and releases
// ======================================================================
// The news section has three pages, with their own strip of links under the masthead: the front
// page (the newest story first, more stories, and the latest releases at the side), every article,
// and every release's notes. The site's own menu marks all three as News.
const NEWS_SECTIONS = [
  ['front', '/news/', 'Front page'],
  ['articles', '/news/articles/', 'News'],
]
function newsMast(current, { title, lead }) {
  const { news, releases } = d()
  const newest = [news[0]?.updated || news[0]?.date, releases[0]?.date].filter(Boolean).sort().pop()
  return `<header class="news-mast">
  <div class="wrap">
    <div class="news-mast-top">
      <div class="stack tight">
        <p class="eyebrow">WittyMediaServer</p>
        <h1>${esc(title)}</h1>
        <p class="lead">${lead}</p>
      </div>
      ${newest ? `<p class="news-updated">Updated <time datetime="${isoDate(newest)}">${longDate(newest)}</time></p>` : ''}
    </div>
    <nav class="news-nav" aria-label="News sections">
      <div class="news-nav-links">${NEWS_SECTIONS.map(([k, href, label]) => `<a href="${href}"${k === current ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</div>
      <a class="news-feed" href="/news/feed.xml">${icon('feed')}<span class="feed-word">Feed</span></a>
    </nav>
  </div>
</header>`
}

/** An article's own drawn picture, images/news/art/<art>.webp. The .jpg beside it is for link previews. */
function artImg(a, { alt = '', eager = false } = {}) {
  return `<img src="/images/news/art/${esc(a.art)}.webp" alt="${esc(alt)}" width="1600" height="900"${eager ? '' : ' loading="lazy"'} decoding="async">`
}
/** An article's picture, or the family's orbit and logo when it has none. */
function storyArt(a, eager = false) {
  if (a.art) return `<div class="story-art">${artImg(a, { eager })}</div>`
  return a.image && shotOf(a.image)
    ? `<div class="story-art">${shotImg(a.image, { alt: '', eager })}</div>`
    : `<div class="story-art plain" aria-hidden="true"><img src="${ctx.assets.brandLogo}" alt="" width="96" height="96" loading="lazy" decoding="async"></div>`
}
const kicker = (a) => a.release ? `${esc(a.release.productName)} ${esc(a.release.version)}` : 'Project news'
function story(a, kind = '', eager = false) {
  return `<article class="story${kind ? ' ' + kind : ''}">
  ${storyArt(a, eager)}
  <div class="story-body">
    <p class="kicker">${kicker(a)}</p>
    <h3><a href="/news/${a.slug}/">${esc(a.title)}</a></h3>
    <p class="dek">${esc(a.summary)}</p>
    <p class="story-meta">${a.updated ? 'Updated ' : ''}<time datetime="${isoDate(a.updated || a.date)}">${longDate(a.updated || a.date)}</time></p>
  </div>
</article>`
}
const monthOf = (date) => new Date(String(date).slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
function byMonth(list, date) {
  const groups = []
  for (const x of list) {
    const m = monthOf(date(x))
    if (groups.at(-1)?.month !== m) groups.push({ month: m, items: [] })
    groups.at(-1).items.push(x)
  }
  return groups
}
const realSummary = (r) => { const s = releaseSummary(r); return /^(Downloads for |Notes on GitHub)/.test(s) ? '' : s }
const PRODUCTS = [['server', 'WittyMediaServer'], ['client', 'WittyMediaClient'], ['reader', 'WittyReader'], ['player', 'WittyMediaPlayer']]

export function newsPage() {
  const { news, releases, latest } = d()
  const [lead, ...rest] = news
  const seconds = rest.slice(0, 2), more = rest.slice(2, 8)
  const body = `
${newsMast('front', { title: 'News', lead: 'Announcements, plans and release notes for WittyMediaServer and its apps.' })}
<section class="section news-front">
  <div class="wrap news-grid">
    <div class="news-main">
      ${lead ? `<h2 class="sr-only">Top story</h2>${story(lead, 'lead', true)}` : '<p class="empty">No news yet.</p>'}
      ${seconds.length ? `<h2 class="sr-only">More top stories</h2><div class="news-seconds">${seconds.map((a) => story(a)).join('')}</div>` : ''}
      ${more.length ? `<div class="news-block">
        <h2 class="news-rule">More news</h2>
        <div class="news-list">${more.map((a) => story(a, 'row')).join('')}</div>
      </div>` : ''}
      <a class="news-all" href="/news/articles/">Every article${icon('arrow')}</a>
    </div>
    <aside class="news-side">
      <div class="news-block">
        <h2 class="news-rule">Latest versions</h2>
        <ul class="side-list versions">
          ${PRODUCTS.filter(([k]) => latest[k]).map(([k, name]) => {
            const r = latest[k]
            return `<li><a href="${r.path}"><span class="side-name">${esc(name)}</span><span class="pill mono">${esc(r.version)}</span><time datetime="${isoDate(r.date)}">${shortDate(r.date)}</time></a></li>`
          }).join('')}
        </ul>
        <a class="news-all small" href="/download/">Downloads${icon('arrow')}</a>
      </div>
      <div class="news-block">
        <h2 class="news-rule">Recent releases</h2>
        <ul class="side-list releases">
          ${releases.slice(0, 8).map((r) => `<li><a href="${r.path}"><time datetime="${isoDate(r.date)}">${shortDate(r.date)}</time><span class="side-name">${esc(r.productName)} ${esc(r.version)}</span>${realSummary(r) ? `<span class="side-dek">${esc(realSummary(r))}</span>` : ''}</a></li>`).join('')}
        </ul>
      </div>
    </aside>
  </div>
</section>`
  return { path: '/news/', html: page({ path: '/news/', title: 'News', description: 'Announcements, plans and release notes for WittyMediaServer and its apps.', body, active: '/news/' }) }
}

/** Every article, newest first, by month. */
export function newsArticlesPage() {
  const { news } = d()
  const body = `
${newsMast('articles', { title: 'News', lead: 'Every article: announcements, plans and the stories behind each release.' })}
<section class="section">
  <div class="wrap stack-xl">
    ${byMonth([...news].sort((a, b) => b.date.localeCompare(a.date)), (a) => a.date).map((g) => `<div class="news-month">
      <h2 class="news-rule">${esc(g.month)}</h2>
      <div class="news-cardgrid">${g.items.map((a) => story(a, 'card')).join('')}</div>
    </div>`).join('\n    ') || '<p class="empty">No articles yet.</p>'}
  </div>
</section>`
  return { path: '/news/articles/', html: page({ path: '/news/articles/', title: 'Articles', description: 'Every WittyMediaServer article: announcements, plans and the stories behind each release.', body, active: '/news/' }) }
}

export function articlePage(a) {
  const { site } = d()
  const r = a.release
  let text
  try { text = render(a.body, { blocks: true }) } catch (e) { throw new Error(`content/news/${a.file}: ${e.message}`) }
  const body = `
<header class="page-head">
  <div class="wrap narrow">
    <div class="article-top">
      <a class="crumb" href="/news/articles/">${icon('back')}News</a>
      <p class="eyebrow">${r ? `${esc(r.productName)} ${esc(r.version)}` : 'Article'}</p>
    </div>
    <h1>${esc(a.title)}</h1>
    <p class="lead">${esc(a.summary)}</p>
    <div class="meta"><time datetime="${isoDate(a.date)}">${longDate(a.date)}</time><span>${minutes(text)} min read</span>${a.updated ? `<span>Updated <time datetime="${isoDate(a.updated)}">${longDate(a.updated)}</time></span>` : ''}</div>
  </div>
</header>
<section class="section">
  <div class="wrap narrow">
    ${a.art ? `<figure class="article-art">${artImg(a, { alt: a.artAlt, eager: true })}${a.artCredit || a.artAI ? `<figcaption>${a.artAI ? `<p class="art-ai"><strong>Made with AI</strong> <span>${esc(a.artAI)}</span></p>` : ''}${render(a.artCredit)}</figcaption>` : ''}</figure>` : a.image && shotOf(a.image) ? windowShot(a.image, { eager: true }) + '<div class="mt-8"></div>' : ''}
    ${a.contents ? contents(text) : ''}
    <div class="prose article">${text}</div>
    <div class="btn-row mt-8">
      ${r ? btn(r.path, `${r.productName} ${r.version}: notes and downloads`, { kind: 'primary', iconName: 'arrow', after: true }) : ''}
      ${btn('/news/articles/', 'More news', { kind: 'ghost' })}
    </div>
  </div>
</section>`
  return { path: `/news/${a.slug}/`, html: page({ path: `/news/${a.slug}/`, title: a.title, description: a.summary, body, active: '/news/', type: 'article', image: a.art ? `/images/news/art/${a.art}.jpg` : a.image && shotOf(a.image) ? `/images/shots/${a.image}.webp` : undefined }) }
}

/** An old release address: it sends you to that version on its download page. */
export function releaseMoved(r) {
  const title = `${r.productName} ${r.version}`
  return { file: `${r.old.slice(1)}index.html`, path: r.old, html: moved(r.path, title) }
}
/** /news/releases/ was a list of every release; the download pages carry them now. */
export const releasesMoved = () => ({ file: 'news/releases/index.html', path: '/news/releases/', html: moved('/download/', 'Release notes') })
const moved = (to, title) => `<!doctype html>
<html lang="${d().site.language}"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${esc(to)}"><meta name="robots" content="noindex"><meta name="description" content="This page has moved to the download pages."><link rel="canonical" href="${esc(d().site.url + to.split('#')[0])}"><title>${esc(title)} has moved</title></head>
<body><h1>${esc(title)} has moved</h1><p><a href="${esc(to)}">Go to the download page</a></p></body></html>
`

// ======================================================================
// Gallery
// ======================================================================
export function gallery() {
  const { site, shots, shotGroups } = d()
  const local = shots.filter((s) => s.local)
  const groups = shotGroups.filter((g) => local.some((s) => s.group === g))
  const body = `
${pageHead({ eyebrow: 'From the project', title: 'Gallery', lead: `${esc(site.say.shotsNote)} ${esc(site.say.noMedia)} <span class="wip"><span class="pill warn">In progress</span></span> The new layouts and color themes are on <a href="/try/">the Try it page</a>.` })}
<section class="section">
  <div class="wrap">
    <p class="center mt-6"><a href="/wittytube/">WittyTube</a>: a video site of your own, with looks from the years you remember. <span class="pill warn">In progress</span></p>
    <div class="toolbar" data-filter-list="#gallery" data-empty="#gallery-none" data-param="show" hidden>
      <div class="filters" role="group" aria-label="Show">
        <button type="button" class="chip" data-value="all" aria-pressed="true">All</button>
        ${groups.map((g) => `<button type="button" class="chip" data-value="${groupTag(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}
      </div>
    </div>
    <div class="shots three mixed" id="gallery">
      ${local.map((s, i) => shotCard(s.id, i + 1)).join('\n      ')}
    </div>
    <p class="empty" id="gallery-none" hidden>No pictures here.</p>
    ${creditsLine()}
  </div>
</section>
${viewer()}`
  return { path: '/gallery/', html: page({ path: '/gallery/', title: 'Gallery', description: `${site.say.shotsNote} ${site.say.noMedia}`, body, active: '/gallery/' }) }
}

// ======================================================================
// Not found
// ======================================================================
export function notFound() {
  const body = `
<section class="notfound">
  <div class="wrap narrow">
    <p class="code" aria-hidden="true">404</p>
    <h1 class="mt-4">That page isn’t here</h1>
    <p class="mt-4 muted">It may have moved when the site was rebuilt. These are the places most people look for.</p>
    <div class="btn-row center mt-8">
      ${btn('/', 'Home', { kind: 'primary', iconName: 'home' })}
      ${btn('/download/server-client/', 'Download', { iconName: 'download' })}
      ${btn('/news/', 'News', { kind: 'ghost' })}
      ${btn('/modules/', 'Modules', { kind: 'ghost' })}
    </div>
  </div>
</section>`
  return { path: '/404.html', file: '404.html', html: page({ path: '/404.html', title: 'Page not found', description: 'That page isn’t here.', body, noindex: true }) }
}

// ======================================================================
// Try it: every layout (the server's experiences) in every theme
// ======================================================================
const LOOK_SIZE = { desktop: { w: 1280, h: 800 }, phone: { w: 520, h: 1125 } }
const lookSrc = (form, exp, theme) => `/images/looks/${form}/${exp}/${theme}.webp${ctx.assets.looksV || ''}`
const has = (form, exp, theme) => (d().looks?.[form]?.[exp] || []).includes(theme)
const hasNext = (form, exp, theme) => (d().looksNext?.[form]?.[exp] || []).includes(theme)
/** A layout's picture in its own colours, in each version that has one. */
const lookImg = (x, form, alt) => {
  const one = (dir, cls) => `<img${cls} src="/images/${dir}looks/${form}/${x.id}/${x.theme}.webp${ctx.assets.looksV || ''}" alt="${alt}" width="${LOOK_SIZE[form].w}" height="${LOOK_SIZE[form].h}" loading="lazy" decoding="async">`
  if (!hasNext(form, x.id, x.theme)) return one('', '')
  return (has(form, x.id, x.theme) ? one('', ' class="when-today"') : '') + one('next/', ' class="when-next"')
}

/** The front page's row of layouts, each on a phone in its own colours. */
function looksShelf() {
  const { experiences, themes } = d()
  const cards = experiences.filter((x) => has('phone', x.id, x.theme) || hasNext('phone', x.id, x.theme))
  if (!cards.length) return ''
  return `<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'New in 0.8', title: `${cards.length} layouts. ${themes.length} colours. One server.`, intro: 'Each screen in your home can have its own look: a quiet cinema, a cable guide, a console’s crossbar, teletext, or a dashboard of widgets. Every one is in the download.', more: '/try/', moreLabel: 'Try them all' })}
    <div class="shelf" role="list">
      ${cards.map((x) => `<a class="look-card" role="listitem" href="/try/?look=${esc(x.id)}">
        <span class="pic"><img src="/images/${hasNext('phone', x.id, x.theme) ? 'next/' : ''}looks/phone/${x.id}/${x.theme}.webp${ctx.assets.looksV || ''}" alt="" width="${LOOK_SIZE.phone.w}" height="${LOOK_SIZE.phone.h}" loading="lazy" decoding="async"></span>
        <span><strong>${esc(x.name)}</strong><span class="tag">${esc(x.tagline || '')}</span></span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>`
}

export function tryPage() {
  const { experiences, themes } = d()
  const first = experiences.find((x) => has('desktop', x.id, x.theme)) || experiences[0]
  const themeName = (id) => themes.find((t) => t.id === id)?.name || id
  const data = {
    size: LOOK_SIZE,
    exps: experiences.map((x) => ({ id: x.id, name: x.name, tagline: x.tagline, description: x.description, theme: x.theme })),
    themes: themes.map((t) => ({ id: t.id, name: t.name })),
    have: d().looks,
    next: d().looksNext,
    v: ctx.assets.looksV || '',
  }
  const pic = first && has('desktop', first.id, first.theme) ? lookSrc('desktop', first.id, first.theme) : ''
  const body = `
${pageHead({ eyebrow: 'Try it', title: 'Every look, before you install', lead: `${experiences.length} looks and ${themes.length} color themes.` })}
<div class="wrap"><p class="center mt-6"><a href="/wittytube/">WittyTube</a>: a video site of your own, with looks from the years you remember. <span class="pill warn">In progress</span></p></div>
<section class="section try-section">
  <div class="wrap">
    <div class="try" data-try="${esc(JSON.stringify(data))}">
      <div class="try-controls">
        <div class="seg" role="radiogroup" aria-label="Screen">
          <button type="button" role="radio" aria-checked="true" data-form="desktop">${icon('laptop')}Computer</button>
          <button type="button" role="radio" aria-checked="false" data-form="phone">${icon('phone')}Phone</button>
        </div>
        <h2 class="try-h" id="try-layouts">Layout</h2>
        <div class="try-opts layouts" role="radiogroup" aria-labelledby="try-layouts">
          ${experiences.map((x) => `<button type="button" class="try-opt" role="radio" aria-checked="${x.id === first?.id}" data-exp="${esc(x.id)}"><span class="nm">${esc(x.name)}</span><span class="tg">${esc(x.tagline || '')}</span></button>`).join('\n          ')}
        </div>
        <h2 class="try-h" id="try-colours">Colors</h2>
        <div class="try-opts colours" role="radiogroup" aria-labelledby="try-colours">
          ${themes.map((t) => `<button type="button" class="try-opt sw" role="radio" aria-checked="${t.id === first?.theme}" data-theme="${esc(t.id)}" data-pv="${esc(t.id)}"><span class="pv"><i></i><u></u><b></b></span><span class="nm">${esc(t.name)}</span></button>`).join('\n          ')}
        </div>
        <div class="try-actions">
          <button type="button" class="btn small ghost" data-try-own hidden>${icon('layout')}<span></span></button>
          <button type="button" class="btn small" data-try-keep hidden>${icon('palette')}<span>Keep these colors for this site</span></button>
        </div>
      </div>
      <figure class="try-stage" data-form="desktop">
        <div class="try-screen"><img src="${pic}" alt="Home in the ${esc(first?.name)} layout, with ${esc(themeName(first?.theme))} colors, on a computer" width="${LOOK_SIZE.desktop.w}" height="${LOOK_SIZE.desktop.h}" fetchpriority="high" decoding="async"></div>
        <figcaption>
          <strong data-try-title>${esc(first?.name)}, in ${esc(themeName(first?.theme))}</strong>
          <span data-try-desc>${esc(first?.description || '')}</span>
          <span class="credit">From a test server filled with openly licensed media, <a href="/credits/looks/">each work credited</a>. <span class="when-next" data-try-old hidden>This one is from today’s version.</span></span>
        </figcaption>
      </figure>
    </div>
    <noscript><p class="notice info mt-6">${icon('sparkle')}<span>Switching needs JavaScript. Every layout is below, in its own colours.</span></p></noscript>
  </div>
</section>

<section class="section tint">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'At a glance', title: 'All of them, in their own colors', intro: 'Each look comes with colors of its own, and works with the other themes too. <span class="pill warn wip">In progress</span> Choosing which looks the server offers.' })}
    <div class="look-grid">
      ${experiences.filter((x) => has('phone', x.id, x.theme) || hasNext('phone', x.id, x.theme)).map((x) => `<a class="look-card" href="/try/?look=${esc(x.id)}">
        <span class="pic">${lookImg(x, 'phone', `Home in the ${esc(x.name)} layout on a phone`)}</span>
        <span><strong>${esc(x.name)}</strong><span class="tag">${esc(x.description || x.tagline || '')}</span></span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>
${cta()}`
  return { path: '/try/', html: page({ path: '/try/', title: 'Try the looks', description: `See WittyMediaServer’s ${experiences.length} layouts in each of its ${themes.length} colour themes, on a computer and a phone.`, body, active: '/try/' }) }
}
