// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The docs come in two versions: testing (content/docs-next, /docs/next/) and the published
// release (docs/*.md on GitHub, /docs/). Only versions with guides of their own are offered.
// The choice is kept in the browser by scripts/site.js; testing is the default.
import { esc } from '../util.mjs'

export const releaseName = (d) => d.latest?.server?.version || 'published release'

// A release guide's file, and the testing page for the same job. Where two share one, the first is the way back.
export const PAIRS = [
  ['INSTALL', 'install'], ['FIRST-TIME-SETUP', 'first-setup'], ['LIBRARIES', 'add-media'], ['DVD', 'discs'], ['BLURAY', 'discs'],
  ['GAMES', 'games'], ['REMOTE', 'away-from-home'], ['BACKUP', 'backups'], ['TROUBLESHOOTING', 'troubleshooting'], ['MODULES-API5', 'modules-reference'],
]

/** The version selector: the header's "Your version" drop-down. Without a script, two links. */
export function selector(d, { current, testing, release }) {
  const list = [['testing', testing, 'Testing'], ['release', release, releaseName(d)]]
  const option = ([id, href, name]) => `<option value="${esc(href)}" data-id="${id}"${current === id ? ' selected' : ''}>${esc(name)} guides</option>`
  const link = ([id, href, name]) => `<a href="${esc(href)}"${current === id ? ' aria-current="true"' : ''}>${esc(name)} guides</a>`
  return `<div class="docs-ver"><span class="ver-pick"><label class="sr-only" for="docs-ver">Docs version</label><select id="docs-ver" data-docs-pick title="Docs version">${list.map(option).join('')}</select></span><noscript>${list.map(link).join(' ')}</noscript></div>`
}
