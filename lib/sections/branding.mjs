// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The logo and branding guidelines, at /docs/branding/: the logo and how to use it, the
// wordmark, the colours with their hex, RGB and CMYK values, the product marks, the
// typeface, and every holiday look from content/quips.json, alone and in context. Every
// file can be downloaded on its own, or all together as one ZIP made at build time.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { page, pageHead, sectionHead, btn, ext } from '../layout.mjs'
import { icon } from '../icons.mjs'
import { esc } from '../util.mjs'
import { quips } from '../quips.mjs'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const KIT = '/downloads/wittymediaserver-brand-kit.zip'

// ---- colours ----
const COLOURS = [
  ['Witty Violet', '#7955ff', 'The brand colour: buttons, links on light, the end of the logo’s ring.'],
  ['Soft Violet', '#9e85ff', 'The start of the logo’s ring.'],
  ['Violet Text', '#9174ff', '“Media” in the wordmark, and links, on dark backgrounds.'],
  ['Deep Violet', '#6d4fe0', '“Media” in the wordmark, and the accent, on light backgrounds.'],
  ['Amber', '#e0a030', 'The dot on the logo. Also warnings.'],
  ['Slate', '#20242d', 'The top of the logo’s tile.'],
  ['Night', '#13151a', 'The bottom of the logo’s tile.'],
  ['Ink', '#0f1115', 'The page, in the dark theme.'],
  ['Surface', '#171a21', 'Cards and panels, in the dark theme.'],
  ['Cloud', '#e8eaf0', 'Text on dark.'],
  ['Paper', '#f4f5f8', 'The page, in the light theme.'],
  ['Graphite', '#15171c', 'Text on light.'],
  ['Mint', '#3ad29f', 'Success.'],
  ['Coral', '#ff5c6c', 'Errors and danger.'],
]
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** CMYK by the plain formula, rounded to whole percent. Uncalibrated: a printer should match it to their own profile. */
function cmykOf(hex) {
  const [r, g, b] = rgbOf(hex).map((v) => v / 255)
  const k = 1 - Math.max(r, g, b)
  if (k >= 1) return [0, 0, 0, 100]
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100))
}
const light = (hex) => { const [r, g, b] = rgbOf(hex); return (0.299 * r + 0.587 * g + 0.114 * b) > 150 }

// ---- files ----
const FILES = [
  ['The logo', [
    ['icon.svg', '/images/brand/icon.svg', 'Vector, any size'],
    ['icon-512.png', '/images/brand/icon-512.png', '512 × 512'],
    ['icon-192.png', '/images/brand/icon-192.png', '192 × 192'],
    ['icon-maskable-512.png', '/images/brand/icon-maskable-512.png', 'For app icons that are cropped to a shape'],
    ['apple-touch-icon.png', '/images/brand/apple-touch-icon.png', 'Home screen icon on iPhone and iPad'],
    ['favicon.ico', '/images/brand/favicon.ico', 'Browser tabs'],
  ]],
  ['Product marks', [
    ['server.svg', '/images/brand/server.svg', 'WittyMediaServer'],
    ['client.svg', '/images/brand/client.svg', 'WittyMediaClient'],
    ['player.svg', '/images/brand/player.svg', 'WittyMediaPlayer'],
    ['reader.svg', '/images/brand/reader.svg', 'WittyReader'],
  ]],
  ['Artwork', [
    ['hero-dark.svg', '/images/brand/hero-dark.svg', 'Hero artwork, dark'],
    ['hero-light.svg', '/images/brand/hero-light.svg', 'Hero artwork, light'],
    ['social.png', '/images/brand/social.png', 'The picture shown when a link is shared'],
  ]],
]
const PRODUCTS = [['server', 'Witty', 'Media', 'Server'], ['client', 'Witty', 'Media', 'Client'], ['player', 'Witty', 'Media', 'Player'], ['reader', 'Witty', 'Reader', '']]

const PLACES = {
  corner: 'Corner: a hat, tilted on the top right corner',
  top: 'Top: a headband, or anything centred across the top',
  charm: 'Charm: hanging off the top right corner',
  badge: 'Badge: on the bottom right corner',
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const ISLAMIC = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah']
const NTH = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', '-1': 'last' }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** A holiday's date rule, in words. */
function dateWords(d, title) {
  if (d.fixed) { const [m, day] = d.fixed.split('-').map(Number); return `${day} ${MONTHS[m - 1]}${d.fixed === '02-29' ? ', in leap years' : ''}` }
  if (d.nth) return `the ${NTH[d.nth[2]]} ${DAYS[d.nth[1]]} of ${MONTHS[d.nth[0] - 1]}`
  if (d.easter != null) return 'Easter Sunday'
  if (d.hebrew) return `${d.hebrew[1]} ${d.hebrew[0]}, in the Hebrew calendar`
  if (d.islamic) return `${d.islamic[1]} ${ISLAMIC[d.islamic[0] - 1]}, in the Islamic calendar`
  if (d.chinese) return 'the first day of the Chinese lunar year'
  if (/holi/i.test(title)) return 'the day after the full moon of Phalguna'
  if (/diwali/i.test(title)) return 'the new moon of Kartika'
  if (/vesak/i.test(title)) return 'the full moon of May'
  return d.moon === 'new' ? 'a new moon' : 'a full moon'
}
const cap = (t) => t[0].toUpperCase() + t.slice(1)
const span = (s) => {
  const before = s.before || 0, after = s.after || 0, days = s.days || 1
  const lead = before ? `from ${before} day${before === 1 ? '' : 's'} before` : 'on the day'
  const until = days > 1 ? `, for its ${days} days` : ''
  return `Shows ${lead}${until}${after ? `, and ${after} day${after === 1 ? '' : 's'} after` : ''}.`
}

/** The logo with a holiday's colours and decorations, and the wordmark beside it: as the top bar shows it. */
function dressed({ logo, decor = [], size = '', word = true }) {
  const src = logo ? `/images/decor/logo-${logo}.svg` : '/images/brand/icon.svg'
  return `<span class="brand dressed bk-brand${size ? ` bk-${size}` : ''}"><img src="${src}" alt="" width="34" height="34">${decor.map((d) => `<img class="logo-decor place-${esc(d.place)}" src="/images/decor/${esc(d.image)}.svg" alt="">`).join('')}${word ? '<span>Witty<b>Media</b>Server</span>' : ''}</span>`
}
const dl = (href, label, note = '') => `<a class="bk-file" href="${esc(href)}" download>${icon('download')}<span><span class="n">${esc(label)}</span>${note ? `<span class="d">${esc(note)}</span>` : ''}</span></a>`

export function gather({ out, log }) {
  // The brand kit: every file on this page, in one ZIP.
  if (!out) return
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wms-brand-'))
  const kit = path.join(tmp, 'wittymediaserver-brand-kit')
  const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to) }
  try {
    for (const f of fs.readdirSync(path.join(ROOT, 'images', 'brand'))) copy(path.join(ROOT, 'images', 'brand', f), path.join(kit, 'logo-and-marks', f))
    for (const f of fs.readdirSync(path.join(ROOT, 'images', 'decor'))) copy(path.join(ROOT, 'images', 'decor', f), path.join(kit, 'holidays', 'decorations', f))
    const versions = path.join(out, 'images', 'decor')
    if (fs.existsSync(versions)) for (const f of fs.readdirSync(versions).filter((f) => f.startsWith('logo-'))) copy(path.join(versions, f), path.join(kit, 'holidays', 'logo-colours', f))
    fs.writeFileSync(path.join(kit, 'colours.txt'), ['WittyMediaServer colours: name, hex, RGB, CMYK (uncalibrated), use', '',
      ...COLOURS.map(([n, h, use]) => `${n}\t${h}\trgb(${rgbOf(h).join(', ')})\tcmyk(${cmykOf(h).join('%, ')}%)\t${use}`), '',
      'Typeface: Inter (SIL Open Font License), https://rsms.me/inter/', 'Guidelines: https://wittymediaserver.com/docs/branding/', ''].join('\n'))
    const zip = path.join(out, KIT)
    fs.mkdirSync(path.dirname(zip), { recursive: true })
    fs.rmSync(zip, { force: true })
    if (process.platform === 'win32') execFileSync(path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', tmp, 'wittymediaserver-brand-kit'], { stdio: 'ignore' })
    else execFileSync('zip', ['-q', '-r', zip, 'wittymediaserver-brand-kit'], { cwd: tmp, stdio: 'ignore' })
  } catch (e) { log?.(`  ! couldn’t make the brand kit: ${e.message}`) } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
}

export function pages() {
  const q = quips(ROOT)
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'quips.json'), 'utf8'))
  const rules = Object.fromEntries(raw.seasons.list.map((s) => [s.id, s]))
  const logos = Object.entries(raw.logos || {}).filter(([id]) => !id.startsWith('_'))
  const holidays = q.seasons.filter((s) => s.decor.length || s.logo)
  const allDecor = [...new Map(holidays.flatMap((s) => s.decor.map((d) => [d.image, { ...d, used: holidays.filter((h) => h.decor.some((x) => x.image === d.image)).map((h) => h.title) }]))).values()]

  const swatch = ([name, hex, use]) => `<li class="bk-swatch">
  <svg class="chip${light(hex) ? ' light' : ''}" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><rect width="1" height="1" fill="${hex}"/></svg>
  <span class="name">${esc(name)}</span>
  <dl><dt>Hex</dt><dd><code>${hex}</code></dd><dt>RGB</dt><dd><code>${rgbOf(hex).join(', ')}</code></dd><dt>CMYK</dt><dd><code>${cmykOf(hex).join(', ')}</code></dd></dl>
  <span class="use">${esc(use)}</span>
</li>`

  const body = `
${pageHead({
    eyebrow: 'Docs',
    title: 'Logo and branding guidelines',
    lead: 'The WittyMediaServer logo, wordmark, colours and typeface, how to use them, and every holiday look the site wears. Download any file on its own, or everything at once.',
    buttons: `<div class="btn-row">${btn(KIT, 'Download the brand kit (ZIP)', { kind: 'primary', iconName: 'download' })}${btn('#colours', 'Colour codes')}${btn('#holidays', 'Holiday looks')}</div>`,
  })}
<nav class="bk-toc wrap" aria-label="On this page"><a href="#logo">Logo</a><a href="#wordmark">Wordmark</a><a href="#colours">Colours</a><a href="#type">Typeface</a><a href="#products">Product marks</a><a href="#holidays">Holiday looks</a><a href="#downloads">Downloads</a></nav>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'The logo', id: 'logo', intro: 'A violet ring around a W on a dark slate tile, with an amber dot. The tile is part of the logo, so it reads the same on dark and light backgrounds.' })}
  <div class="bk-stage-row">
    <figure class="bk-stage dark"><img src="/images/brand/icon.svg" alt="The WittyMediaServer logo on a dark background" width="160" height="160"><figcaption>On dark</figcaption></figure>
    <figure class="bk-stage light"><img src="/images/brand/icon.svg" alt="The WittyMediaServer logo on a light background" width="160" height="160"><figcaption>On light</figcaption></figure>
    <figure class="bk-stage dark sizes"><img src="/images/brand/icon.svg" alt="" width="64" height="64"><img src="/images/brand/icon.svg" alt="" width="34" height="34"><img src="/images/brand/icon.svg" alt="" width="24" height="24"><img src="/images/brand/icon.svg" alt="" width="16" height="16"><figcaption>64, 34, 24 and 16 pixels</figcaption></figure>
  </div>
  <div class="bk-rules">
    <div><h3>${icon('check')} Do</h3><ul>
      <li>Leave clear space around it of at least a quarter of its width.</li>
      <li>Keep it at 24 pixels or larger on screens. 16 pixels is for browser tabs only, with <code>favicon.ico</code>.</li>
      <li>Use the SVG wherever you can, and the PNGs where an SVG won’t do.</li>
      <li>Use the holiday versions below only while their holiday is on.</li>
    </ul></div>
    <div><h3>${icon('close')} Don’t</h3>
      <div class="bk-donts">
        <figure><img class="stretch" src="/images/brand/icon.svg" alt="The logo stretched" width="72" height="72"><figcaption>Stretch or squash it</figcaption></figure>
        <figure><img class="recolour" src="/images/brand/icon.svg" alt="The logo in other colours" width="72" height="72"><figcaption>Recolour it outside the holiday versions</figcaption></figure>
        <figure><img class="rotate" src="/images/brand/icon.svg" alt="The logo rotated" width="72" height="72"><figcaption>Rotate it</figcaption></figure>
        <figure><img class="effects" src="/images/brand/icon.svg" alt="The logo with a glow added" width="72" height="72"><figcaption>Add glows, outlines or shadows</figcaption></figure>
      </div>
    </div>
  </div>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'The wordmark', id: 'wordmark', intro: 'One word, no spaces: <strong>WittyMediaServer</strong>. “Media” takes the accent: Violet Text on dark, Deep Violet on light. Set in Inter Bold with slightly tight letter spacing (−0.02 em), beside the logo, centred on it.' })}
  <div class="bk-stage-row">
    <figure class="bk-stage dark wide">${dressed({ size: 'xl' })}<figcaption>On dark</figcaption></figure>
    <figure class="bk-stage light wide">${dressed({ size: 'xl' })}<figcaption>On light</figcaption></figure>
  </div>
  <p class="bk-note">Write it as one word in text too. Not “Witty Media Server” or “WMS”. The top bar sometimes types in joke names such as “Dave’sMediaServer”: that’s the site having fun, not another name.</p>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'Colours', id: 'colours', intro: 'Hex and RGB are exact. CMYK is worked out by the plain formula and isn’t calibrated: for print, ask your printer to match the hex values to their own profile.' })}
  <ul class="bk-swatches">
    ${COLOURS.map(swatch).join('\n    ')}
  </ul>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'Typeface', id: 'type', intro: `Everything is set in ${ext('https://rsms.me/inter/', 'Inter')}, under the SIL Open Font License. Headings are Bold or heavier with tight spacing; text is Regular.` })}
  <div class="bk-type">
    <p class="a">Your media. Right at home.</p>
    <p class="b">A self-hosted media server that plays DVDs and Blu-rays with their real menus, in any browser.</p>
    <p class="c">Aa Bb Cc 0123456789 · Inter Bold 800 · Regular 400</p>
  </div>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'Product marks', id: 'products', intro: 'Each app has its own mark, and its name follows the same pattern as the wordmark.' })}
  <ul class="bk-grid">
    ${PRODUCTS.map(([f, a, b, c]) => `<li class="bk-card"><img src="/images/brand/${f}.svg" alt="" width="88" height="88"><span class="bk-word">${esc(a)}<b>${esc(b)}</b>${esc(c)}</span>${dl(`/images/brand/${f}.svg`, `${f}.svg`)}</li>`).join('\n    ')}
  </ul>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'Holiday looks', id: 'holidays', intro: `On holidays the logo dresses up, by itself: its own colours, and hats, headbands, charms or badges. When several holidays are on at once, their looks take turns with a slow fade. Everything comes from ${ext('https://github.com/wittywilla/WittyMediaServer.com/blob/main/content/quips.json', '<code>content/quips.json</code>')}. Days that call for remembrance have no look.` })}
  <div class="bk-holidays">
    ${holidays.map((s) => {
    const r = rules[s.id]
    return `<article class="bk-holiday" id="holiday-${esc(s.id)}">
      <div class="big">${dressed({ logo: s.logo, decor: s.decor, size: 'xl', word: false })}</div>
      <div class="info">
        <h3>${esc(s.title)}</h3>
        <p class="when">${esc(cap(dateWords(r.date, s.title)))}. ${esc(span(r))}</p>
        <div class="bar">${dressed({ logo: s.logo, decor: s.decor })}</div>
        <ul class="parts">
          ${s.decor.map((d) => `<li>${dl(`/images/decor/${d.image}.svg`, `${d.image}.svg`, PLACES[d.place].split(':')[0])}</li>`).join('')}
          ${s.logo ? `<li>${dl(`/images/decor/logo-${s.logo}.svg`, `logo-${s.logo}.svg`, 'Logo colours')}</li>` : ''}
        </ul>
      </div>
    </article>`
  }).join('\n    ')}
  </div>

  <h3 class="bk-sub" id="decorations">Every decoration, alone</h3>
  <p class="bk-note">Drawn as SVGs on a 48 × 40 or 40 × 40 grid. Each one sits in one of four places on the logo: ${Object.values(PLACES).map(esc).join('; ')}.</p>
  <ul class="bk-grid small">
    ${allDecor.map((d) => `<li class="bk-card"><img class="decor" src="/images/decor/${esc(d.image)}.svg" alt="" width="96" height="80"><span class="n">${esc(d.image)}</span><span class="d">${esc(d.place)} · ${esc(d.used.join(', '))}</span>${dl(`/images/decor/${d.image}.svg`, 'SVG')}</li>`).join('\n    ')}
  </ul>

  <h3 class="bk-sub" id="logo-colours">Every logo colour version</h3>
  <p class="bk-note">Made from the logo at build time by swapping its colours, so they always match the current logo.</p>
  <ul class="bk-grid small">
    <li class="bk-card"><img src="/images/brand/icon.svg" alt="" width="80" height="80"><span class="n">normal</span>${dl('/images/brand/icon.svg', 'SVG')}</li>
    ${logos.map(([id, swap]) => `<li class="bk-card"><img src="/images/decor/logo-${esc(id)}.svg" alt="" width="80" height="80"><span class="n">${esc(id)}</span><span class="d">${Object.values(swap).map((h) => `<code>${esc(h)}</code>`).join(' ')}</span>${dl(`/images/decor/logo-${id}.svg`, 'SVG')}</li>`).join('\n    ')}
  </ul>
</div></section>

<section class="section"><div class="wrap">
  ${sectionHead({ title: 'Downloads', id: 'downloads', intro: 'Every file, one at a time. The brand kit has all of them, the holiday decorations and colour versions, and the colour codes in a text file.' })}
  <p>${btn(KIT, 'Download the brand kit (ZIP)', { kind: 'primary', iconName: 'download' })}</p>
  ${FILES.map(([title, files]) => `<h3 class="bk-sub">${esc(title)}</h3>
  <div class="bk-files">${files.map(([n, href, note]) => dl(href, n, note)).join('')}</div>`).join('\n  ')}
  <p class="bk-note">The logo, marks and artwork are the project’s own work under the GNU Affero General Public License v3.0 (or later). Use them to point to or write about WittyMediaServer; don’t use them in a way that suggests we made or endorse something we didn’t.</p>
</div></section>`

  return [{ path: '/docs/branding/', html: page({ path: '/docs/branding/', title: 'Logo and branding guidelines', description: 'The WittyMediaServer logo, wordmark, colours (hex, RGB and CMYK), typeface, product marks and holiday looks, with every file to download.', body, active: '/docs/' }) }]
}
