// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Release channels, the "orbits" around the logo: calmest first, newest furthest out.
// All on one address: /download/ is the recommended one, /download/<id>/ any of them.

export const CHANNELS = [
  { id: 'stable', name: 'Stable', expect: 'Rock solid. Not open yet.' },
  { id: 'beta', name: 'Beta', expect: 'Big, solid milestones with few surprises. Not open yet.' },
  { id: 'alpha', name: 'Alpha', expect: 'A steadier nightly, released at set milestones. Keep backups.' },
  { id: 'nightly', name: 'Nightly', expect: 'The newest work that has been tested not to break the server. Expect rough edges.' },
  { id: 'testing', name: 'Testing', expect: 'Major work still in progress. The newest and roughest; things will break.' },
]

export const channelName = (id) => CHANNELS.find((c) => c.id === id)?.name || id

/** Which channel a release belongs to, from its tag. */
export function channelOf(r) {
  const tag = String(r.tag)
  if (/nightly/i.test(tag)) return 'nightly'
  if (/testing|-test\b/i.test(tag)) return 'testing'
  if (/alpha/i.test(tag)) return 'alpha'
  if (/beta|-rc\b/i.test(tag)) return 'beta'
  // A version below 1.0 that names no channel is still an early one.
  return r.prerelease || /^v?0\./.test(tag) ? 'alpha' : 'stable'
}

/** The newest release of a product in a channel, or null. Releases come newest first. */
export const releaseIn = (releases, product, id) => releases.find((r) => r.product === product && channelOf(r) === id) || null

/** The calmest channel holding a release of the product: what a newcomer is given. */
export const recommendedChannel = (releases, product = 'server') => CHANNELS.find((c) => releaseIn(releases, product, c.id))?.id || null

/** The closest channel to `id` that has something; a tie goes to the calmer one. */
export function nearestChannel(releases, product, id) {
  const at = CHANNELS.findIndex((c) => c.id === id)
  for (let step = 0; step < CHANNELS.length; step++) {
    for (const i of [at - step, at + step]) if (CHANNELS[i] && releaseIn(releases, product, CHANNELS[i].id)) return CHANNELS[i].id
  }
  return null
}
