// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The standalone apps: each with a download page of its own, and the planned ones.
import { esc } from './util.mjs'
import { ctx, icon, btn } from './layout.mjs'

// Those with a logo of their own, in images/brand.
const LOGOS = new Set(['reader', 'player', 'renamer'])

export const APPS = {
  reader: { name: 'WittyReader', icon: 'book', say: 'readerShort', about: '/reader/', needs: 'Works on its own. No server needed.' },
  player: { name: 'WittyMediaPlayer', icon: 'disc', say: 'playerShort', about: '/player/', needs: 'Works on its own. No server needed.' },
  renamer: { name: 'WittyMediaRenamer', icon: 'film', say: 'renamer', needs: 'Works on its own. No server needed.' },
  relay: { name: 'WittyRelay', icon: 'network', say: 'relay', about: '/remote/', needs: 'A helper for your server, not an app to watch with. It goes on a computer that can be reached from outside.' },
}

// Only what the project's own files name. No date and no promise.
export const PLANNED = [
  ['game', 'WittyPlay app', 'Your games on your own device, without a server.'],
  ['network', 'WittyMediaRemoteMedia', 'Connects folders on a NAS to your server as libraries.'],
]

/** A card for each standalone app, leading to its download page, then what is planned. */
export function appCards({ planned = true } = {}) {
  const { site } = ctx.d
  const card = ([key, a]) => `<article class="card app-card" id="${key}">
      ${LOGOS.has(key) ? `<img class="app-logo" src="/images/brand/${key}.svg" alt="" width="56" height="56">` : `<span class="tile">${icon(a.icon)}</span>`}<h3>${esc(a.name)}</h3>
      <p>${esc(site.say[a.say])}</p>
      <p class="app-needs">${esc(a.needs)}</p>
      ${btn(`/download/${key}/`, `Get ${a.name}`, { kind: 'primary', iconName: 'download' })}
    </article>`
  const later = planned ? `<h3 class="center">Coming later</h3>
    <div class="app-grid">${PLANNED.map(([i, name, line]) => `<article class="card app-card planned"><span class="tile muted">${icon(i)}</span><h4>${esc(name)}</h4><p>${esc(line)}</p><span class="pill">Planned</span></article>`).join('')}</div>` : ''
  return `<div class="app-grid">${Object.entries(APPS).map(card).join('')}</div>${later}`
}

export const appsSection = () => `<section class="section" aria-labelledby="home-apps">
  <div class="wrap stack">
    <div class="section-head mid"><h2 id="home-apps">Standalone apps</h2><p class="muted">Separate downloads, beside the server and its client apps.</p></div>
    ${appCards({ planned: false })}
  </div>
</section>`
