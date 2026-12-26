# Modules reference

For people who make modules. This is a short map. The full documentation is in the [WittyMediaSDK](https://github.com/wittywilla/WittyMediaSDK) repository, and where it and the code differ, the code is right.

**In progress:** module API 7 and its documentation are still being written and can change.

## What a module is

A project of its own. `witty.json` at its root says what it is and what it asks for. It can have:

- **programs** of its own, which the server starts and stops
- **routes**, its own API, each saying who may call it
- **screens**, which the apps draw natively
- **views**, web pages shown in a frame

## Get started

You need Rust 1.100 or newer.

```bash
cargo install --locked --git https://github.com/wittywilla/WittyMediaSDK witty-cli
witty new hello -t service
```

| Command | What it does |
|---|---|
| `witty new` | Makes a module from a template |
| `witty check` | Checks its files and lists every problem |
| `witty test` | Runs it in a test host |
| `witty dev`, `witty studio` | Runs it while you work on it |
| `witty keygen`, `witty pack`, `witty sign` | Makes a key, builds a package, signs it |

## Names and versions

- The **id** is a lowercase letter followed by 1 to 63 lowercase letters and digits. It never changes.
- `api` is the lowest module API the module needs, such as `7`. `server` is the range of server versions it runs on.
- `status` is `stable`, `beta`, `experimental` or `incomplete`. The last two need a note, and an administrator has to agree to install them.

## Where a module can add things

Menus, pages, settings, item actions, home rows, player controls, background jobs, API routes and features shared with other modules. Every module uses the same ones.

## How it talks to the server

HTTP with JSON over a local socket. A call made for a person can do no more than both that person and the module may.

## Permissions and limits

A module gets nothing it doesn't ask for, and gives a reason for each permission. The administrator reads it and can refuse. Programs run in a sandbox. What the sandbox can hold differs between systems.

## Releasing

A release is a signed `.wmod` package for each system. `witty new` adds workflows that check, build, sign and publish it. A store lists releases in a catalog signed with the store's own key. A publisher can take a version back.
