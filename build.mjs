#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// WittyMediaServer.com - The website of WittyMediaServer and every project under it.
// Copyright (C) 2026 WittyWilla and contributors
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published
// by the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.

// Builds wittymediaserver.com into site/, ready to upload.
//
//   node build.mjs             fetch the latest from GitHub and build
//   node build.mjs --offline   build from what was fetched last time
//   node build.mjs --preview   build, then show it at http://localhost:4173
//   node build.mjs --serve     show the last build without building
//   node build.mjs --out D:/somewhere/site-test   build into another folder
//
// See UPDATING.md for the whole routine.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { GitHub } from './lib/github.mjs'
import { gather } from './lib/data.mjs'
import { ctx, THEME_SCRIPT } from './lib/layout.mjs'
import * as P from './lib/pages.mjs'
import { CHANNELS } from './lib/channels.mjs'
import { esc, hash, write, isoDate } from './lib/util.mjs'
import { releaseSummary } from './lib/layout.mjs'
import { check } from './check.mjs'
import { quips, checkQuips, logoVersions } from './lib/quips.mjs'
import { licenceProblems } from './lib/licences.mjs'

const root = path.dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)
const args = new Set(argv)
// --out <folder> builds somewhere else, such as a scratch folder; its name must start with "site".
const outArg = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : null
const OUT = outArg ? path.resolve(outArg) : path.join(root, 'site')
const PORT = Number(process.env.PORT) || 4173
const log = (...a) => console.log(...a)

async function build() {
  const t0 = Date.now()
  const gh = new GitHub({ cacheDir: path.join(root, 'cache'), offline: args.has('--offline'), log })
  log(args.has('--offline') ? 'Building from saved copies (offline).' : `Fetching from GitHub${gh.token ? ' (signed in)' : ''}…`)
  const d = await gather({ root, gh, log })
  ctx.d = d
  ctx.built = new Date().toISOString()

  // A fresh site/ each time, so nothing old is left to upload.
  if (!/^site/.test(path.basename(OUT)) || OUT === root) throw new Error(`refusing to clear ${OUT}: an output folder's name starts with "site"`)
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })

  // ---- pictures ----
  // The family's icons, social picture and backgrounds, drawn by WittyMediaServer's genicon
  // into images/brand (scripts/sync-brand.sh), so the site shows the same marks as the apps.
  const brandDir = path.join(root, 'images', 'brand')
  for (const f of fs.readdirSync(brandDir)) write(path.join(OUT, 'images', 'brand', f), fs.readFileSync(path.join(brandDir, f)))
  for (const [from, to] of [['icon.svg', 'images/icon.svg'], ['icon-192.png', 'images/icon-192.png'], ['icon-512.png', 'images/icon-512.png'], ['favicon.ico', 'favicon.ico'], ['apple-touch-icon.png', 'apple-touch-icon.png'], ['icon-192.png', 'favicon.png']]) {
    fs.copyFileSync(path.join(brandDir, from), path.join(OUT, to))
  }
  // Pictures are kept for a week (.htaccess), so the logo's address carries its contents: a new logo is a
  // new address, and no browser keeps showing the old one.
  const v = (f) => '?v=' + hash(fs.readFileSync(path.join(brandDir, f)))
  ctx.assets.logo = '/images/icon.svg' + v('icon.svg')
  ctx.assets.brandLogo = '/images/brand/icon.svg' + v('icon.svg')
  ctx.assets.touchIcon = '/apple-touch-icon.png' + v('apple-touch-icon.png')

  // Inter, the site's font, served from the site itself (the security policy allows fonts from 'self' only).
  for (const f of fs.readdirSync(path.join(root, 'fonts'))) write(path.join(OUT, 'fonts', f), fs.readFileSync(path.join(root, 'fonts', f)))

  // Pictures a news article reports on, in images/news/<article>/, shown as they were found:
  // evidence, not part of the site's own look, so content/licences.json doesn't cover them.
  const newsPictures = path.join(root, 'images', 'news')
  if (fs.existsSync(newsPictures)) for (const dir of fs.readdirSync(newsPictures)) {
    for (const f of fs.readdirSync(path.join(newsPictures, dir))) write(path.join(OUT, 'images', 'news', dir, f), fs.readFileSync(path.join(newsPictures, dir, f)))
  }

  // WittyTube's pictures, each with its own record as wittytube/shots/<id>.
  const tubeDir = path.join(root, 'images', 'wittytube')
  if (fs.existsSync(tubeDir)) {
    const ids = fs.readdirSync(tubeDir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
    const tube = licenceProblems(root, ids.map((id) => ({ id })), {}, 'wittytube/')
    for (const p of tube.problems) log(`  ! ${p.message}`)
    for (const id of ids) if (!tube.blocked.has(`wittytube/shots/${id}`)) write(path.join(OUT, 'images', 'wittytube', `${id}.webp`), fs.readFileSync(path.join(tubeDir, `${id}.webp`)))
  }

  // Only openly licensed and public-domain media is ever shown: see content/licences.json.
  const licence = licenceProblems(root, d.shots, d.looks)
  for (const s of d.shots) {
    if (licence.blocked.has(`shots/${s.id}`)) continue
    if (!fs.existsSync(s.file)) { log(`  ! no picture images/shots/${s.id}.webp`); continue }
    const buf = fs.readFileSync(s.file)
    write(path.join(OUT, 'images', 'shots', `${s.id}.webp`), buf)
    Object.assign(s, webpSize(buf), { local: true })
  }
  const nextLicence = licenceProblems(root, d.shots.filter((s) => s.next), d.looksNext, 'next/')
  licence.problems.push(...nextLicence.problems)
  for (const s of d.shots) {
    if (!s.next || nextLicence.blocked.has(`next/shots/${s.id}`)) continue
    const buf = fs.readFileSync(s.next.file)
    write(path.join(OUT, 'images', 'next', 'shots', `${s.id}.webp`), buf)
    Object.assign(s.next, webpSize(buf), { local: true })
    // The same scene in each of the other themes, shown when the site wears that theme.
    s.next.themed = d.themes.map((t) => t.id).filter((t) => {
      const file = path.join(root, 'images', 'themed', t, `${s.id}.webp`)
      if (t === 'default' || !fs.existsSync(file)) return false
      write(path.join(OUT, 'images', 'themed', t, `${s.id}.webp`), fs.readFileSync(file))
      return true
    })
  }
  // The Try it page's pictures: each layout's Home in every theme, on a computer and a phone.
  // They are kept for a week like every picture, so their addresses carry one hash of them all: a retake is new addresses.
  let lookCount = 0
  const lookHash = crypto.createHash('sha256')
  for (const [dir, all, blocked] of [['looks', d.looks, licence.blocked], [path.join('next', 'looks'), d.looksNext, nextLicence.blocked]]) {
    for (const [form, byExp] of Object.entries(all)) {
      for (const [exp, themes] of Object.entries(byExp)) {
        if (blocked.has(`${dir.startsWith('next') ? 'next/' : ''}looks/${form}/${exp}`)) { byExp[exp] = []; continue }
        for (const t of themes) {
          const rel = path.join('images', dir, form, exp, `${t}.webp`)
          const buf = fs.readFileSync(path.join(root, rel))
          write(path.join(OUT, rel), buf)
          lookHash.update(rel).update(buf)
          lookCount++
        }
      }
    }
  }
  ctx.assets.looksV = '?v=' + lookHash.digest('hex').slice(0, 10)

  // Module icons, checked against the catalog's checksums.
  // A newer icon from the module's own repository (images/modules/<id>.svg) wins over the catalog's.
  for (const m of d.modules) {
    const own = path.join(root, 'images', 'modules', `${m.id}.svg`)
    if (fs.existsSync(own)) {
      write(path.join(OUT, 'images', 'modules', `${m.id}.svg`), fs.readFileSync(own))
      m.icon64 = `/images/modules/${m.id}.svg`
      continue
    }
    if (!m.iconUrl) continue
    const buf = await gh.get(m.iconUrl)
    if (!buf) continue
    if (m.iconSha && crypto.createHash('sha256').update(buf).digest('hex') !== m.iconSha) { log(`  ! ${m.id}'s icon doesn't match the catalog, left out`); continue }
    const ext = path.extname(new URL(m.iconUrl).pathname) || '.png'
    write(path.join(OUT, 'images', 'modules', `${m.id}${ext}`), buf)
    m.icon64 = `/images/modules/${m.id}${ext}`
  }

  // ---- styles and script, named by their contents so browsers can keep them ----
  // site.css first, then each section's own stylesheet.
  const styles = ['site.css', ...fs.readdirSync(path.join(root, 'style')).filter((f) => f.endsWith('.css') && f !== 'site.css').sort()]
  const css = themesCSS(d.themes) + '\n' + styles.map((f) => fs.readFileSync(path.join(root, 'style', f), 'utf8')).join('\n')
  const cssMin = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n+/g, '\n').replace(/^\s+/gm, '')
  // site.js first, then any other script in scripts/, each kept in its own scope.
  const scripts = ['site.js', ...fs.readdirSync(path.join(root, 'scripts')).filter((f) => f.endsWith('.js') && f !== 'site.js').sort()]
  // content/quips.json goes first, with each holiday's dates worked out (lib/quips.mjs).
  const js = [`window.WMS_QUIPS = ${JSON.stringify(quips(root))}`, ...scripts.map((f) => fs.readFileSync(path.join(root, 'scripts', f), 'utf8'))].join('\n;\n')
  // What the logo wears on holidays, and its holiday colours (content/quips.json says which, and when).
  for (const f of fs.readdirSync(path.join(root, 'images', 'decor'))) write(path.join(OUT, 'images', 'decor', f), fs.readFileSync(path.join(root, 'images', 'decor', f)))
  for (const [id, svg] of Object.entries(logoVersions(root))) write(path.join(OUT, 'images', 'decor', `logo-${id}.svg`), svg)
  ctx.assets.css = `/assets/site.${hash(cssMin)}.css`
  ctx.assets.js = `/assets/site.${hash(js)}.js`
  write(path.join(OUT, ctx.assets.css), cssMin)
  write(path.join(OUT, ctx.assets.js), js)
  ctx.inlineHash = 'sha256-' + crypto.createHash('sha256').update(THEME_SCRIPT).digest('base64')

  // ---- sections: lib/sections/*.mjs add pages of their own ----
  // Each may export gather({ d, gh, root, out, log, save }) to fetch what it needs,
  // and pages(d) returning [{ path, html }] made with lib/layout.mjs's page().
  const sectionsDir = path.join(root, 'lib', 'sections')
  const sections = []
  for (const f of fs.existsSync(sectionsDir) ? fs.readdirSync(sectionsDir).filter((f) => f.endsWith('.mjs')).sort() : []) {
    const mod = await import(pathToFileURL(path.join(sectionsDir, f)).href)
    sections.push(mod)
    if (mod.gather) await mod.gather({ d, gh, root, out: OUT, log, save: (rel, data) => write(path.join(OUT, rel), data) })
  }

  // ---- pages ----
  const pages = [
    P.home(), P.server(), P.client(), P.player(), P.reader(), P.projects(),
    P.modulesPage(), ...d.modules.map(P.modulePage),
    P.newsPage(), P.newsArticlesPage(), ...d.news.map(P.articlePage), P.releasesMoved(), ...d.releases.map(P.releaseMoved),
    P.downloadHub(), P.download(), ...CHANNELS.map((c) => P.download(c.id)), ...['reader', 'player', 'renamer', 'relay'].flatMap((k) => [P.appDownload(k), ...CHANNELS.map((c) => P.appDownload(k, c.id))]), P.gallery(), P.tryPage(), P.karaokePage(), P.notFound(),
    ...sections.flatMap((mod) => mod.pages ? mod.pages(d) : []),
  ]
  for (const p of pages) write(path.join(OUT, p.file || path.join(p.path, 'index.html')), p.html)

  // ---- feed, sitemap and the files hosts look for ----
  write(path.join(OUT, 'news', 'feed.xml'), feed(d))
  const listed = pages.filter((p) => !p.file && !p.noindex)
  write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `  <url><loc>${esc(d.site.url + p.path)}</loc></url>`).join('\n')}\n</urlset>\n`)
  write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${d.site.url}/sitemap.xml\n`)
  write(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: d.site.name, short_name: 'WittyMediaServer', start_url: '/', display: 'browser', background_color: '#0f1115', theme_color: '#0f1115', icons: [{ src: '/images/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/images/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/images/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1))
  write(path.join(OUT, '.htaccess'), HTACCESS)

  gh.save()

  // ---- checks ----
  const problems = [...licence.problems, ...checkQuips(root), ...check({ root, out: OUT, d })]
  for (const p of problems) log(`  ${p.level === 'error' ? '✗' : '!'} ${p.message}`)

  // ---- the ZIP to upload ----
  const zip = outArg ? OUT + '.zip' : path.join(root, 'site.zip')
  fs.rmSync(zip, { force: true })
  if (!args.has('--no-zip')) {
    // Windows' own tar makes ZIPs; elsewhere, zip does.
    const win = process.platform === 'win32'
    try {
      if (win) execFileSync(path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', OUT, '.'], { stdio: 'ignore' })
      else execFileSync('zip', ['-q', '-r', zip, '.'], { cwd: OUT, stdio: 'ignore' })
    } catch { log('  ! couldn’t make site.zip; upload the site folder instead') }
  }

  const size = dirSize(OUT)
  log(`Built ${pages.length} pages, ${d.releases.length} releases, ${d.modules.length} modules, ${d.shots.filter((s) => s.local).length} pictures and ${lookCount} looks.`)
  log(`${(size / 1e6).toFixed(1)} MB in ${outArg ? OUT : 'site/'}${fs.existsSync(zip) ? ', and site.zip to upload' : ''}. GitHub: ${gh.fetched} fetched, ${gh.fromCache} unchanged. ${((Date.now() - t0) / 1000).toFixed(1)} s.`)
  const errors = problems.filter((p) => p.level === 'error').length
  if (errors) { log(`${errors} problem${errors === 1 ? '' : 's'} to fix before uploading.`); process.exitCode = 1 }
}

// ---------- helpers ----------

const VARS = {
  bg: '--bg', bg2: '--bg-2', bg3: '--bg-3', bg4: '--bg-4', fg: '--fg', fg2: '--fg-2', fg3: '--fg-3',
  accent: '--accent', accentHover: '--accent-2', accentFg: '--accent-fg', accentText: '--accent-text', brandAccent: '--brand-accent',
  danger: '--danger', ok: '--ok', warn: '--warn', border: '--border', borderStrong: '--border-strong', controlLine: '--control-line',
  hover: '--hover', pressed: '--pressed', accentSoft: '--accent-soft', accentLine: '--accent-line', okSoft: '--ok-soft', warnSoft: '--warn-soft',
  dangerSoft: '--danger-soft', focus: '--focus', onImage: '--on-image', scrim: '--scrim', overlay: '--overlay',
}
const rgb = (hex) => { const h = String(hex).replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ') }

/** The server's themes as CSS: the house theme for :root, each one for [data-theme], and the
 *  colours each theme's preview chips use, wherever they are, as [data-pv]. */
function themesCSS(themes) {
  const out = ['/* Generated from WittyMediaServer’s themes/<id>/theme.json, by way of content/look.json. */']
  for (const t of themes) {
    const light = t.scheme === 'light'
    const lines = Object.entries(VARS).filter(([k]) => t.colors[k]).map(([k, v]) => `  ${v}: ${t.colors[k]};`)
    lines.push(`  --bg-rgb: ${rgb(t.colors.bg)};`, `  --accent-rgb: ${rgb(t.colors.accent)};`, `  --radius: ${t.radius ?? 10}px;`, `  color-scheme: ${t.scheme || 'dark'};`)
    lines.push(`  --backdrop: ${t.backdrop || 'none'};`)
    lines.push(light
      ? '  --shadow: 0 12px 32px rgb(20 25 40 / .14);\n  --card-shadow: 0 10px 24px rgb(20 25 40 / .12);\n  --glow: rgb(var(--accent-rgb) / .16);'
      : '  --shadow: 0 10px 30px rgb(0 0 0 / .45);\n  --card-shadow: 0 10px 24px rgb(0 0 0 / .5);\n  --glow: rgb(var(--accent-rgb) / .22);')
    const sel = t.id === 'default' ? `:root, :root[data-theme="default"]` : `:root[data-theme="${t.id}"]`
    out.push(`${sel} {\n${lines.join('\n')}\n}`)
    const c = t.colors
    out.push(`[data-pv="${t.id}"] { --pv-bg: ${c.bg}; --pv-fg: ${c.fg}; --pv-fg2: ${c.fg2}; --pv-accent: ${c.accent};${t.backdrop ? ` --pv-backdrop: ${t.backdrop};` : ''} }`)
  }
  return out.join('\n')
}

/** Width and height from a WebP file's header. */
function webpSize(b) {
  try {
    const type = b.toString('ascii', 12, 16)
    if (type === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }
    if (type === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
    if (type === 'VP8L') {
      const b0 = b[21], b1 = b[22], b2 = b[23], b3 = b[24]
      return { width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) }
    }
  } catch {}
  return {}
}

function feed(d) {
  const items = [
    ...d.news.map((n) => ({ id: `${d.site.url}/news/${n.slug}/`, title: n.title, date: n.date, summary: n.summary })),
    ...d.releases.map((r) => ({ id: d.site.url + r.old, link: d.site.url + r.path, title: `${r.productName} ${r.version}`, date: r.date, summary: releaseSummary(r) })),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 40)
  const when = (x) => new Date(x).toISOString()
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>WittyMediaServer news</title>
  <subtitle>Articles and releases from the WittyMediaServer project.</subtitle>
  <link href="${d.site.url}/news/feed.xml" rel="self"/>
  <link href="${d.site.url}/news/"/>
  <id>${d.site.url}/news/</id>
  <updated>${when(items[0]?.date || Date.now())}</updated>
  <author><name>${esc(d.site.ownerName)}</name></author>
${items.map((i) => `  <entry>
    <title>${esc(i.title)}</title>
    <link href="${esc(i.link || i.id)}"/>
    <id>${esc(i.id)}</id>
    <updated>${when(i.date)}</updated>
    <summary>${esc(i.summary)}</summary>
  </entry>`).join('\n')}
</feed>
`
}

function dirSize(dir) {
  let n = 0
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) n += e.isDirectory() ? dirSize(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size
  return n
}

const HTACCESS = `# wittymediaserver.com, for Hostinger (Apache or LiteSpeed). Made by build.mjs.
ErrorDocument 404 /404.html
Options -Indexes
# Never serve a .git folder, should a deployment leave one behind.
RedirectMatch 404 /\\.git
DirectoryIndex index.html

<IfModule mod_mime.c>
  AddType application/manifest+json .webmanifest
  AddType image/webp .webp
  AddType image/svg+xml .svg
</IfModule>
<Files "feed.xml">
  ForceType application/atom+xml
</Files>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "DENY"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  Header always set Cross-Origin-Opener-Policy "same-origin"
  # Styles and scripts are named by their contents, so they can be kept for a year.
  <FilesMatch "\\.(css|js)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(webp|png|svg)$">
    Header set Cache-Control "public, max-age=604800"
  </FilesMatch>
  <FilesMatch "\\.(html|xml|webmanifest)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain application/javascript text/javascript application/json application/manifest+json application/atom+xml application/xml image/svg+xml
</IfModule>
`

function serve() {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.xml': 'application/xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' }
  http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let file = path.join(OUT, p)
    if (!file.startsWith(OUT)) { res.writeHead(403).end(); return }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }).end(); return }
      file = path.join(file, 'index.html')
    }
    if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': types['.html'] }); fs.createReadStream(path.join(OUT, '404.html')).pipe(res); return }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
    fs.createReadStream(file).pipe(res)
  }).listen(PORT, '127.0.0.1', () => log(`Showing site/ at http://localhost:${PORT}  (Ctrl+C to stop)`))
}

// Last, so everything above is defined before it runs.
if (args.has('--serve')) serve()
else { await build(); if (args.has('--preview')) serve() }
