// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The docs: every app at /docs/, a page for each, and their guides. The server's guides are built from
// docs/*.md in its repository on every build, and the other apps' from the files content/docs-apps.json names.
// Links between guides stay on the site, other files go to GitHub, and a picture
// is copied in only when content/licences.json allows it.
import fs from 'node:fs'
import path from 'node:path'
import { page, btn, shotImg, shotOf, icon, ext, credit as shotCredit } from '../layout.mjs'
import { render, inline, plain } from '../markdown.mjs'
import { licenceProblems } from '../licences.mjs'
import { esc, longDate, shortDate, isoDate } from '../util.mjs'
import { releaseName, PAIRS } from './docs-version.mjs'
import { CHANNELS, channelName, channelOf } from '../channels.mjs'
import { testingGuides, testingGroups } from './docs-next.mjs'
import { minutes } from '../article-blocks.mjs'
import { loadApps, appIcon, breakable, homeOf, parts, side, sideMenu, crumbs, tocSmall, tocSide, pager, polish, versionPicker, versionNote } from '../docs-apps.mjs'

// The order of the hub, the sidebar and previous and next. Each group: [id, title, icon, intro, files].
const GROUPS = [
  ['start', 'Start here', 'sparkle', 'What it needs, installing it, your first film, and everyone in your home signed in.',
    ['GETTING_STARTED', 'HARDWARE', 'INSTALL', 'FIRST-TIME-SETUP', 'APPS', 'ACCOUNTS', 'PROFILES', 'TROUBLESHOOTING']],
  ['docker', 'Docker and NAS', 'container', 'The server in Docker, on a Linux machine or on each maker’s NAS.',
    ['DOCKER', 'DOCKER-LINUX', 'DOCKER-SYNOLOGY', 'DOCKER-QNAP', 'DOCKER-UNRAID', 'DOCKER-TRUENAS', 'DOCKER-ASUSTOR', 'DOCKER-UGREEN']],
  ['watch', 'Watching and listening', 'film', 'The player, watch parties, and everything you can watch, hear and read on your server.',
    ['PLAYING', 'SYNCPLAY', 'MUSIC', 'LYRICS-KARAOKE', 'BOOKS', 'PHOTOS', 'CREATOR-VIDEOS', 'SHORTS', 'COLLECTIONS']],
  ['libraries', 'Libraries', 'layers', 'Adding your folders, naming your files, and putting wrong details right.',
    ['LIBRARIES', 'MEDIA-TYPES', 'SUPPORTED-FORMATS', 'METADATA', 'FIXING-METADATA', 'METADATA-FOLDER']],
  ['discs', 'Discs', 'disc', 'DVDs and Blu-rays with their real menus, and checking a disc that won’t play.',
    ['DVD', 'BLURAY', 'DIAGNOSER']],
  ['games', 'Games', 'game', 'Your own games, streamed from the server, and the PCs you play on.',
    ['GAMES', 'GAME-RIGS']],
  ['tv', 'TV', 'tv', 'TV shows, your own channels, live TV and the guide.',
    ['TV', 'CHANNELS']],
  ['settings', 'Settings', 'palette', 'Where every setting lives, the modules you add, and how it looks.',
    ['SETTINGS', 'MODULE-STORE', 'THEMES']],
  ['server', 'Running a server', 'server', 'Reaching it from away, keeping it healthy, converting video and the command line.',
    ['REMOTE', 'BACKUP', 'REPAIR', 'TRANSCODING', 'LIBRARY-TRANSCODING', 'TDARR', 'TASKS', 'STATS', 'LOGGING', 'CONFIG', 'REFERENCE', 'UNINSTALL']],
  ['dev', 'For developers', 'terminal', 'How the server, the apps and modules work inside, how it’s measured, and building it on a Mac.',
    ['PAGES', 'SDUI', 'SDUI-MODULES', 'MODULES-API5', 'REMOTE-PROTOCOL', 'P2P', 'GAMING-STREAM', 'PERFORMANCE', 'FFMPEG-BENCHMARK', 'MACOS', 'BRAND']],
]

// For the people working on the project, not for people running a server. Links to them go to GitHub.
const LEAVE_OUT = new Set([
  'REPOSITORIES', 'PUBLISHING', 'MODULES-CUTOVER', 'SECURITY-REVIEW', 'SECURITY-ROUTES', 'LEGAL-NOTICES-CHECKLIST', 'DESIGN',
  'ROADMAP', 'WITTYRETROARCH', 'CLIENT-API', 'GAMING-API', 'GAMING', 'MODULES', 'DVD-QUIRKS', 'BLURAY-QUIRKS',
])

const slugOf = (file) => file.toLowerCase().replace(/_/g, '-')
const FENCE = /^\s*(```|~~~)/

export async function gather({ d, gh, root, log, save }) {
  const { groups: appGroups, apps, head } = loadApps({ root, d, save })
  const claimed = new Map(apps.flatMap((a) => a.guides.map((f) => [f, a])))
  const repo = d.site.repos.server
  const branch = d.repos[repo]?.branch || 'master'
  const blob = (p) => `https://github.com/${repo}/blob/${branch}/${p}`

  // Guides that are new in the repository and in no group yet still get a page.
  const listing = await gh.json(`https://api.github.com/repos/${repo}/contents/docs?ref=${branch}`)
  const grouped = new Set(GROUPS.flatMap((g) => g[4]))
  const extra = Array.isArray(listing)
    ? listing.filter((f) => f.type === 'file' && f.name.endsWith('.md')).map((f) => f.name.slice(0, -3)).filter((f) => !grouped.has(f) && !claimed.has(f) && !LEAVE_OUT.has(f)).sort()
    : []
  if (extra.length) log(`  ! docs: ${extra.join(', ')} ${extra.length === 1 ? 'isn’t' : 'aren’t'} in a group in lib/sections/docs.mjs yet, so ${extra.length === 1 ? 'it’s' : 'they’re'} under “More guides”`)
  const groups = GROUPS.map(([id, title, iconName, intro, files]) => ({ id, title, icon: iconName, intro, files }))
  if (extra.length) groups.push({ id: 'more', title: 'More guides', icon: 'list', intro: 'Other guides from the server’s repository.', files: extra })

  // The app's own short titles and one-line descriptions, where it has them.
  const helpTs = await gh.text(gh.raw(repo, branch, 'web/src/help/guides.ts')) || ''
  const help = {}
  for (const m of helpTs.matchAll(/\{\s*file:\s*'([^']+)',\s*title:\s*'([^']+)',\s*about:\s*'([^']+)'/g)) help[m[1]] = { title: m[2], about: m[3] }

  // Picture credits, as the screenshots use them.
  const creditsMd = await gh.text(gh.raw(repo, branch, 'docs/images/CREDITS.md')) || ''
  const credits = {}
  for (const m of creditsMd.matchAll(/^\|\s*`([^`]+)`\s*\|\s*(.+?)\s*\|\s*$/gm)) credits[m[1]] = m[2]

  // Dates come from the commits API: one small request a guide, asked only "has this changed?" next time.
  const dates = !!(gh.token || gh.offline)
  if (!dates) log('  ! docs: not signed in to GitHub, so the guides show no “last changed” dates')

  // content/docs-overrides.json: wording the site says differently from the guide on GitHub,
  // as { "REMOTE": [{ "find": "...", "replace": "..." }] }. A "find" that's gone is reported.
  const overrides = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'content', 'docs-overrides.json'), 'utf8')) } catch { return {} } })()
  const reword = (file, md) => {
    for (const o of overrides[file] || []) {
      if (md.includes(o.find)) md = md.split(o.find).join(o.replace)
      else log(`  ! docs: docs/${file}.md no longer says “${o.find.slice(0, 60)}…”: check content/docs-overrides.json`)
    }
    return md
  }

  for (const g of groups) g.files = g.files.filter((f) => !claimed.has(f))
  const files = [...groups.flatMap((g) => g.files), ...claimed.keys()]
  const fetched = await Promise.all(files.map(async (file) => {
    const raw = await gh.text(gh.raw(repo, branch, `docs/${file}.md`))
    const md = raw ? reword(file, raw) : raw
    const commits = dates && md ? await gh.json(`https://api.github.com/repos/${repo}/commits?sha=${branch}&path=docs/${file}.md&per_page=1`) : null
    return { file, md, changed: Array.isArray(commits) ? commits[0]?.commit?.committer?.date || null : null }
  }))
  const guides = []
  for (const f of fetched) {
    if (!f.md) { log(`  ! docs: couldn’t fetch docs/${f.file}.md, left out`); continue }
    const group = groups.find((g) => g.files.includes(f.file))
    guides.push({ ...f, slug: slugOf(f.file), path: `/docs/${slugOf(f.file)}/`, group, app: claimed.get(f.file) || apps[0] })
  }
  for (const g of groups) g.guides = guides.filter((x) => x.group === g)
  const byFile = new Map(guides.map((g) => [g.file, g]))

  // ---- links ----
  const ghDocs = new RegExp(`^https://github\\.com/${repo.replace('/', '\\/')}/blob/[^/]+/(docs/[^#?]+)(#.*)?$`, 'i')
  const link = (u) => {
    const full = ghDocs.exec(u)
    if (full) return byFile.has(full[1].slice(5, -3)) ? `/docs/${byFile.get(full[1].slice(5, -3)).slug}/${full[2] || ''}` : u
    if (/^([a-z]+:|\/|#)/i.test(u)) return u
    const [p, hash = ''] = u.split(/(?=#)/)
    const target = path.posix.normalize(`docs/${p}`)
    if (target.startsWith('../')) return u
    const guide = /^docs\/([^/]+)\.md$/i.exec(target) && byFile.get(/^docs\/([^/]+)\.md$/i.exec(target)[1])
    if (guide) return `/docs/${guide.slug}/${hash}`
    return blob(target) + hash
  }

  // ---- pictures: copied in only with a licence record that allows them ----
  const names = new Set()
  for (const g of guides) for (const m of g.md.matchAll(/!\[[^\]]*\]\(\s*(?:\.\/)?images\/([^)\s]+)/g)) names.add(m[1])
  const ids = [...names].map((n) => ({ id: n.replace(/\.[a-z0-9]+$/i, ''), name: n }))
  const hasRecord = fs.existsSync(path.join(root, 'content', 'licences.json'))
  const { blocked } = hasRecord ? licenceProblems(root, ids, []) : { blocked: new Set(ids.map((x) => x.id)) }
  const pictures = {}
  let copied = 0
  await Promise.all(ids.map(async ({ id, name }) => {
    const pic = { name, github: blob(`docs/images/${name}`), credit: credits[name] || null }
    pictures[name] = pic
    if (blocked.has(id)) return
    const shot = shotOf(id)
    if (shot && shot.repo === repo) { pic.shot = id; copied++; return }
    const buf = await gh.get(gh.raw(repo, branch, `docs/images/${name}`))
    if (!buf) return
    save(`docs/images/${name}`, buf)
    Object.assign(pic, { src: `/docs/images/${name}`, ...imageSize(buf) })
    copied++
  }))
  const leftOut = ids.length - copied
  if (leftOut) log(`  ! docs: ${leftOut} of ${ids.length} pictures in the guides ${hasRecord ? 'aren’t allowed by' : 'can’t be checked without'} content/licences.json, so they link to GitHub`)

  for (const g of guides) Object.assign(g, guidePage(g, { link, pictures, help: help[g.file], blob, branch, repo, creditsUrl: blob('docs/images/CREDITS.md') }))

  // ---- each app's own documentation, from its repository ----
  const own = apps.flatMap((a) => [...a.manual.map((branch) => ({ branch, path: 'README.md', app: a, manual: true })), ...a.docs.map((x) => ({ ...x, app: a }))])
  for (const x of own) {
    x.repo ||= x.app.repo
    x.file = x.path
    x.slug = x.slug || slugOf(path.basename(x.file, '.md'))
    x.path = x.manual ? '' : `${x.app.path}${x.slug}/`
  }
  await Promise.all(own.map(async (x) => {
    x.md = await gh.text(gh.raw(x.repo, x.branch, x.file))
    // A module's testing branch keeps its description, the one the module store shows, in a file of its own.
    if (x.manual && x.branch === 'testing') x.more = await gh.text(gh.raw(x.repo, x.branch, 'docs/description.md'))
    const commits = dates && x.md ? await gh.json(`https://api.github.com/repos/${x.repo}/commits?sha=${x.branch}&path=${x.file}&per_page=1`) : null
    x.changed = Array.isArray(commits) ? commits[0]?.commit?.committer?.date || null : null
  }))
  for (const x of own) {
    if (!x.md) { log(`  ! docs: couldn’t fetch ${x.file} from ${x.repo} (${x.branch}), left out`); continue }
    const to = (p) => `https://github.com/${x.repo}/blob/${x.branch}/${p}`
    const relink = (u) => {
      if (/^([a-z]+:|\/|#)/i.test(u)) return link(u)
      const [p, hash = ''] = u.split(/(?=#)/)
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(x.file), p))
      const mine = own.find((o) => o.repo === x.repo && o.file === target && o.md)
      return mine ? mine.path + hash : target.startsWith('../') ? u : to(target) + hash
    }
    let text = forReaders(x.md, x.manual)
    if (x.more) text += '\n\n' + forReaders(x.more.replace(/^# .*$/m, ''), true)
    Object.assign(x, guidePage({ ...x, md: text }, { link: relink, pictures: {}, blob: to, branch: x.branch, repo: x.repo, at: x.file }))
    const view = viewOf(x.app, x.branch)
    if (x.manual) view.manual = x
    else view.guides.push(x)
  }

  // ---- which guides each app shows, for each branch ----
  const testing = testingGuides()
  for (const t of testing) Object.assign(t, { app: apps.find((a) => a.next.includes(t.slug)) || apps[0], branch: 'testing' })
  for (const g of guides) g.branch = 'alpha'
  for (const a of apps) {
    const mine = guides.filter((g) => g.app === a), next = testing.filter((t) => t.app === a)
    if (mine.length) viewOf(a, 'alpha').guides.unshift(...mine)
    if (next.length) viewOf(a, 'testing').guides.unshift(...next)
    for (const f of a.also) {
      const t = f.startsWith('next/') ? testing.find((x) => x.slug === f.slice(5)) : guides.find((g) => g.file === f)
      if (t) viewOf(a, t.branch).guides.push(t)
      else log(`  ! docs: ${a.name} points to ${f}, which isn’t there (content/docs-apps.json)`)
    }
    a.start = ['stable', 'beta', 'alpha', 'nightly', 'testing'].find((b) => a.views[b])
    a.count = Object.values(a.views).reduce((n, v) => n + v.guides.length + (v.manual ? 1 : 0), 0)
    if (!a.count && !a.none) { log(`  ! docs: ${a.name} has no documentation, so it’s greyed out`); a.none = 'It’s on its way.' }
  }
  for (const x of own) if (x.manual && x.md) x.path = homeOf(x.app, x.branch)
  for (const g of groups) g.items = g.guides
  await Promise.all(apps.filter((a) => a.repo && !a.none).map((a) => releasesOf(gh, a, log)))
  // An app with no releases, or no repository, takes what it's written in from its branch, or from the server it comes with.
  for (const a of apps) for (const [b, v] of Object.entries(a.views)) {
    if (a.releases.some((r) => r.branch === b)) continue
    v.go = a.repo ? hasGo(await gh.json(`https://api.github.com/repos/${a.repo}/git/trees/${b}?recursive=1`)) : b === 'alpha' && !!apps[0].releases[0]?.go
  }
  d.docs = { groups: groups.filter((g) => g.guides.length), guides, own: own.filter((x) => x.md), repo, branch, apps, appGroups, head, testing }
  const old = apps.flatMap((a) => a.releases.filter((r) => r.path)).length
  log(`  docs: ${apps.filter((a) => !a.none).length} apps with documentation, ${apps.filter((a) => a.none).length} without, ${guides.length + d.docs.own.length} guides, ${old} older releases, ${copied} pictures.`)
}

const viewOf = (a, branch) => a.views[branch] ||= { manual: null, guides: [] }
const hasGo = (tree) => !!tree?.tree?.some((f) => f.path.endsWith('.go'))

/** An app's releases, the newest 20 in each branch. An older one gets a page: its own README, and links to its guides on GitHub. */
async function releasesOf(gh, a, log) {
  const kept = {}
  for (const x of await gh.releases(a.repo) || []) {
    if (!/\d/.test(x.tag_name)) continue // "withdrawals" isn't a version
    const branch = channelOf({ tag: x.tag_name, prerelease: x.prerelease })
    const n = kept[branch] = (kept[branch] || 0) + 1
    if (n > 20) continue
    const version = x.tag_name.replace(/^(v|build-)/, '')
    a.releases.push({ tag: x.tag_name, version, date: x.published_at, branch, url: x.html_url, path: n > 1 ? `${a.path}${slugOf(version)}/` : '' })
  }
  await Promise.all(a.releases.map(async (r) => {
    const tree = await gh.json(`https://api.github.com/repos/${a.repo}/git/trees/${r.tag}?recursive=1`, { fixed: true })
    r.go = hasGo(tree)
    if (!r.path) return
    r.docs = (tree?.tree || []).map((f) => f.path).filter((f) => /^docs\/[^/]+\.md$/.test(f) && !LEAVE_OUT.has(path.basename(f, '.md')))
    const md = a.manual.length ? await gh.text(gh.raw(a.repo, r.tag, 'README.md'), { fixed: true }) : null
    if (!md) return
    const to = (p) => `https://github.com/${a.repo}/blob/${r.tag}/${p}`
    const link = (u) => /^([a-z]+:|\/|#)/i.test(u) ? u : to(path.posix.normalize(u).replace(/^(\.\.\/)+/, ''))
    r.manual = guidePage({ file: 'README.md', slug: '', md: forReaders(md, true), app: a }, { link, pictures: {}, blob: to, branch: r.tag, repo: a.repo, at: 'README.md' })
  }))
}

// What a repository's own pages say only to the people building it. It stays on GitHub.
const FOR_BUILDERS = /^(building|working on it|releases|changelog|contents|licen[cs]e|releasing|legal|branches|module api|in every app|how the app finds it|its part of every app|testing)\b/i

/** A repository's page without its pictures, its HTML and, for a README, the parts for its builders. */
function forReaders(md, readme) {
  let fenced = false, skip = false
  return md.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => {
    if (FENCE.test(l)) { fenced = !fenced; return !skip }
    if (fenced) return !skip
    const h = /^(#{1,2})\s+(.*)$/.exec(l)
    if (h && readme) skip = h[1].length === 2 && FOR_BUILDERS.test(h[2])
    return !skip && !/^\s*(<|!\[[^\]]*\]\([^)]*\)\s*$)/.test(l)
  }).join('\n')
}

/** Works out one guide's title, lead, table of contents and body. */
function guidePage(g, { link, pictures, help, blob, branch, repo, creditsUrl, at = `docs/${g.file}.md` }) {
  let md = g.md.replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '')
  const lines = md.split('\n')

  // Its own "# Title" and first paragraph become the page's head.
  let i = lines.findIndex((l) => l.trim())
  let title = g.file
  if (/^#\s+/.test(lines[i] || '')) { title = plain(lines[i].replace(/^#\s+/, '').trim()); lines.splice(i, 1) }
  while (i < lines.length && !lines[i].trim()) i++
  let lead = ''
  if (i < lines.length && !/^(#|\s*[-*+]\s|\s*\d+[.)]\s|\s*```|\s*>|\s*\|)/.test(lines[i])) {
    const start = i
    while (i < lines.length && lines[i].trim()) i++
    lead = lines.splice(start, i - start).join(' ')
  }
  // Its list of links to its own headings is the table of contents the page already shows.
  const firstH2 = lines.findIndex((l) => /^##\s/.test(l))
  for (let j = 0; j < (firstH2 < 0 ? lines.length : firstH2); j++) {
    if (!/^\s*[-*+]\s+\[[^\]]+\]\(#[^)]+\)\s*$/.test(lines[j])) continue
    let k = j
    while (k < lines.length && /^\s*[-*+]\s+\[[^\]]+\]\(#[^)]+\)\s*$/.test(lines[k])) k++
    lines.splice(j, k - j)
    break
  }

  // Code blocks indented under a list item stay inside that item.
  const held = []
  for (let j = 0; j < lines.length; j++) {
    const m = /^(\s{2,})(```|~~~)/.exec(lines[j])
    if (!m) { if (FENCE.test(lines[j])) { j++; while (j < lines.length && !FENCE.test(lines[j])) j++ } continue }
    let end = j + 1
    while (end < lines.length && !lines[end].trim().startsWith(m[2])) end++
    const code = lines.slice(j + 1, end).map((l) => l.startsWith(m[1]) ? l.slice(m[1].length) : l.trimStart()).join('\n')
    let prev = j - 1
    while (prev >= 0 && !lines[prev].trim()) prev--
    if (prev >= 0 && (/^\s*([-*+]|\d+[.)])\s/.test(lines[prev]) || /^\s+\S/.test(lines[prev]))) {
      lines.splice(prev + 1, end + 1 - (prev + 1), `${m[1]}\u0004${held.push(code) - 1}\u0004`)
      j = prev + 1
    } else {
      for (let k = j; k <= Math.min(end, lines.length - 1); k++) lines[k] = lines[k].startsWith(m[1]) ? lines[k].slice(m[1].length) : lines[k].trimStart()
      j = end
    }
  }

  // Pictures: a figure when allowed, otherwise a link to see it on GitHub.
  const pics = []
  let fenced = false
  for (let j = 0; j < lines.length; j++) {
    if (FENCE.test(lines[j])) { fenced = !fenced; continue }
    if (fenced) continue
    lines[j] = lines[j].replace(/!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g, (all, alt, u) => {
      const name = /^(?:\.\/)?images\/(.+)$/.exec(u)?.[1]
      if (!name || !pictures[name]) return all
      return `\u0003${pics.push({ alt, pic: pictures[name] }) - 1}\u0003`
    })
  }
  // A picture on a line of its own keeps only an italic line under it as its caption;
  // the text after that is a paragraph of its own.
  for (let j = 0; j < lines.length - 1; j++) {
    if (!/^\u0003\d+\u0003\s*$/.test(lines[j]) || !lines[j + 1].trim()) continue
    const cap = /^\s*([*_]).+\1\s*$/.test(lines[j + 1])
    if (cap && (j + 2 >= lines.length || !lines[j + 2].trim())) continue
    lines.splice(j + (cap ? 2 : 1), 0, '')
  }

  let html = render(lines.join('\n'), { link })

  // Heading ids as GitHub makes them, so links to a part of a guide keep working.
  const seen = new Map()
  const toc = []
  html = html.replace(/<h([2-6]) id="[^"]*">([\s\S]*?)<\/h\1>/g, (all, level, inner) => {
    const text = decode(inner.replace(/<[^>]+>/g, '')).trim()
    let id = ghSlug(text) || 'section'
    const n = seen.get(id)
    seen.set(id, (n ?? -1) + 1)
    if (n != null) id = `${id}-${n + 1}`
    if (level === '2') toc.push({ id, html: inner.replace(/<\/?a\b[^>]*>/g, '') })
    return `<h${level} id="${id}">${inner}<a class="h-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a></h${level}>`
  })

  // Copy buttons on code, which scripts/site.js runs.
  let n = 0
  const codebox = (pre) => {
    const id = `code-${++n}`
    return `<div class="codebox">${pre.replace(/^<pre\b/, `<pre id="${id}"`)}<button class="icon-btn copy" type="button" data-copy="#${id}" data-done='${icon('check')}' aria-label="Copy" hidden>${icon('copy')}</button></div>`
  }
  html = html.replace(/<pre class="code"[^>]*><code>[\s\S]*?<\/code><\/pre>/g, codebox)
  html = html.replace(/\s*\u0004(\d+)\u0004/g, (all, k) => codebox(`<pre class="code" tabindex="0"><code>${esc(held[k])}</code></pre>`))

  // A picture that starts a paragraph is a figure, and the rest of the paragraph its caption.
  const picture = ({ alt, pic }, alone, caption = '') => {
    if (pic.shot || pic.src) {
      const img = pic.shot
        ? shotImg(pic.shot, { alt })
        : `<img src="${esc(pic.src)}" alt="${esc(alt)}"${pic.width ? ` width="${pic.width}" height="${pic.height}"` : ''} loading="lazy" decoding="async">`
      if (!alone) return img
      const same = (a, b) => plain(a).replace(/\W+/g, '').toLowerCase() === decode(b.replace(/<[^>]+>/g, '')).replace(/\W+/g, '').toLowerCase()
      const credit = pic.shot ? shotCredit(pic.shot) : pic.credit && !same(pic.credit, caption) ? inline(pic.credit.replace(/\]\(CREDITS\.md\)/g, `](${creditsUrl})`), { link }) : ''
      return `<figure class="doc-fig">${img}${caption || credit ? `<figcaption>${caption ? `<span>${caption}</span>` : ''}${credit ? `<span class="credit">${credit}</span>` : ''}</figcaption>` : ''}</figure>`
    }
    const a = `<a href="${esc(pic.github)}" rel="noopener">${icon('photo')}<span>${alt ? `Picture: ${esc(alt)}` : 'A picture'}</span><span class="go">See it on GitHub${icon('external')}</span></a>`
    return alone ? `<div class="doc-pic">${a}${caption ? `<p>${caption}</p>` : ''}</div>` : a.replace('<a ', '<a class="doc-pic-inline" ')
  }
  html = html.replace(/<p>\u0003(\d+)\u0003\s*([^\u0003]*?)<\/p>/g, (all, k, rest) => picture(pics[k], true, rest.trim()))
  html = html.replace(/\u0003(\d+)\u0003/g, (all, k) => picture(pics[k], false))

  html = polish(html)

  const t = help?.title || title
  return {
    title: t,
    h1: title,
    about: help?.about || firstSentence(plain(lead)),
    lead: lead ? inline(lead, { link }) : '',
    description: clip(plain(lead) || help?.about || t, 160),
    html,
    toc,
    minutes: minutes(html),
    github: blob(at),
    edit: `https://github.com/${repo}/edit/${branch}/${at}`,
  }
}

export function pages(d) {
  if (!d.docs?.guides.length) return []
  const { apps, guides, own } = d.docs
  const shown = apps.filter((a) => !a.none)
  return [hub(d),
    ...shown.flatMap((a) => Object.keys(a.views).map((b) => a === apps[0] ? serverPage(d, a, b) : appPage(d, a, b))),
    ...shown.flatMap((a) => a.releases.filter((r) => r.path).map((r) => releasePage(d, a, r))),
    ...guides.map((g) => guide(d, g)), ...own.filter((x) => !x.manual).map((x) => guide(d, x))]
}

const docsPage = (d, o) => ({ path: o.path, noindex: o.noindex, html: page({ ...o, active: '/docs/', head: d.docs.head }) })
const plural = (n) => `${n} guide${n === 1 ? '' : 's'}`

// ---------- every app ----------
function hub(d) {
  const { apps, appGroups, guides, own, testing } = d.docs
  const tile = (a) => {
    const face = `<span class="dk-ico">${appIcon(a, 88)}<span class="dk-shine" aria-hidden="true"></span></span><span class="dk-name">${breakable(a.name)}</span>`
    const words = esc(`${a.name} ${a.about}`.toLowerCase())
    return a.none
      ? `<li class="dk app-${a.id} undocumented" data-words="${words}"><button type="button" popovertarget="none-${a.id}">${face}<span class="dk-n">No docs yet</span></button></li>`
      : `<li class="dk app-${a.id}" data-words="${words}"><a href="${a.path}">${face}<span class="dk-n">${plural(a.count)}</span><span class="sr-only">: ${esc(a.about)}</span></a></li>`
  }
  const note = (a) => `<div class="dk-note app-${a.id}" id="none-${a.id}" popover role="dialog" aria-labelledby="none-${a.id}-t">
    ${appIcon(a, 64)}
    <h2 id="none-${a.id}-t">${esc(a.name)} has no documentation yet</h2>
    <p>${esc(a.about)} ${esc(a.none)} Its guides will be here once they’re written.</p>
    <div class="btn-row">${a.page ? btn(a.page, 'See what it is', { iconName: 'arrow', after: true }) : ''}<button type="button" class="btn primary" popovertarget="none-${a.id}" popovertargetaction="hide">OK</button></div>
  </div>`
  // Every guide once, for the search box.
  const every = [
    ...testing.map((x) => ({ ...x, v: 'Testing version' })),
    ...guides, ...own.filter((x) => !x.manual).map((x) => ({ ...x, v: x.branch === 'testing' ? 'Testing version' : '' })),
  ]
  const body = `
<div class="dk-room" data-docks>
<div class="dk-glow" aria-hidden="true"></div>
<header class="page-head docs-head">
  <div class="wrap">
    <p class="eyebrow">Docs</p>
    <h1>Pick an app</h1>
    <p class="lead">Each app and module has guides of its own. Grey ones are still to come.</p>
    <div class="dk-find" data-find hidden>
      <label class="search">${icon('search')}<span class="sr-only">Search every app and guide</span><input type="search" placeholder="Search every app and guide" autocomplete="off" spellcheck="false"></label>
      <p class="sr-only" role="status" data-found></p>
    </div>
  </div>
</header>
<div class="wrap dk-all">
  ${appGroups.map((g) => `<section class="dk-group" aria-labelledby="g-${g.id}">
    <h2 id="g-${g.id}">${esc(g.title)}</h2>
    <ul class="dk-row">
      ${apps.filter((a) => a.group === g.id).map(tile).join('\n      ')}
    </ul>
  </section>`).join('\n  ')}
  <section class="dk-hits" aria-labelledby="dk-hits-t" hidden>
    <h2 id="dk-hits-t">Guides</h2>
    <ul>
      ${every.map((x) => `<li class="app-${x.app.id}" data-words="${esc(`${x.title} ${x.about || ''} ${x.app.name}`.toLowerCase())}"><a href="${x.path}">${appIcon(x.app, 36)}<span><strong>${esc(x.title)}</strong><small>${esc(x.app.name)}${x.v ? ` · ${x.v}` : ''}</small></span>${icon('arrow')}</a></li>`).join('\n      ')}
    </ul>
  </section>
  <p class="empty center" data-none hidden>Nothing matches that. Try another word.</p>
  <p class="docs-foot muted center">Made from each project’s own repository every time the site is built. Spotted something wrong or unclear? ${ext(d.site.docs.issues, 'Tell us on GitHub')}.</p>
</div>
</div>
${apps.filter((a) => a.none).map(note).join('\n')}`
  return docsPage(d, { path: '/docs/', title: 'Docs', description: 'Documentation for every WittyMediaServer app and module: the server, the client apps, discs, games, books, TV and more.', body })
}

// ---------- one app ----------
const hero = (d, a, branch, release) => `<header class="app-hero app-${a.id}">
    <p class="doc-crumb"><a href="/docs/">${icon('back')}All apps</a></p>
    <span class="hero-ico">${appIcon(a, 112)}</span>
    <h1>${breakable(a.name)}${release ? ` <span class="hero-v">${esc(release.version)}</span>` : ''}</h1>
    <p class="lead">${esc(a.about)}</p>
    ${versionPicker(a, branch, { release })}
    ${versionNote(d, a, branch, release)}
  </header>`

const appLinks = (a) => a.page || a.repo ? `<div class="btn-row app-links">${a.page ? btn(a.page, `About ${a.name}`, { iconName: 'arrow', after: true }) : ''}${a.repo ? btn(`https://github.com/${a.repo}`, 'On GitHub', { kind: 'ghost', iconName: 'github', external: true }) : ''}</div>` : ''

const card = (x, H = 'h3') => `<a class="card doc-card" href="${x.path}">
        <${H}>${esc(x.title)}</${H}>
        ${x.about ? `<p>${esc(clip(x.about, 150))}</p>` : ''}
        <span class="go">Read${x.minutes ? ` <span class="muted">· ${x.minutes} min</span>` : ''}${icon('arrow')}</span>
      </a>`

const manualText = (d, m, says) => `<div class="prose doc-body app-manual">
      ${m.lead ? `<p class="manual-lead">${m.lead}</p>` : ''}
${m.html}
    </div>
    <p class="doc-foot muted">Made from ${ext(m.github, 'the README')} in its repository. ${says || `${ext(m.edit, 'Suggest a change')} or ${ext(d.site.docs.issues, 'tell us what’s unclear')}.`}</p>`

const describe = (a, b) => b === 'testing' ? `${a.name} documentation for the testing version. ${a.about}` : `${a.name} documentation. ${a.about}`
const titleFor = (a, b) => b === a.start ? `${a.name} docs` : `${a.name} docs (${channelName(b).toLowerCase()})`

function appPage(d, a, branch) {
  const { manual: m, guides } = a.views[branch]
  const here = homeOf(a, branch)
  const toc = [...(guides.length ? [{ id: 'guides', html: 'Guides' }] : []), ...(m ? m.toc : [])]
  const body = `
<div class="wrap docs-layout app-${a.id}${toc.length > 1 ? ' has-toc' : ''}">
  <nav class="docs-side" aria-label="Guides">
    ${side(d, a, branch, here)}
  </nav>
  <article class="doc">
    ${hero(d, a, branch)}
    ${tocSmall(toc)}
    ${guides.length ? `<section class="app-guides" aria-labelledby="guides">
      <h2 id="guides">Guides</h2>
      <div class="app-cards${guides.length === 1 ? ' one' : ''}">
      ${guides.map((x) => card(x)).join('\n      ')}
      </div>
    </section>` : ''}
    ${m ? manualText(d, m) : ''}
    ${appLinks(a)}
  </article>
  ${tocSide(toc)}
</div>`
  return docsPage(d, { path: here, title: titleFor(a, branch), description: describe(a, branch), body })
}

// An older release: what its own README said, and its guides as they were, on GitHub.
function releasePage(d, a, r) {
  const m = r.manual
  const titles = Object.fromEntries(d.docs.guides.map((g) => [`docs/${g.file}.md`, g.title]))
  const name = (f) => a === d.docs.apps[0] && titles[f] || clip(path.basename(f, '.md').replace(/[-_]/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()), 60)
  const files = [...(r.docs || [])].sort((x, y) => name(x).localeCompare(name(y)))
  const toc = [...(m ? m.toc : []), ...(files.length ? [{ id: 'its-guides', html: 'Its guides' }] : [])]
  const body = `
<div class="wrap docs-layout app-${a.id}${toc.length > 1 ? ' has-toc' : ''}">
  <nav class="docs-side" aria-label="Guides">
    ${side(d, a, a.views[r.branch] ? r.branch : a.start, '')}
  </nav>
  <article class="doc">
    ${hero(d, a, r.branch, r)}
    <p class="ver-facts">Released <time datetime="${isoDate(r.date)}">${esc(longDate(r.date))}</time>. ${ext(r.url, 'Files and release notes')}</p>
    ${tocSmall(toc)}
    ${m ? manualText(d, m, 'It’s kept as it was.') : ''}
    ${files.length ? `<section class="app-guides" aria-labelledby="its-guides">
      <h2 id="its-guides">Its guides</h2>
      <p class="muted">As they were in ${esc(r.version)}, on GitHub.</p>
      <ul class="old-guides">${files.map((f) => `<li>${ext(`https://github.com/${a.repo}/blob/${r.tag}/${f}`, esc(name(f)))}</li>`).join('')}</ul>
    </section>` : ''}
    ${!m && !files.length ? '<p class="muted center">This release came without documentation of its own.</p>' : ''}
  </article>
  ${tocSide(toc)}
</div>`
  return docsPage(d, { path: r.path, title: `${a.name} ${r.version} docs`, description: `Documentation for ${a.name} ${r.version}, an older release.`, body, noindex: true })
}

// The server has the most guides, so its page is a list of them in groups.
function serverPage(d, a, branch) {
  const { groups, guides, apps } = d.docs
  const find = (f) => guides.find((g) => g.file === f)
  const start = find('GETTING_STARTED'), install = find('INSTALL')
  const others = apps.filter((x) => x !== a && !x.none && x.group !== 'apps')
  const testing = branch === 'testing'
  const list = testing ? testingGroups((t) => a.views.testing.guides.some((x) => x.slug === t.slug)) : groups
  const body = `
<div class="wrap">
  ${hero(d, a, branch)}
  ${testing ? '' : `<div class="btn-row server-start">${[start && btn(start.path, 'Getting started', { kind: 'primary', iconName: 'arrow', after: true }), install && btn(install.path, 'Installing', { iconName: 'download' })].filter(Boolean).join('')}</div>`}
</div>
${testing ? '' : `<nav class="docs-jump" aria-label="Groups of guides">
  <div class="wrap">
    ${groups.map((g) => `<a class="chip" href="#${g.id}">${icon(g.icon)}${esc(g.title)}</a>`).join('\n    ')}
  </div>
</nav>`}
<div class="wrap docs-hub">
  ${list.map((g) => `<section class="docs-group" aria-labelledby="${g.id}">
    <div class="docs-group-head">
      <span class="tile">${icon(g.icon)}</span>
      <div class="stack tight">
        <h2 id="${g.id}">${esc(g.title)}</h2>
        ${g.intro ? `<p>${esc(g.intro)}</p>` : ''}
      </div>
    </div>
    <div class="${gridFor(g.guides.length)}">
      ${g.guides.map((x) => card(x)).join('\n      ')}
    </div>
  </section>`).join('\n  ')}
</div>
<section class="wrap docs-more" aria-labelledby="more-title">
  <h2 id="more-title">Guides for modules</h2>
  <p class="muted">Discs, books, games, TV and more each have their own.</p>
  <ul>${others.map((x) => `<li><a class="app-${x.id}" href="${x.path}">${appIcon(x, 28)}${esc(x.name)}</a></li>`).join('')}</ul>
</section>`
  return docsPage(d, { path: homeOf(a, branch), title: titleFor(a, branch), description: testing ? 'Guides to the testing version of WittyMediaServer.' : 'Guides to installing, setting up and running WittyMediaServer, from your first film to remote access, backups and the command line.', body })
}

// Four across where a group has exactly four or eight, so no card is left on its own.
const gridFor = (n) => n < 3 ? 'few' : `grid ${n % 4 ? 'three' : 'four'}`

// ---------- one guide ----------
function guide(d, g) {
  const a = g.app
  const ofServer = !!d.docs.guides.includes(g)
  const pair = ofServer && PAIRS.find(([file]) => file === g.file)?.[1]
  const other = pair && d.docs.testing.find((t) => t.slug === pair)
  const list = parts(d, a, g.branch).slice(1).flatMap((p) => p.items)
  const body = `
<div class="wrap docs-layout app-${a.id}${g.toc.length > 1 ? ' has-toc' : ''}">
  <nav class="docs-side" aria-label="Guides">
    ${side(d, a, g.branch, g.path)}
  </nav>
  <article class="doc">
    ${sideMenu(d, a, g.branch, g.path)}
    <header class="doc-head">
      ${crumbs(a, g.branch, ofServer && a === d.docs.apps[0] ? g.group?.title : channelName(g.branch))}
      <h1 id="${ghSlug(g.h1)}">${esc(g.h1)}</h1>
      ${g.lead ? `<p class="lead">${g.lead}</p>` : ''}
      <div class="meta">
        <span>${g.minutes} min read</span>
        ${g.changed ? `<span>Changed <time datetime="${isoDate(g.changed)}">${esc(longDate(g.changed))}</time></span>` : ''}
        ${ext(g.edit, `${icon('github')}Edit on GitHub`)}
      </div>
      ${versionPicker(a, g.branch, { same: { [g.branch]: g.path, ...(other ? { testing: other.path } : {}) } })}
      ${versionNote(d, a, g.branch)}
    </header>
    ${tocSmall(g.toc)}
    <div class="prose doc-body">
${g.html}
    </div>
    ${pager(list, g.path)}
    <p class="doc-foot muted">Made from ${ext(g.github, esc(ofServer ? `docs/${g.file}.md` : g.file))} in ${ofServer ? 'the server’s' : 'its'} repository. ${ext(g.edit, 'Suggest a change')} or ${ext(d.site.docs.issues, 'tell us what’s unclear')}.</p>
  </article>
  ${tocSide(g.toc)}
</div>`
  return docsPage(d, { path: g.path, title: a === d.docs.apps[0] ? g.title : `${g.title} (${a.name})`, description: g.description || g.title, body, type: 'article' })
}

// ---------- helpers ----------

/** A heading's anchor as GitHub writes it: lower case, punctuation gone, each space a hyphen. */
const ghSlug = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-')

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (all, e) => ENT[e])

const firstSentence = (s) => (/^.*?[.!?](?=\s|$)/.exec(s)?.[0] || s)
const clip = (s, n) => s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s

/** Width and height from a WebP or PNG file's header, so pictures keep their space while loading. */
function imageSize(b) {
  try {
    if (b.toString('ascii', 1, 4) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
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
