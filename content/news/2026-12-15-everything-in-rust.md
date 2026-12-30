---
title: Everything moves to Rust
summary: The server, its modules and the apps are being rebuilt in one language, to start quickly, sit lightly on a modest computer and do more. Here is why, what is coming, and where it stands.
date: 2026-12-15
updated: 2026-12-30
art: rust-and-witty
artAlt: The Rust logo on the left, joined by a stream of light to the WittyMediaServer logo on the right, above the logos of WittyMediaClient, WittyMediaPlayer and WittyReader.
artAI: Claude Opus 5.6
artCredit: The Rust logo belongs to the [Rust Foundation](https://rustfoundation.org/policy/rust-trademark-policy) and is used under CC BY, shown here in a light color. The Rust Foundation is not affiliated with WittyMediaServer and doesn't endorse it.
contents: true
---

WittyMediaServer is being rebuilt from the ground up. The server, every module, the tools for making modules and the apps are all moving to **Rust**. It is the biggest piece of work the project has taken on. It isn't finished, and there is **no release date**, but this is what it's for.

:::short
- **Why:** one language and one set of screens, a quick start, and an old PC should be enough.
- **What's new:** special features, daily mixes, tools for families, a way across from today's version, and more.
- **Where it stands:** the Go code is gone. Most of the new code is written, and much of it still has to be tested. Nothing has been published yet.
- **What to do now:** keep using 0.9.5-alpha.
:::

:::stats
- 0 | Go files left on the testing branches of our 24 public server, app and module repositories
- 3,796 | Rust files in their place
- 5 | release channels, so you choose how early you want it
:::

*Counted on December 30, 2026.*

:::picture wide
![Home in the testing version: a large featured picture above a row of recently added films](/images/next/shots/home.webp)
Home in the testing version.
:::

## Why Rust

**WittyMediaServer 0.9.5-alpha**, the version you can download today, is a server written in Go, with a desktop app built on Electron and separate apps for Apple and Android devices. It works, but it grew in several directions at once.

:::compare
- . | Today | New
- Server | Go | Rust
- Desktop app | Built on Electron | Native, no Electron
- Phones and TVs | Separate Apple and Android apps | The same app as the desktop
- Modules | Partly inside the server | Projects of their own
:::

Rust suits a program that sits in your home for months at a time.

:::cards
- Nothing extra to carry | It compiles to native code with no runtime to carry around.
- Close control | It gives close control over memory.
- Fewer mistakes | It catches whole families of mistakes before the program ever runs.
:::

The new version has no Go and no Electron.

### One codebase

:::cards
- One language from end to end | The server, the modules and the apps can share the same code instead of each solving the same problem again.
- One set of screens | The aim is that a page looks and works the same everywhere, with a remote, a controller, touch, a keyboard or a screen reader.
- One kit for modules | Ours are built with the same tools anyone else would use, and a module can also work inside an app of its own, with no server at all.
:::

### Speed and modest hardware

These are **goals**, and they are high on the list. We want the server to start quickly, pages to appear without a wait, and very little to happen when nobody is using it. An old PC or a small box in a cupboard should be enough to serve a home.

So the new server has limits written down, and a check that tries it on **one processor core with 256 MB of memory**:

:::stats
- 0.5 s | the most it may take to start
- 8 MB | the most memory of its own it may hold while nobody uses it
- 0.5% | the most of that one core it may use while idle
:::

Going over an idle limit fails the check, and a slow start sets off a warning. These are limits we set, not a promise for your computer. We'll say how close it comes once it has been measured on real machines.

## What's being built

Everything today's version does is meant to carry over, and if something is missing from the first alpha, its release notes will say so. On top of that, this is in the works. None of it is finished.

:::cards two
- Special features in one place | Trailers, interviews and deleted scenes beside their film or show, your own files or free ones you choose to fetch.
- Away from home with less fuss | The aim is that most people set nothing up, and that running a WittyRelay of your own is easy for those who do.
- One media toolkit, built to play as much as possible | It includes unusual formats, and comes inside the download.
- Setup that brings you across | It is being given a way to import your libraries, people and what you've watched from today's version.
:::

:::warning Keep a backup
Passwords, module data, channels and recordings won't come over, so keep a backup.
:::

### New since we first wrote this

These are in the code on the testing branch now. They're built, but not released, and they can still change.

#### Films and TV

:::picture wide
![A TV show’s page in the testing version, with its picture, plot, seasons and episodes](/images/next/shots/tv-show-page.webp)
A show's page in the testing version.
:::

- **One movie, several versions.** Keep the same movie in two qualities and list it once. Each device plays the file that suits it.
- **What comes next.** A show's page lists the episodes still to come. Administrators also see the ones missing from the library.
- **Your own watch order.** Put a collection in the order its story is told, across films and shows.
- **Lights down.** A smart home hub can hear when a film starts, pauses or stops. The title and the person aren't sent.

#### Music and books

:::picture wide
![The testing version's Music page, with recently played albums and mixes by genre](/images/next/shots/music.webp)
Pictures from the testing branch, showing openly licensed media. The app is still changing.
:::

- **Daily mixes.** Up to three a day for each person, made at night on your own server from what they play.
- **Tidy music.** It finds split albums and artists written two ways, says what it would change, and lets you undo it.
- **Karaoke, ready ahead.** Pick songs, and the server prepares them while nobody is playing anything.
- **Podcasts you follow.** New episodes appear by themselves.
- **Books read aloud,** with the page turning along.

#### Families

:::cards two
- "Can I watch this?" | A child asks for one film, show or book. A parent answers from their own device: once, today, or not now.
- "Five more minutes?" | A child whose screen time is over can ask for more. A parent gives 15, 30 or 60 minutes, or says not now.
:::

#### Getting set up

:::cards two
- Your language first | Setup opens on the choice of language, each one under its own name.
- A TV without typing | The TV shows a short code. Scan it with your phone, check that both show the same picture, and press OK.
:::

## New modules and worlds

Modules are being rebuilt one by one as projects of their own. The store shows what each one asks to do, and you agree to it when you install it.

:::picture wide
![The testing version's Modules page, listing installed modules with their versions and switches](/images/next/shots/module-store.webp)
The Modules page in the testing version.
:::

Some new ideas are coming with them:

:::cards two
- WittyTube | A video site of your own, with looks from the years you remember.
- Verticals | For your own short upright videos.
- Full-screen worlds | A module such as WittyPlay can take over the whole screen with menus made for games.
- A physical TV in virtual reality | A set and a remote from the era you pick.
:::

:::picture wide
![WittyPlay's games room in the testing version: a game ready to play, and the ones added recently](/images/next/shots/games.webp)
WittyPlay taking over the whole screen, with menus made for games.
:::

### Make your own

[WittyMediaSDK](https://github.com/wittywilla/WittyMediaSDK) is the new kit for making modules, and it's the one we use ourselves. The `witty` tool starts a module from a template, checks it, tests it and packs it. WittyStudio shows it running while you work. It's open source, and still changing.

## Security

Security is being designed in, not added afterwards.

- **Modules** are meant to run closed off and reach only what you agreed to. On Windows, macOS and Linux, each one's programs are built to run in a box of their own.
- **Sign-in and parental limits** are meant to stay shut when something goes wrong. An administrator can also require two-factor sign-in.
- **Encrypted media** is still refused.

The project's rule is that the security checks for each system must pass before a build for it goes out.

## Where it stands

:::cards two
- Server | Written anew in Rust, with no Go code left on the work branch. It still has to pass its checks on each system.
- Modules | Each has a repository of its own, with no Go code left. They're being rebuilt and tried.
- Apps | WittyMediaClient is being rebuilt as one native app for computers, phones, tablets, TVs, Apple devices and VR headsets. They won't all be ready at the same moment, and none is finished.
- WittyRelay and WittyTube | In progress.
:::

### The app, counted

We listed everything people can do in today's apps, and came to **279 things** the new app has to do as well. [The list is public](https://github.com/wittywilla/WittyMediaClient/blob/testing/docs/PARITY.md), and this is where it stands:

:::stats
- 9 | done
- 228 | built, not tested yet
- 31 | partly built
- 11 | not started
:::

So most of it is written, and most of the testing is still ahead.

### What the first builds must do

The first Testing and Nightly builds have [a public milestone](https://github.com/wittywilla/WittyMediaServer/milestone/11). One and the same version has to do all of this on Windows, macOS, Linux and Docker:

:::steps
- Install cleanly | It installs on a clean system, starts, updates with your data kept, and uninstalls.
- Leave your data alone | It never harms the data of an earlier version it's installed over.
- Play everything | It gets through setup, a library, a film, music, live TV, a disc, a game and a phone's browser.
- Survive a bad module | It keeps running when a module fails.
- Pass its checks | That means every automatic test and the security checklist.
- Last the night | It runs through a night without crashing or growing, on a small computer too.
:::

## How it will reach you

The project has five channels. A build moves up one step at a time.

:::steps
- Testing | Major work in progress. Things may be unfinished or faulty, and the notes say which.
- Nightly | The same work, once it has been tested and known not to break the server.
- Alpha | A steadier nightly, released at set milestones. Keep backups.
- Beta | A big, solid milestone. Not open yet.
- Stable | Rock solid. Not open yet, and not for a while.
:::

**Nothing from Testing or Nightly has been published yet.** The first builds are planned for Windows, macOS on Apple chips, Linux and Docker, with other systems joining once somebody has run them there. Test builds will be named by their date.

**0.10.0-alpha** comes later, after nightlies have held up for a while.

### What to do now

Keep using 0.9.5-alpha. It stays available while the new version is being built. Before any upgrade, back up your data folder.

[Get today’s version](/download/server-client/).
