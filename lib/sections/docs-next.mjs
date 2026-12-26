// The help pages for the next version (content/docs-next/*.md), under /docs/next/.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { page, icon } from '../layout.mjs'
import { render, plain } from '../markdown.mjs'
import { esc } from '../util.mjs'
import { selector, releaseName, PAIRS } from './docs-version.mjs'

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

export function testingGroups() {
  const all = testingGuides()
  const listed = GROUPS.flatMap((g) => g[3])
  const rest = all.filter((t) => !listed.includes(t.slug))
  return GROUPS.map(([id, title, iconName, slugs], i) => ({ id, title, icon: iconName, guides: [...slugs.map((x) => all.find((t) => t.slug === x)).filter(Boolean), ...(i === GROUPS.length - 1 ? rest : [])] })).filter((g) => g.guides.length)
}

const side = (current) => `<a class="docs-all" href="/docs/#testing-guides">${icon('back')}All guides</a>
    ${testingGroups().map((g) => `<div class="docs-nav-group"><h2>${esc(g.title)}</h2><ul>${g.guides.map((t) => `<li><a href="${t.path}"${t.slug === current ? ' aria-current="page"' : ''}>${esc(t.title)}</a></li>`).join('')}</ul></div>`).join('\n    ')}`

export function pages(d) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
    const md = fs.readFileSync(path.join(dir, file), 'utf8')
    const title = /^# (.+)$/m.exec(md)?.[1] || file
    const link = (u) => {
      const m = /^([\w-]+\.md)(#.*)?$/.exec(u)
      return m ? at(m[1]) + (m[2] || '') : u
    }
    const slug = file.replace(/\.md$/, '')
    const guide = file === 'README.md' ? null : PAIRS.find(([f, t]) => t === slug && d.docs?.guides.some((g) => g.file === f))
    const release = file === 'README.md' ? '/docs/#release-guides' : guide ? `/docs/${d.docs.guides.find((g) => g.file === guide[0]).slug}/` : '/docs/#release-guides'
    const missing = file !== 'README.md' && !guide ? ` There is no ${releaseName(d)} version of this guide: “${releaseName(d)}” below opens that version’s list of guides.` : ''
    const body = `
<div class="wrap docs-layout">
  <nav class="docs-side" aria-label="Guides">
    ${side(slug)}
  </nav>
  <article class="doc">
    <details class="docs-menu">
      <summary>${icon('menu')}<span>Guides</span></summary>
      <nav aria-label="Guides">
        ${side(slug)}
      </nav>
    </details>
    <header class="doc-head">
      <p class="eyebrow"><a href="/docs/#testing-guides">Docs</a><span aria-hidden="true">/</span>Testing version</p>
      <h1>${esc(title)}</h1>
      <p class="lead">This ${file === 'README.md' ? 'list is for' : 'guide describes'} the testing version, which isn’t released yet.${esc(missing)}</p>
      ${selector(d, { current: 'testing', testing: at(file), release })}
    </header>
    <div class="prose doc-body">${render(md.replace(/^# .+$/m, ''), { link })}</div>
    <p>${file === 'README.md' ? '' : `<a class="more" href="/docs/next/">${icon('back')}All testing guides</a> `}<a class="more" href="/docs/#release-guides">Guides for the released version</a></p>
  </article>
</div>`
    return { path: at(file), html: page({ path: at(file), title: `${title} (testing version)`, description: `${title}: help for the testing version of WittyMediaServer.`, body, active: '/docs/' }) }
  })
}
