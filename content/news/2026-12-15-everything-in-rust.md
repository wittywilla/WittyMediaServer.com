---
title: Everything moves to Rust
summary: The server, its modules and the apps are being rebuilt in one language, to start quickly, sit lightly on a modest computer and do more. Here is why, what is coming, and where it stands.
date: 2026-12-15
updated: 2026-12-26
art: rust-and-witty
artAlt: The Rust logo on the left, joined by a stream of light to the WittyMediaServer logo on the right, above the logos of WittyMediaClient, WittyMediaPlayer and WittyReader.
artAI: Claude Opus 5.6
artCredit: The Rust logo belongs to the [Rust Foundation](https://rustfoundation.org/policy/rust-trademark-policy) and is used under CC BY, shown here in a light color. The Rust Foundation is not affiliated with WittyMediaServer and doesn't endorse it.
---

WittyMediaServer is being rebuilt from the ground up. The server, every module, the tools for making modules and the apps are all moving to **Rust**. It is the biggest piece of work the project has taken on. It isn't finished, and there is **no release date**, but this is what it's for.

![Home in the testing version: a large featured picture above a row of recently added films](/images/next/shots/home.webp)

## Why Rust

**WittyMediaServer 0.9.5-alpha**, the version you can download today, is a server written in Go, with a desktop app built on Electron and separate apps for Apple and Android devices. It works, but it grew in several directions at once.

Rust suits a program that sits in your home for months at a time. It compiles to native code with no runtime to carry around, it gives close control over memory, and it catches whole families of mistakes before the program ever runs. The new version has no Go and no Electron.

## One codebase

- **One language from end to end.** The server, the modules and the apps can share the same code instead of each solving the same problem again.
- **One set of screens.** The aim is that a page looks and works the same everywhere, with a remote, a controller, touch, a keyboard or a screen reader.
- **One kit for modules.** Ours are built with the same tools anyone else would use, and a module can also work inside an app of its own, with no server at all.

## Speed and modest hardware

These are **goals**, and they are high on the list. We want the server to start quickly, pages to appear without a wait, and very little to happen when nobody is using it. An old PC or a small box in a cupboard should be enough to serve a home. We'll say how close it comes once it has been measured on real machines.

## What's being built

Everything today's version does is meant to carry over, and if something is missing from the first alpha, its release notes will say so. On top of that, this is in the works. None of it is finished.

- **Special features in one place,** with trailers, interviews and deleted scenes beside their film or show, your own files or free ones you choose to fetch.
- **Away from home with less fuss.** The aim is that most people set nothing up, and that running a WittyRelay of your own is easy for those who do.
- **One media toolkit, built to play as much as possible,** including unusual formats, and coming inside the download.
- **Setup that brings you across.** It is being given a way to import your libraries, people and what you've watched from today's version. Passwords, module data, channels and recordings won't come over, so keep a backup.

## New modules and worlds

![The testing version's Modules page, listing installed modules with their versions and switches](/images/next/shots/module-store.webp)

Modules are being rebuilt one by one as projects of their own. The store shows what each one asks to do, and you agree to it when you install it. Some new ideas are coming with them:

- **WittyTube,** a video site of your own, with looks from the years you remember.
- **Verticals,** for your own short upright videos.
- **Full-screen worlds,** where a module such as WittyPlay can take over the whole screen with menus made for games.
- **A physical TV in virtual reality,** with a set and a remote from the era you pick.

![The testing version's Music page, with recently played albums and mixes by genre](/images/next/shots/music.webp)

*Pictures from the testing branch, showing openly licensed media. The app is still changing.*

## Security

Security is being designed in, not added afterwards. Modules are meant to run closed off and reach only what you agreed to. Sign-in and parental limits are meant to stay shut when something goes wrong. Encrypted media is still refused. The project's rule is that the security checks for each system must pass before a build for it goes out.

## Where it stands

- **Server:** written anew in Rust, with no Go code left on the work branch. It still has to pass its checks on each system.
- **Modules:** being rebuilt and tried.
- **Apps:** WittyMediaClient is being rebuilt as one native app for computers, phones, tablets, TVs, Apple devices and VR headsets. They won't all be ready at the same moment, and none is finished.
- **WittyRelay and WittyTube:** in progress.

## How it will reach you

The project has five channels. A build moves up one step at a time.

| Channel | What it is |
|---|---|
| Testing | Major work in progress. Things may be unfinished or faulty, and the notes say which. |
| Nightly | The same work, once it has been tested and known not to break the server. |
| Alpha | A steadier nightly, released at set milestones. Keep backups. |
| Beta | A big, solid milestone. Not open yet. |
| Stable | Rock solid. Not open yet, and not for a while. |

**Nothing from Testing or Nightly has been published yet.** The first builds are planned for Windows, macOS on Apple chips, Linux and Docker, with other systems joining once somebody has run them there. Test builds will be named by their date. **0.10.0-alpha** comes later, after nightlies have held up for a while.

## What to do now

Keep using 0.9.5-alpha. It stays available while the new version is being built. Before any upgrade, back up your data folder.

[Get today’s version](/download/server-client/).
