// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Takes every picture with one command: every page, look and form (phone, desktop, TV) from a
// throwaway server holding demo media only. Starts the server itself and stops it at the end.
//
//   WMS_BINARY=<server program> WMS_MEDIA=<WittyDemoMedia> WMS_PASSWORD=<test password> PLAYWRIGHT_DIR=<folder/> \
//     node tools/shots/all.mjs <new output folder> [port]
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const die = (why) => { console.error(why); process.exit(1) }
const [out, port = '19490'] = process.argv.slice(2)
const { WMS_BINARY, WMS_MEDIA, WMS_PASSWORD, PLAYWRIGHT_DIR } = process.env
if (!out || !WMS_BINARY || !WMS_MEDIA || !WMS_PASSWORD || !PLAYWRIGHT_DIR) die('Usage: see the top of this file.')
// Ports that may serve real media are refused.
if (!/^\d+$/.test(port) || ['9797', '18098'].includes(String(Number(port)))) die(`Port ${port} is not allowed.`)
if (!existsSync(join(WMS_MEDIA, 'README.md'))) die('WMS_MEDIA must be the demo media folder (the one with its README of credits).')
if (existsSync(out)) die('Give a new output folder.')

const server = `http://127.0.0.1:${Number(port)}`
if (await fetch(server).then(() => true, () => false)) die(`Something already answers on port ${port}.`)

const data = mkdtempSync(join(tmpdir(), 'wms-shots-'))
const child = spawn(WMS_BINARY, ['serve', '--data', data, '--listen', `127.0.0.1:${Number(port)}`], { stdio: 'inherit' })
process.on('exit', () => child.kill())
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1))

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (let i = 0; ; i++) {
  if (child.exitCode !== null) die('The server stopped before it answered.')
  if (await fetch(server).then(() => true, () => false)) break
  if (i > 120) die('The server did not answer in two minutes.')
  await wait(1000)
}
const prep = spawnSync(process.execPath, [join(here, 'prep.mjs'), server], { stdio: 'inherit', env: process.env })
if (prep.status !== 0) die('prep.mjs failed: no pictures taken.')

process.env.PLAYWRIGHT_BROWSERS_PATH ||= join(PLAYWRIGHT_DIR, 'browsers')
const { chromium } = createRequire(join(PLAYWRIGHT_DIR, 'x.js'))('playwright')
const looks = JSON.parse(readFileSync(join(here, '../../content/look.json'), 'utf8'))
const FORMS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  tv: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 },
}
// Pages that always exist; the rest are found from the menus on Home.
const FIXED = ['/', '/settings', '/settings/libraries', '/settings/modules', '/settings/files', '/settings/backup', '/help']

const browser = await chromium.launch()
const failed = []
const res = await fetch(`${server}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'owner', password: WMS_PASSWORD }) })
const { token } = await res.json()
if (!token) die('Could not sign in.')

for (const [form, size] of Object.entries(FORMS)) {
  const ctx = await browser.newContext({ ...size, reducedMotion: 'reduce' })
  await ctx.addInitScript((t) => localStorage.setItem('wms.token', t), token)
  const page = await ctx.newPage()
  const shoot = async (path, file) => {
    try {
      await page.goto(server + path, { waitUntil: 'load' })
      await wait(3000)
      await page.evaluate(() => document.querySelectorAll('video, audio').forEach((m) => { m.muted = true; m.pause() }))
      mkdirSync(dirname(file), { recursive: true })
      await page.screenshot({ path: file })
      console.log('shot', file)
    } catch (e) { failed.push(`${file}: ${e.message.split('\n')[0]}`) }
  }
  const api = (path, body) => fetch(`${server}/api${path}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) })
  const platform = form === 'desktop' ? 'web' : form

  await page.goto(server + '/', { waitUntil: 'load' }); await wait(3000)
  const found = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')))
  const pages = [...new Set([...FIXED, ...found])]

  for (const exp of looks.experiences) {
    const r = await api(`/sdui/experience?formFactor=${platform}&platform=web`, { experience: exp.id })
    if (!r.ok) { failed.push(`${form}/${exp.id}: look not set (${r.status})`); continue }
    await page.evaluate((t) => localStorage.setItem('wms.theme', t), exp.theme)
    for (const path of pages) await shoot(path, join(out, form, exp.id, 'pages', `${path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}.png`))
    for (const theme of looks.themes) {
      await page.evaluate((t) => localStorage.setItem('wms.theme', t), theme.id)
      await shoot('/', join(out, form, exp.id, 'themes', `${theme.id}.png`))
    }
  }
  await ctx.close()
}
await browser.close()
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'failed.txt'), failed.join('\n') + '\n')
console.log(failed.length ? `${failed.length} failed: see ${join(out, 'failed.txt')}` : 'All taken. Look at every picture before keeping it.')
process.exit(failed.length ? 1 : 0)
