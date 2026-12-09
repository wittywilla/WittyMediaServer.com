---
title: Modules that carry everything they need
summary: The next big piece of work makes modules truly modular. Each module will carry its own pages, settings and data, the server will offer named places for any module to add to, and anyone will be able to build a module the same way we do. WittyTV goes first.
date: 2026-12-09
image: wittytv-guide
---

Modules are how WittyMediaServer grows: discs, games, live TV, books and more are added from the store while the server keeps running. But today, too much of what makes a module work is built into the server itself. **WittyTV** is the largest example: much of its code still lives in the server, so fixing a channel or the guide can mean waiting for a server release. That isn't how it should be, and it's the next big piece of work.

**A module carries everything.** Its pages, its settings, its data, its background work and its own API all come with the module. The server offers a small set of general services every module can use, such as storage, the library, playback, background jobs and settings, and holds nothing that only one module uses. A module update from the store is all it takes to change or fix a module.

**Places to add to.** The server will offer named places any module can add to: menus and menu items, pages and navigation, settings sections, actions on a title, rows on Home, controls in the player, background jobs and API routes. Each is documented, and a module that needs somewhere new gets a new place everyone can use, rather than something made only for it.

**Features modules share.** A module can offer a feature for other modules to use, such as a channel guide, a picture-in-picture player or a credits finder, under a declared name and version. Another module can depend on it, through the server, without reaching inside the first one.

**The same for everyone.** Our modules use the same public module API and the same manifest as anyone else's, with no private shortcuts. Where two of our modules do the same thing in different ways today, they'll be brought to one way. The WittyModule kit will document every extension point, with a template module that uses them, so building your own module is as straightforward as building one of ours.

**In every app.** The same goes for WittyMediaClient on every platform. A module's pages, menus, settings and actions are described by the server and drawn by each app, the same way everywhere, so a new module reaches every app without anyone having to update the apps. An app that's too old for a module says so, rather than breaking.

**The order of work.** First, list what our own modules need from the server, and turn that into general places to add to and shared features. Then move one module at a time, starting with WittyTV, keeping every app working throughout. It starts after 0.9.5-alpha, on the new [alpha channel](/news/alpha-beta-and-stable/).
