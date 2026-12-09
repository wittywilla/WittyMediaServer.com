---
title: Alpha, beta and stable: three channels for every project
summary: After WittyMediaServer 0.9.5-alpha, every project moves to three release channels, and nightly builds are coming very soon. Alpha is the newest work, beta is for testers, stable is what we recommend, and the module store lets each server choose which one it follows.
date: 2026-12-09
image: module-store
---

Until now there has been one stream of releases for each project, and every one of them is an alpha. That has served while everything changed quickly, but it leaves no way to choose between the newest work and something steadier. After the next release, **0.9.5-alpha**, that changes for every project: the server, the apps, WittyPlay, WittyReader, WittyMediaPlayer and every module.

**Three channels.** Each project gets three long-lived branches:

- **Alpha** is where all new work lands, and it builds **every night**.
- **Beta** is an alpha that's ready to recommend to testers. It moves when an alpha is promoted.
- **Stable** is what we'd recommend to anyone. It moves only at a stable release.

**Nightly builds, very soon.** Every alpha branch will build each night, and each project's newest nightly will be on one rolling pre-release, always up to date. You'll be able to try the newest work the morning after it's written, without waiting for a release. There's no fixed date yet, but it's very soon: nightlies start with the move to the new channels. A nightly is the newest and least tried build there is, so it's for trying things out and reporting what you find, not for the server your household relies on.

**Where everything starts.** Every project starts in alpha, the server included, and stays on its current numbers: the server carries on with **0.9.x**. None is ready to be called beta yet. Getting there is the goal, and when a project gets there, it'll say so.

**Modules too.** Every module follows the same three channels. The module store reads all three, and each server chooses which one it follows: alpha for the newest modules, stable for the steadiest.

**Tidier repositories.** Along the way, each repository is cleared of old branches that have already been merged, so what's left is the three channels and the work in progress.

**When.** Right after 0.9.5-alpha. Nothing changes before then, and your server keeps updating as it does today. Until stable releases exist, alpha remains the way to run WittyMediaServer, so keep backups of your data folder before you upgrade.
