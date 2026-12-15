// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The lines the home page headline and the top-bar name rotate through, from
// content/quips.json, and the holidays that join in. Holiday dates are worked out
// here, at build time, for a few years either side of now, so the browser only
// compares today's date with a list of ranges (scripts/_seasons.js).
//
// Dates that move each year come from the calendars they belong to: Hebrew,
// Islamic (Umm al-Qura) and Chinese dates from the calendars built into Node, Easter
// from the Gregorian computus, and Holi, Diwali and Vesak from the moon's phases.
// Islamic dates can differ by a day from what a local community observes; the lead-up
// each holiday has makes that day harmless.
import fs from 'node:fs'
import path from 'node:path'

export const YEARS_BEHIND = 1
export const YEARS_AHEAD = 10

const pad = (n) => String(n).padStart(2, '0')
const iso = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12))
const addDays = (d, n) => new Date(d.getTime() + n * 86400000)

/** The nth weekday (0 = Sunday) of a month; n = -1 is the last. */
function nth(y, m, weekday, n) {
  if (n > 0) {
    const first = utc(y, m, 1)
    return addDays(first, ((weekday - first.getUTCDay() + 7) % 7) + (n - 1) * 7)
  }
  const last = utc(y, m + 1, 0)
  return addDays(last, -((last.getUTCDay() - weekday + 7) % 7))
}

/** Western Easter Sunday (the anonymous Gregorian algorithm). */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
  return utc(y, month, day)
}

// Each day of a year in another calendar, read from Node's built-in calendars.
const calendars = new Map()
function inCalendar(cal, y) {
  const key = `${cal}:${y}`
  if (calendars.has(key)) return calendars.get(key)
  const f = new Intl.DateTimeFormat(`en-u-ca-${cal}`, { timeZone: 'UTC', month: cal === 'hebrew' ? 'long' : 'numeric', day: 'numeric' })
  const days = []
  for (let d = utc(y, 1, 1); d.getUTCFullYear() === y; d = addDays(d, 1)) {
    const parts = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]))
    days.push({ date: d, month: parts.month, day: Number(parts.day) })
  }
  calendars.set(key, days)
  return days
}
const findIn = (cal, y, month, day) => inCalendar(cal, y).filter((x) => String(x.month) === String(month) && x.day === day).map((x) => x.date)

// New and full moons, from Meeus, Astronomical Algorithms, chapter 49 (good to a few minutes).
const rad = (deg) => deg * Math.PI / 180
function moonPhase(k, full) {
  const T = k / 1236.85
  const E = 1 - 0.002516 * T - 0.0000074 * T * T
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T * T)
  const Mp = rad(201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3)
  const F = rad(160.7108 + 390.67050284 * k - 0.0016118 * T * T)
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T * T)
  let jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3
  const s = Math.sin
  jd += (full ? -0.40614 : -0.4072) * s(Mp) + (full ? 0.17302 : 0.17241) * E * s(M) + (full ? 0.01614 : 0.01608) * s(2 * Mp)
    + (full ? 0.01043 : 0.01039) * s(2 * F) + (full ? 0.00734 : 0.00739) * E * s(Mp - M) - (full ? 0.00515 : 0.00514) * E * s(Mp + M)
    + (full ? 0.00209 : 0.00208) * E * E * s(2 * M) - 0.00111 * s(Mp - 2 * F) - 0.00057 * s(Mp + 2 * F) + 0.00056 * E * s(2 * Mp + M)
    - 0.00042 * s(3 * Mp) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * Mp - M) - 0.00017 * s(O)
  return new Date((jd - 2440587.5) * 86400000)
}
/** The first new or full moon on or after a date, as a date in India (UTC+5:30), where these festivals are reckoned. */
function moonOnOrAfter(y, mmdd, full, eveningBefore) {
  const [m, d] = mmdd.split('-').map(Number)
  const from = Date.UTC(y, m - 1, d) - 5.5 * 3600000
  let k = Math.floor((y + (m - 1) / 12 - 2000) * 12.3685) - 2
  let t
  do t = moonPhase(k++ + (full ? 0.5 : 0), full); while (t.getTime() < from)
  const india = new Date(t.getTime() + 5.5 * 3600000)
  let day = utc(india.getUTCFullYear(), india.getUTCMonth() + 1, india.getUTCDate())
  // Diwali is kept on the evening the new moon's day is in force: the day before, when the moon is new before evening.
  if (eveningBefore != null && india.getUTCHours() < eveningBefore) day = addDays(day, -1)
  return day
}

/** The days a holiday falls on in a Gregorian year (usually one, sometimes none, for calendars that drift). */
export function datesIn(date, y) {
  if (date.fixed) {
    // 29 February is only there in leap years: other years skip it rather than roll into March.
    const [m, d] = date.fixed.split('-').map(Number)
    const day = utc(y, m, d)
    return day.getUTCMonth() === m - 1 ? [day] : []
  }
  if (date.nth) return [nth(y, ...date.nth)]
  if (date.easter != null) return [addDays(easter(y), date.easter)]
  if (date.hebrew) return findIn('hebrew', y, ...date.hebrew)
  if (date.islamic) return findIn('islamic-umalqura', y, ...date.islamic)
  if (date.chinese) return findIn('chinese', y, ...date.chinese)
  if (date.moon) return [addDays(moonOnOrAfter(y, date.onOrAfter, date.moon === 'full', date.eveningBefore), date.shift || 0)]
  throw new Error(`unknown kind of date: ${JSON.stringify(date)}`)
}

/** content/quips.json, with each holiday's dates worked out: [from, to, day] for every time it's on. */
export function quips(root, now = new Date()) {
  const q = JSON.parse(fs.readFileSync(path.join(root, 'content', 'quips.json'), 'utf8'))
  const year = now.getUTCFullYear()
  const seasons = q.seasons.list.map((s) => {
    const on = []
    for (let y = year - YEARS_BEHIND; y <= year + YEARS_AHEAD; y++) {
      for (const day of datesIn(s.date, y)) {
        on.push([iso(addDays(day, -(s.before || 0))), iso(addDays(day, (s.days || 1) - 1 + (s.after || 0))), iso(day)])
      }
    }
    return { id: s.id, title: s.title, decor: s.decor || [], logo: s.logo || null, headline: s.headline || [], names: s.names || [], on }
  })
  return { headline: { first: q.headline.first, lines: q.headline.lines }, names: q.names.lines, seasons }
}

export const PLACES = ['corner', 'top', 'badge', 'charm']

/** The logo in each colour version content/quips.json lists: { id: svg }. */
export function logoVersions(root) {
  const q = JSON.parse(fs.readFileSync(path.join(root, 'content', 'quips.json'), 'utf8'))
  const logo = fs.readFileSync(path.join(root, 'images', 'brand', 'icon.svg'), 'utf8')
  const out = {}
  for (const [id, swap] of Object.entries(q.logos || {})) {
    if (id.startsWith('_')) continue
    out[id] = logo.replace(/#[0-9a-fA-F]{6}\b/g, (c) => swap[c.toLowerCase()] || c)
  }
  return out
}

/** Problems with content/quips.json, as check.mjs reports them. */
export function checkQuips(root, now = new Date()) {
  const out = []
  let q
  try { q = quips(root, now) } catch (e) { return [{ level: 'error', message: `content/quips.json: ${e.message}` }] }
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'content', 'quips.json'), 'utf8'))
  const seen = new Set()
  for (const s of raw.seasons.list) {
    if (seen.has(s.id)) out.push({ level: 'error', message: `content/quips.json: two holidays are called ${s.id}` })
    seen.add(s.id)
    for (const d of s.decor || []) {
      if (!fs.existsSync(path.join(root, 'images', 'decor', `${d.image}.svg`))) out.push({ level: 'error', message: `content/quips.json: ${s.id}'s decoration images/decor/${d.image}.svg doesn't exist` })
      if (!PLACES.includes(d.place)) out.push({ level: 'error', message: `content/quips.json: ${s.id}'s ${d.image} has place "${d.place}"; it must be one of ${PLACES.join(', ')}` })
    }
    if (s.logo && !(raw.logos || {})[s.logo]) out.push({ level: 'error', message: `content/quips.json: ${s.id} uses logo colours "${s.logo}", which aren't in logos` })
    if (!(s.headline || []).length) out.push({ level: 'error', message: `content/quips.json: ${s.id} has no headline line` })
  }
  // Every holiday must have dates for at least the next four years (four, so Leap Day always has one).
  const soon = iso(new Date(now.getTime() + 4 * 366 * 86400000))
  for (const s of q.seasons) if (!s.on.some(([, to]) => to >= soon)) out.push({ level: 'error', message: `content/quips.json: ${s.id} has no dates past ${soon}` })
  const lines = [q.headline.first, ...q.headline.lines, ...q.seasons.flatMap((s) => s.headline)]
  for (const l of lines) if (l.length > 34) out.push({ level: 'warning', message: `content/quips.json: "${l}" is ${l.length} characters, and may take two lines on a computer screen` })
  for (const n of [...q.names, ...q.seasons.flatMap((s) => s.names)]) {
    if (!Array.isArray(n) || n.length !== 3) out.push({ level: 'error', message: `content/quips.json: a name must be [before, highlighted, after]: ${JSON.stringify(n)}` })
  }
  return out
}
