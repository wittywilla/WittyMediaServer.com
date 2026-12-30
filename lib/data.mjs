// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Gathers everything the pages show: content files from this repository, and
// releases, the module catalog, themes and screenshots from GitHub.
import fs from 'node:fs'
import path from 'node:path'
import { frontMatter, readJSON, compareVersions, version, slug } from './util.mjs'
import { plain, sections } from './markdown.mjs'
import { releaseIn, recommendedChannel, channelOf } from './channels.mjs'

/** Sections of a release's notes that aren't news: the site has its own pages for them. */
const SKIP_SECTIONS = /^(which file to download|what's changed|what’s changed|new contributors|full changelog|downloads?|checksums?)$/i

export async function gather({ root, gh, log }) {
  const content = path.join(root, 'content')
  const site = readJSON(path.join(content, 'site.json'))
  const projects = readJSON(path.join(content, 'projects.json'))
  const shotsCfg = readJSON(path.join(content, 'shots.json'))

  // ---- repositories: default branch and description ----
  const repoNames = new Set([...Object.values(site.repos), ...projects.projects.map((p) => p.repo)])
  const repos = {}
  await Promise.all([...repoNames].map(async (name) => {
    const r = await gh.repo(name)
    repos[name] = { name, branch: r?.default_branch || 'main', description: r?.description || '', exists: !!r, url: `https://github.com/${name}`, licence: r?.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null, pushed: r?.pushed_at }
  }))

  // ---- releases ----
  const changelog = await serverChangelog(gh, site.repos.server, repos[site.repos.server]?.branch || 'master')
  const releases = []
  const unanswered = [] // repositories GitHub didn't tell us about
  for (const key of ['server', 'client', 'player', 'reader', 'renamer', 'relay']) {
    const repo = site.repos[key]
    const list = await gh.releases(repo)
    // The relay and the renamer have few releases yet, so no answer about them doesn't stop a publish.
    if (!list) { if (key !== 'relay' && key !== 'renamer') unanswered.push(repo); continue }
    for (const r of list) releases.push(release(r, repo, key, changelog))
  }
  releases.sort((a, b) => b.date.localeCompare(a.date))
  const latest = {}
  // What the site calls the latest is the calmest channel's newest, not last night's build.
  for (const product of new Set(releases.map((r) => r.product))) latest[product] = releaseIn(releases, product, recommendedChannel(releases, product))

  // ---- news articles ----
  const news = []
  const guide = process.argv.includes('--guide') // the article guide, to look at while writing
  const newsDir = path.join(content, 'news')
  for (const f of fs.existsSync(newsDir) ? fs.readdirSync(newsDir).filter((f) => f.endsWith('.md') && (!f.startsWith('_') || (guide && f === '_guide.md'))).sort() : []) {
    const { data, body } = frontMatter(fs.readFileSync(path.join(newsDir, f), 'utf8'))
    if (data.draft === 'true' || data.draft === true) continue
    const id = data.slug || f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '')
    const date = data.date || f.slice(0, 10)
    let rel = null
    if (data.release) {
      const [repo, tag] = String(data.release).split(/\s+/)
      rel = releases.find((r) => r.repo === repo && r.tag === tag) || null
    }
    news.push({ id, slug: slug(id), title: data.title || id, summary: data.summary || plain(body).slice(0, 200), date, updated: data.updated || null, body, image: data.image || null, art: data.art || null, artAlt: data.artAlt || '', artCredit: data.artCredit || '', artAI: data.artAI || '', contents: data.contents === 'true', release: rel, releaseRef: data.release || null, file: f })
  }
  // {{article: slug}} on its own line shows another article's text there, one heading level down,
  // so the text is written once. Its opening note in italics stays with the article itself.
  const own = new Map(news.map((n) => [n.slug, n.body]))
  for (const n of news) n.body = n.body.replace(/^\{\{article: ([\w-]+)\}\}$/gm, (_, s) => {
    if (!own.has(s) || s === n.slug) throw new Error(`${n.file}: there is no other article called ${s}`)
    return own.get(s).trim().replace(/^\*[^*\n]+\*\n+/, '').replace(/^(#{2,5}) /gm, '#$1 ')
  })
  // One rule for the home page and the News page: the newest news leads, by the day it was last
  // updated (else published). Articles on the same day follow their releases' order.
  for (const n of news) if (n.release) n.release.article = n
  const order = (n) => `${n.updated || n.date}|${n.release?.date || ''}|${n.file}`
  news.sort((a, b) => order(b).localeCompare(order(a)))

  // ---- the module catalog ----
  const catalog = await gh.json(site.catalog) || await gh.json(site.catalogLive) || { modules: [] }
  const catalogBase = site.catalog.replace(/[^/]+$/, '')
  const modules = (catalog.modules || []).map((m) => {
    const versions = [...(m.versions || [])].sort((a, b) => compareVersions(b.version, a.version))
    return { ...m, versions, latest: versions[0] || null, iconUrl: m.icon?.url ? new URL(m.icon.url, catalogBase).href : null, iconSha: m.icon?.sha256 }
  }).sort((a, b) => a.name.localeCompare(b.name))

  // ---- themes and experiences: the server's, copied into content/look.json by tools/sync-look.mjs ----
  const look = readJSON(path.join(content, 'look.json'), { themes: [], experiences: [] })
  const themes = look.themes
  const experiences = look.experiences

  // ---- screenshots: the site's own, in images/shots, taken from a 0.8 test server ----
  const shotsDir = path.join(root, 'images', 'shots')
  const shots = shotsCfg.shots.map((s) => ({
    ...s,
    file: path.join(shotsDir, `${s.id}.webp`),
    credit: s.credit ?? `Openly licensed and public-domain media, [each work credited](/credits/#pic-${s.id})`,
  }))
  // The next version's pictures of the same scenes, in images/next/shots, where one has been taken.
  for (const s of shots) {
    const file = path.join(root, 'images', 'next', 'shots', `${s.id}.webp`)
    if (fs.existsSync(file)) s.next = { alt: s.nextAlt, title: s.nextTitle, file, credit: `Openly licensed and public-domain media, [each work credited](/credits/#pic-next-${s.id})` }
  }
  // The Try it page: Home in every experience and theme, on a computer and a phone.
  const looksIn = (...dir) => {
    const found = {}
    for (const form of ['desktop', 'phone']) {
      for (const x of experiences) {
        const at = path.join(root, 'images', ...dir, form, x.id)
        const have = fs.existsSync(at) ? fs.readdirSync(at).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)) : []
        ;((found[form] ||= {})[x.id] = themes.map((t) => t.id).filter((t) => have.includes(t)))
      }
    }
    return found
  }
  const looks = looksIn('looks')
  const looksNext = looksIn('next', 'looks')

  const promises = readJSON(path.join(content, 'promises.json'), null)

  return { site, projects, repos, releases, releasesUnanswered: unanswered, latest, news, catalog, modules, themes, experiences, looks, looksNext, shots, shotGroups: shotsCfg.groups, taken: shotsCfg.taken, changelog, promises }
}

/** The server's CHANGELOG.md as { "0.6.0-alpha": markdown }. */
async function serverChangelog(gh, repo, branch) {
  const md = await gh.text(gh.raw(repo, branch, 'CHANGELOG.md'))
  const out = {}
  for (const s of sections(md || '')) {
    const v = /^\[?v?(\d+\.\d+\.\d+[\w.-]*)\]?/.exec(s.title)
    if (v && s.body.trim()) out[v[1]] = s.body
  }
  return out
}

const PRODUCT_NAMES = { server: 'WittyMediaServer', client: 'WittyMediaClient', player: 'WittyMediaPlayer', reader: 'WittyReader', renamer: 'WittyMediaRenamer', relay: 'WittyRelay' }

function release(r, repo, product, changelog) {
  const v = version(r.tag_name)
  const body = String(r.body || '').replace(/\r\n?/g, '\n')
  const parts = sections(body)
  // Notes worth showing: every section but the download table and GitHub's lists.
  const kept = parts.filter((s) => !SKIP_SECTIONS.test(s.title.replace(/[*_`]/g, '').trim()))
  const notes = kept.map((s) => (s.title ? `## ${s.title}\n\n` : '') + s.body).join('\n\n')
    .replace(/^\*\*Full Changelog\*\*:.*$/gim, '').trim()
  const prs = (parts.find((s) => /what.s changed/i.test(s.title))?.body || '')
    .split('\n').map((l) => /^\*\s+(.*?)\s+by\s+@[\w-]+\s+in\s+(https:\/\/github\.com\/\S+\/pull\/(\d+))/.exec(l)).filter(Boolean)
    .map((m) => ({ title: m[1], url: m[2], number: m[3] }))
  const compare = /\*\*Full Changelog\*\*:\s*(\S+)/.exec(body)?.[1] || null
  const first = sections(notes)[0]?.body || ''
  const summary = plain(first.split(/\n\s*\n/)[0] || '') || ''
  const repoName = repo.split('/')[1]
  const anchor = `v-${slug(`${repoName}-${r.tag_name}`)}`
  const own = product === 'server' || product === 'client' ? '' : `${product}/`
  return {
    anchor,
    // The address releases had before they moved to the download pages; it redirects, and the feed keeps it.
    old: `/news/release/${repoName}/${r.tag_name}/`,
    product, productName: PRODUCT_NAMES[product], repo, repoName,
    tag: r.tag_name, version: v, name: r.name && r.name !== r.tag_name ? r.name : `${PRODUCT_NAMES[product]} ${v}`,
    date: r.published_at || r.created_at, prerelease: !!r.prerelease, url: r.html_url,
    notes, summary, prs, compare,
    changelog: product === 'server' ? changelog[v] || null : null,
    assets: (r.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url })),
    path: `/download/${own}${channelOf({ tag: r.tag_name, prerelease: !!r.prerelease })}/#${anchor}`,
  }
}
