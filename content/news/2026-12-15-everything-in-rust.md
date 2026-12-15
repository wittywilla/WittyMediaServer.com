---
title: 0.10.0-alpha: everything moves to Rust
summary: The next big release rebuilds the whole project in Rust: a new server, every module, the module and page SDKs, and WittyMediaClient as one native app for every device, with no Electron. Here's what changes, why, and what it will do for your server.
date: 2026-12-15
---

**WittyMediaServer 0.9.5-alpha** will be the last release of today's code: a server written in Go, a desktop app built on Electron, and separate Swift and Kotlin apps for Apple and Android devices. After it comes **0.10.0-alpha**, one big release that rebuilds all of it in **Rust**: the server, every module, the tools for making modules, and every app.

It's the biggest change the project has made. This article explains what's in it, how it fits the goals for 0.10.0-alpha, and what it should do for you.

## The goals, and why Rust now

0.10.0-alpha is the release that makes [modules carry everything they need](/news/modules-that-own-everything/). It has three aims, in this order:

1. **A platform for modules from anyone.** A module system that's robust, safe for other people's code, and the same for every module, with an SDK good enough that someone outside the project can make a module without asking us anything.
2. **Every module out of the server.** The server keeps only what every module shares, and nothing that belongs to one module.
3. **Modules as their own apps.** Any module can be packaged as an app of its own, because the server is just one host for modules.

Reaching those means writing nearly everything again anyway: the module system, every module as it moves out, and the apps, which are rebuilt to draw what modules describe. So rather than rebuild it all now and rewrite it in another language later, we're writing it once, in **Rust**, the language we want to keep. Rust isn't the goal on its own. It's the best way we know to build a platform that's safe for other people's code, light enough for modest hardware, and the same on every device.

**What's changed since the modules article.** That article planned to move modules out one at a time, keeping today's apps working along the way. The plan has grown: everything now lands together, in one release. A server built on the new module system can't run today's modules, and the apps are rebuilt alongside it, so the server, the modules and the apps all switch at once. WittyTV is still first: once WittyPlay and a template module have proved the new way works, WittyTV is the main line of work, and the smaller modules move alongside it.

## What's in 0.10.0-alpha

- **A new server, in Rust.** Written fresh to the new design, not translated line by line from the Go server. It does the job the server does today, with your libraries, playback, streaming and the transcoder, and serves the apps and the web app. Encrypted media is still refused: those guards stay in the server, and get stronger, not weaker.
- **Every module, in Rust, outside the server.** Each module is rewritten as it moves into its own project. The server keeps only what every module shares: accounts, libraries, playback, the transcoder, the guards and the module store. It holds nothing that only one module uses.
- **A rebuilt, open module system.** Module API 7: one way in for every module, ours or anyone's, with documented places to add to, features modules can share, permissions you agree to when you install a module, and a supervisor that keeps an eye on each one.
- **A module SDK.** A command-line tool, `witty`, that makes, checks, tests, builds, signs and publishes a module, and **Studio**, a simple app that does the same with buttons. Both are Rust, and Studio is built with the same toolkit as the new WittyMediaClient, not Electron.
- **An SDK for server-driven pages.** Modules describe their pages, menus and settings, and every app draws them. The SDK checks those descriptions, including accessibility and TV remote rules, and previews them on a phone, tablet, TV and desktop.
- **Modules that can be their own apps.** The server becomes one host for modules among others, so a module can also be packaged as an app of its own. WittyPlay and WittyTV go first, as desktop apps.
- **WittyMediaClient, rebuilt as one native app.** One Rust app for Windows, macOS, Linux, FreeBSD, KDE Plasma Bigscreen, Android, Android TV, iPhone, iPad and Apple TV. It replaces the Electron desktop app and the separate Swift and Kotlin apps.
- **The web app stays.** You'll still be able to open your server in any browser, with nothing to install.

## The benefits

### Safer, especially with modules from anyone

The module system is opening up to modules made by anyone, not just us. That makes the server's own code, and the code it runs for modules, the part that has to be hardest to break.

Rust is **memory safe** without a garbage collector. A whole family of bugs, the kind behind many serious security holes in software that parses files and network traffic, can't be written in ordinary Rust code: reading or writing past the end of a buffer, using memory after it's been freed, and two threads changing the same data at once. Go is already a safe language in most of these ways, so the server isn't leaving something unsafe behind. What Rust adds is that the compiler checks it all, data races included, everywhere in the code, and does it with no garbage collector at all. A media server reads a lot of files from a lot of places, and that's where those checks earn their keep.

### A stronger sandbox for modules

Alongside the rewrite, the module system is rebuilt around **least privilege**:

- **Permissions you agree to.** A module says what it needs, such as your library, the network or the tuner, and you see and agree to that list when you install it.
- **Narrow keys.** Each module gets its own key with only the access it asked for. A module never sees anyone's sign-in.
- **A sandbox from the operating system.** Each module runs in its own process, fenced in by the operating system's own sandbox on Linux, macOS and Windows, built from the permissions you agreed to. A module without the network permission can't open a connection at all, and one that has it can reach only the sites it named.
- **A supervisor.** The server watches every module's processes: health checks, restarts, protection against a module that keeps crashing, and limits on the memory and processor time each one can use.
- **Pages kept apart.** A module's custom pages run separated from the app, and most modules won't need custom pages at all: they describe their pages, and the app draws them.

Rust doesn't make a sandbox on its own, but it lets the server be the strict, careful gatekeeper that a sandbox needs.

### Fast and light on modest hardware

Plenty of people run their server on a Raspberry Pi, a NAS or an old PC in a cupboard. Rust compiles to native code and uses memory only as it needs it, with **no garbage collector** to pause the server while it cleans up. While someone is watching, the server's work is in moving data, transcoding and keeping a stream fed on time, and pauses there are what turn into stutters.

The aim is a server that starts quickly, sits idle using very little memory, and keeps every stream smooth on low-end hardware. We'll measure it on real hardware and publish the numbers once we have them, rather than promise any now.

### Many viewers at once

A household server streams to several screens while it scans libraries, fetches artwork, records live TV and transcodes. Rust's checks for **safe concurrency** mean the compiler rejects code where two tasks could tread on each other's data. That lets the server use every core of your machine for transcoding and streaming, without the rare, hard-to-find bugs that appear only when several things happen at once.

### One native app, not a browser in a box

The desktop app today is Electron, which means a whole web browser ships inside it. The new WittyMediaClient is a **native app** that draws its own screens. What that's for:

- **Quicker to open,** with less to load first.
- **Less memory,** without a browser running in the background.
- **A smaller download** and a smaller install.
- **The same look on every device, by construction.** One app draws every screen, so a page looks and works the same on a phone, a TV and a desktop. Today it takes three apps, in three languages, kept in step by hand.

### One code base, so everything reaches every device at once

Today a fix to the Android app is a different piece of work from the same fix on Apple devices or on the desktop. With one app for every device, a feature or a fix is written once and reaches every device in the same release. TV remotes, game controllers, touch, mouse and keyboard all go through the same app, and so do screen readers and the rest of accessibility.

### Easy to install, package and sign

A Rust program builds into a **single self-contained file** that needs nothing else installed: no runtime, no browser engine, no separate libraries to match up. That makes the server simpler to install by hand, and simpler to package for app stores, Linux packages and installers, and to sign, so your computer knows where it came from.

### Fewer bugs before they reach you

Rust's compiler is strict. Code that might use a value that isn't there, forget an error, or miss a case simply doesn't build. Whole classes of bugs are caught **when the code is written**, not when you're halfway through a film. Together with tests that every module must pass, that should make each alpha more dependable than the last.

### Making modules is easier, and modules can stand alone

With the SDK, making a module is the same for everyone: `witty new` starts one from a template, `witty dev` runs it with changes showing as you make them, `witty check` and `witty test` say what's wrong in plain words, and `witty publish` sends it to the store. Studio does the same for people who'd rather click. A developer site, built from the same schemas, will document every place a module can add to and every page component, and anyone will be able to publish modules to the store with their own developer key, under written review rules. Modules follow one documented contract that doesn't depend on Rust, so other languages stay possible later. And because the server is just one host of that contract, a module can become an **app of its own**, for people who want just that one thing.

## What it means for you

- **0.9.5-alpha comes first.** Until 0.10.0-alpha is out, your server keeps updating as it does today.
- **It's one break, all at once.** WittyMediaServer is in alpha, so there's no backwards compatibility: a 0.10.0-alpha server runs only modules made for module API 7, and the apps are rebuilt to match. The server, the modules, the store and the apps all move to the new way in the same release, so nothing is left half on the old way. Before it ships, we'll say plainly what carries over from a 0.9.x server and what you'll need to set up again.
- **Back up your data folder** before you upgrade, as with any alpha.
- **After it,** the 0.10.1-alpha releases and on bring other features, built on the new foundations, and each module releases from its own project on its own schedule.

## When

This is a long piece of work, and there's **no date** for 0.10.0-alpha. It ships when it's ready: when nothing of any module is left in the server, every one of our modules is on the new system and in the store, WittyPlay and WittyTV build as apps of their own, every app draws module pages the same way, and someone outside the project has made a working module from the SDK's documents alone.

You won't have to wait for it to see it, though. After 0.9.5-alpha, every project moves to [alpha, beta and stable channels](/news/alpha-beta-and-stable/). Once the `alpha` branch exists, it's where 0.10.0-alpha is built, and it builds **every night**. A nightly is the newest and least tried build there is, so it's for following along and telling us what you find, not for the server your household relies on.
