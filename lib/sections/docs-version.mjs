// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Which guides of the published release (docs/*.md on GitHub) and of the testing version
// (content/docs-next) are for the same job. lib/docs-apps.mjs has the version picker.

export const releaseName = (d) => d.latest?.server?.version || 'published release'

// A release guide's file, and the testing page for the same job. Where two share one, the first is the way back.
export const PAIRS = [
  ['INSTALL', 'install'], ['FIRST-TIME-SETUP', 'first-setup'], ['LIBRARIES', 'add-media'], ['DVD', 'discs'], ['BLURAY', 'discs'],
  ['GAMES', 'games'], ['REMOTE', 'away-from-home'], ['BACKUP', 'backups'], ['TROUBLESHOOTING', 'troubleshooting'], ['MODULES-API5', 'modules-reference'],
]
