# Release channels: alpha, beta and stable

This is the next major project plan, as of 2026-12-09. It covers the website, alongside WittyMediaServer, its apps,
WittyPlay, the website and every module. Read it before you make a branch, a release or a version.

## Where WittyMediaServer.com stands

- For now this repository is **one site**, wittymediaserver.com. It carries the project page for this plan too.
- Every project is in **alpha**. None is ready to be recommended as a beta yet; getting there is the goal.
- The plan below starts after WittyMediaServer's next release, 0.9.5-alpha. Until then, nothing here changes.

## One site

There is one site, on one address. Release channels are not separate sites or subdomains. `/download/` gives the
recommended version, and `/download/stable/`, `/download/beta/`, `/download/alpha/`, `/download/nightly/` and
`/download/testing/` show each channel. A channel is told from a release's tag (`lib/channels.mjs`). The site has no
version numbers of its own.

## The three branches

Every repository ends up with exactly three long-lived branches:

| Branch | What it is | When it moves | Release channel |
|---|---|---|---|
| `alpha` | Where all work lands. Builds every night. | Every merged pull request | Nightly, Alpha |
| `beta` | Ready to recommend to testers | When an alpha is promoted | Beta |
| `master` | Stable | Only at a stable release | Stable |

- The default branch is `main` now. Whether it's renamed `master` to match WittyMediaServer is still to be decided; until then, read `master` in this file as this repository's stable branch.
- Pull requests go to `alpha`. The site isn't tagged.

## Clearing out old branches

After that release, in this repository:

1. Delete every branch already merged into `alpha` or `master`.
2. Keep branches with an open pull request.
3. List the remaining unmerged branches, and delete them only once that's agreed. Deleting them loses work.

## Nightly builds

- `alpha` builds each night, from the scheduled workflow the WittyModule kit provides.
- Nightlies go to one rolling **nightly** pre-release. They never push a `v*` tag: only the Release workflow does
  that.

## Rules that still apply

- Releases, merges and pushes to `beta` or `master` need an explicit go-ahead.
- No backwards compatibility in alpha: move, don't copy, and update everything that uses the old way.
- Never name copyrighted media in issues, pull requests, commits, docs or code, and never commit screenshots
  of it.
- Tests never play sound on the computer they run on: browsers start muted, and the web dev server runs with
  `VITE_MUTE_ALL=1`.
