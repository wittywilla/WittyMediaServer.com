# Documentation inside every app

Status: **designed, not built.** The website comes first. This is for every app and module WittyMediaServer ships.

## The rule

Every app we ship carries its own documentation, for exactly the version it is. It opens without an internet connection, and it is easy to find.

## What a person gets

- **Help** is in the same place in every app: in the main menu, and in Settings. On a computer, F1 opens it too. On a TV it is reached with the remote alone.
- It opens at the page for the screen they are on, when there is one.
- It looks like the app: its theme, its text size, its language when there is a translation, and English when there isn't.
- Search works across everything that is installed. A module's guides show up in the server's and the client apps' Help when the module is installed, and go when it is removed.
- "Read this on the website" is an extra link, never the only way.
- An old version, or one in Testing, Nightly or Alpha, says the same as the website does about bugs and fixes.

## How it is made

1. **One source.** The Markdown in the app's own repository (`docs/`) is the only copy anybody edits. The website and the app are both made from it, so they can't disagree.
2. **Packed at build time.** Each release carries the finished pages, their pictures and a small search index, as one compressed file. Nothing is fetched while the app runs.
3. **A module brings its own.** Its package has the same file, named in its manifest. The server lists it and serves it: it needs no code for any one module.
4. **The same reader everywhere.** Client apps draw the pages with the shared interface, so they look the same on every platform and work with a remote, a controller, a keyboard, touch and a screen reader.
5. **Command-line programs**, such as the relay, print theirs with a `help` command, and show it on their admin page when they have one.

## Limits

- It has to stay light on weak computers: pages are unpacked one at a time, and pictures are small.
- Only pictures we may share. The licence check the website does is done for the packages too.
- No tracking of what is read or searched for.

## Done means

- A release can't be made without its documentation: the build stops when the file is missing, a link in it is broken, or it was made from another version.
- Every app opens its Help with the network off.
- `content/docs-apps.json` has no app marked `none` that has been released.

## Still to decide

- Whether the client apps keep the documentation of a server they are connected to, for when that server is off.
