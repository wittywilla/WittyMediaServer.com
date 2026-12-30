// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// "Made with AI": the one page that explains how much of the project AI made, from content/made-with-ai.md.
// Every page links to it from the line at its top (lib/layout.mjs), and check.mjs refuses a page without that line.
import fs from 'node:fs'
import path from 'node:path'
import { page, pageHead } from '../layout.mjs'
import { render } from '../markdown.mjs'

let root = ''
export function gather({ root: r }) { root = r }

export function pages() {
  const text = render(fs.readFileSync(path.join(root, 'content', 'made-with-ai.md'), 'utf8'), { blocks: true })
  const body = `${pageHead({ eyebrow: 'In plain words', title: 'Made with AI', lead: 'How much of WittyMediaServer was made with AI, and what that means for you.' })}
<section class="section"><div class="wrap narrow"><div class="prose article">${text}</div></div></section>`
  return [{ path: '/made-with-ai/', html: page({ path: '/made-with-ai/', title: 'Made with AI', description: 'WittyMediaServer is built with heavy use of AI: how much, what for, and what that means for you.', body }) }]
}
