// The help pages for the next version (content/docs-next/*.md), under /docs/next/.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { page } from '../layout.mjs'
import { minutes } from '../article-blocks.mjs'
import { side, sideMenu, crumbs, tocSmall, tocSide, pager, polish, versionPicker, versionNote } from '../docs-apps.mjs'
import { render, plain } from '../markdown.mjs'
import { esc } from '../util.mjs'
import { PAIRS } from './docs-version.mjs'

const dir = fileURLToPath(new URL('../../content/docs-next/', import.meta.url))
const at = (file) => file === 'README.md' ? '/docs/next/' : `/docs/next/${file.replace(/\.md$/, '')}/`

/** The testing guides in the order of their index, for the hub at /docs/ and the release guides. */
export function testingGuides() {
  if (!fs.existsSync(path.join(dir, 'README.md'))) return []
  const index = fs.readFileSync(path.join(dir, 'README.md'), 'utf8')
  return [...index.matchAll(/\]\(([\w-]+)\.md\)/g)].map(([, slug]) => {
    const md = fs.readFileSync(path.join(dir, `${slug}.md`), 'utf8')
    const first = md.replace(/^# .+$/m, '').trim().split(/\n\s*\n/).find((p) => !/^(\d+\.|[-*|#>]|```)/.test(p.trim())).replace(/\s+/g, ' ').replace(/\*\*/g, '')
    return { slug, path: at(`${slug}.md`), title: /^# (.+)$/m.exec(md)?.[1] || slug, about: plain(/^.*?[.!?](?=\s|$)/.exec(first)?.[0] || first) }
  })
}

const GROUPS = [
  ['start', 'Start here', 'sparkle', ['install', 'first-setup', 'add-media', 'upgrade']],
  ['play', 'Watching and playing', 'film', ['tv', 'live-tv', 'discs', 'games']],
  ['running', 'Running and building', 'server', ['away-from-home', 'backups', 'troubleshooting', 'modules-reference']],
]

/** Only the ones `mine` says yes to: the other apps' guides are on their own pages. */
export function testingGroups(mine = () => true) {
  const all = testingGuides().filter(mine)
  const listed = GROUPS.flatMap((g) => g[3])
  const rest = all.filter((t) => !listed.includes(t.slug))
  return GROUPS.map(([id, title, iconName, slugs], i) => ({ id, title, icon: iconName, guides: [...slugs.map((x) => all.find((t) => t.slug === x)).filter(Boolean), ...(i === GROUPS.length - 1 ? rest : [])] })).filter((g) => g.guides.length)
}

export function pages(d) {
  if (!fs.existsSync(dir) || !d.docs?.apps) return []
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
    const md = fs.readFileSync(path.join(dir, file), 'utf8')
    const title = /^# (.+)$/m.exec(md)?.[1] || file
    const link = (u) => {
      const m = /^([\w-]+\.md)(#.*)?$/.exec(u)
      return m ? at(m[1]) + (m[2] || '') : u
    }
    const slug = file.replace(/\.md$/, '')
    const guide = file === 'README.md' ? null : PAIRS.find(([f, t]) => t === slug && d.docs?.guides.some((g) => g.file === f))
    const server = d.docs.apps[0]
    const app = d.docs.testing.find((t) => t.slug === slug)?.app || server
    const html = polish(render(md.replace(/^# .+$/m, ''), { link, blocks: true }))
    const toc = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], html: m[2] }))
    const body = `
<div class="wrap docs-layout app-${app.id}${toc.length > 1 ? ' has-toc' : ''}">
  <nav class="docs-side" aria-label="Guides">
    ${side(d, app, 'testing', at(file))}
  </nav>
  <article class="doc">
    ${sideMenu(d, app, 'testing', at(file))}
    <header class="doc-head">
      ${crumbs(app, 'testing', 'Testing')}
      <h1>${esc(title)}</h1>
      <div class="meta"><span>${minutes(html)} min read</span></div>
      ${versionPicker(app, 'testing', { same: { testing: at(file), ...(guide ? { alpha: `/docs/${d.docs.guides.find((g) => g.file === guide[0]).slug}/` } : {}) } })}
      ${versionNote(d, app, 'testing')}
    </header>
    ${tocSmall(toc)}
    <div class="prose doc-body">${html}</div>
    ${pager(app.views.testing.guides, at(file))}
  </article>
  ${tocSide(toc)}
</div>`
    return { path: at(file), html: page({ path: at(file), title: `${title} (testing version)`, description: `${title}: help for the testing version of WittyMediaServer.`, body, active: '/docs/', head: d.docs.head }) }
  })
}
