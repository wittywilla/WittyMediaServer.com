#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Copies the server's looks and themes into content/look.json from the server's own files.
// The server takes them from WittyMediaSDK (crate witty-screens) at the commit its Cargo.toml
// names, so both checkouts are read with git, and neither is changed.
//
//   node tools/sync-look.mjs <WittyMediaServer checkout> <WittyMediaSDK checkout> [ref]
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const [server, sdk, ref = 'origin/testing'] = process.argv.slice(2)
if (!server || !sdk) { console.error('usage: node tools/sync-look.mjs <server checkout> <SDK checkout> [ref]'); process.exit(1) }
const show = (repo, what) => execFileSync('git', ['-C', repo, 'show', what], { encoding: 'utf8', maxBuffer: 64e6 })
const rev = /^witty-screens\s*=.*?rev\s*=\s*"([0-9a-f]+)"/m.exec(show(server, `${ref}:Cargo.toml`))?.[1]
if (!rev) { console.error('No witty-screens commit in the server’s Cargo.toml.'); process.exit(1) }
const sdkJSON = (file) => JSON.parse(show(sdk, `${rev}:${file}`))
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]))

// The colours each built-in theme works out to: the SDK's own test holds them to this file.
const colours = sdkJSON('crates/witty-screens/tests/themes-0.9.json').themes
// A theme's backdrop: the first gradient of its scene, when it has more than one colour.
const backdrop = (scene) => {
  const g = scene?.layers?.find((l) => l.type === 'gradient')
  if (!g?.stops?.length || new Set(g.stops.map((s) => s.color.toLowerCase())).size < 2) return undefined
  return `linear-gradient(${g.angle ?? 180}deg, ${g.stops.map((s) => `${s.color} ${s.at}%`).join(', ')})`
}
const themes = sdkJSON('schemas/sdui/9/catalogue/themes.json').themes.map((t) => {
  if (!colours[t.id]) throw new Error(`no colours for the theme ${t.id}`)
  return { ...pick(t, ['id', 'name', 'description', 'scheme', 'radius']), colors: colours[t.id].colors, backdrop: backdrop(t.scene) }
})
const experiences = sdkJSON('schemas/sdui/9/catalogue/experiences.json')
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
  .map((x) => pick(x, ['id', 'order', 'name', 'tagline', 'icon', 'description', 'theme', 'nav', 'preview', 'home']))

const commit = execFileSync('git', ['-C', server, 'rev-parse', '--short', ref], { encoding: 'utf8' }).trim()
const out = {
  $comment: 'Made by tools/sync-look.mjs from the looks and themes in the server’s own files. Don’t edit by hand: run the tool again.',
  from: { server: commit, sdk: rev.slice(0, 8) },
  themes,
  experiences,
}
fs.writeFileSync(path.join(root, 'content', 'look.json'), JSON.stringify(out, null, 1) + '\n')
console.log(`content/look.json: ${themes.length} themes, ${experiences.length} looks.`)
