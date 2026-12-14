---
title: About Ampchor, and what's inside it
summary: Ampchor is a paid media app that sold itself with 42 films, series, albums and games it doesn't own, ignored requests to stop, and then switched off our copy of its free app after we described the files it ships. Here's what happened, what anyone can see in the app, and why we think you should be careful.
date: 2026-12-10
pinned: true
button: Why you shouldn't trust AmpChor
---

People keep asking us about **Ampchor**, a closed-source media app for Mac, Windows, Linux and phones. Our home page makes 10 promises under "No catch. We checked. Twice." Below is each one, word for word, and then how Ampchor measures up against it. Where something is our opinion, we say so. Where it's something we saw ourselves, as it happened, we say that too. Everything else links to where you can see it.

## There will never be a WittyMediaServer Pro

> **Our promise.** No Pro. No Plus. No Premium, Ultimate or Founders’ Edition. Nobody here is quietly switching features off in the free version so a paid one looks better. If the server can do it, you can do it, today and every day after.

**Ampchor:** sells **Ampchor Pro**, at $99, or $49.50 in its launch sale. It's billed as "Lifetime. No subscription.", and the [terms](https://ampchor.com/terms) explain what lifetime means: Pro lasts "for as long as Ampchor exists". What Pro holds back from the free app is the next promise but one.

## No DRM. No kill switch.

> **Our promise.** WittyMediaServer has no activation, no licence check and no account with us. No one, including us, can switch off your server, lock you out of it, or limit what it does because they don’t like how you use it. The one thing that ever reaches a server from outside is a signed security notice: a module’s publisher can withdraw a version with a security flaw, so it stops running until you update it. That’s in the open-source code too, and it never decides what you may watch or do. [The licence that guarantees it](https://github.com/wittywilla/WittyMediaServer/blob/master/LICENSE)

**Ampchor:** turned ours off. Since then, our copy of Ampchor's *free* app opens to one message: "This copy of Ampchor has been turned off." There's a Quit button and nothing else.

![Ampchor's free app, opening to "This copy of Ampchor has been turned off." and a Quit button](/images/news/about-ampchor/turned-off.webp)

*Our copy of Ampchor's free app, as it opens now.*

The free version has no account and no sign-up, yet Ampchor can still turn it off from afar. In our view that's the real lesson: if you annoy the company, your "free" app, and your way into your own library, can stop working. Ampchor Pro is sold "for as long as Ampchor exists", on the same terms.

**And if you complain.** We saw this ourselves, as it happened: comments on Ampchor's social media from people describing security problems they'd had with the app, deleted shortly after they were posted. To us it looks like Ampchor deals with criticism by removing it rather than answering it. If you've had a problem with Ampchor, keep a copy of what you wrote.

## Our own work, with receipts

> **Our promise.** Every line of WittyMediaServer’s own code was written for WittyMediaServer, and its whole history is public: every change, with its date, its author and what came before it. When you know how to build something better, you don’t need to borrow anyone’s homework. And when anyone wonders, the answer is a link, not a social media post. [Every change, from the first commit](https://github.com/wittywilla/WittyMediaServer/commits/master)

**Ampchor:** presented its PlayStation 2 emulator as its own. That emulator was **Play!**, written by Jean-Philip Desjardins since 2006 and already available as a libretro core. Ampchor's own licence notice says so: "Built from Ampchor's fork of Play!", from "the version libretro's buildbot ships". Ampchor made a few changes. That doesn't make someone else's emulator in-house. Since 6 November Play! is "retired", and Ampchor ships another project's emulator instead: libretro's LRPS2, from the PCSX2 team, with "three commits on top".

## Nothing behind a paywall

> **Our promise.** Every feature is in the download, for everyone. No “unlock this for a small monthly fee”, no greyed-out buttons, and no subscription lurking behind a “coming soon”. Your media, your server, your features. Wild concept.

**Ampchor:** keeps the free app at home. Pro is what lets you watch "your movies, shows, AmpTV and games away from home", "share with friends and family" and use "unlimited devices". Your own films, on your own phone, outside your own house: that's the part you pay for. The promise below, about remote access, shows how little stands in the way.

## No waitlist, no velvet rope

> **Our promise.** It’s an alpha, and anyone can download it right now. No invite codes, no sign-up form, no queue, and no being made to feel special for the privilege of testing someone’s software for free.

**Ampchor:** had a waitlist and a "private beta", with "Join the waitlist" twice on its home page. Its [Patreon](https://www.patreon.com/cw/Ampchor), started about a year ago, charges members for a "fast track" into that beta: pay, and you skip the queue to test its software. The Patreon link sat at the top of every page of the old site, right above the borrowed artwork further down this article. So Ampchor has been taking money, with other people's work as its shop window, for far longer than one sale.

## Open since the first commit

> **Our promise.** Open source from the very first commit. Not “open source soon”. Not “source available”. Not “open once we’ve worked out how to charge for it”. It started under permissive licences (MIT, then Apache-2.0), and for 0.8.0-alpha it moved to copyleft, so it stays open for good: the server and its modules under AGPL-3.0-or-later, and the apps under GPL-3.0-or-later. All of it, from the first line. [Read every line](https://github.com/wittywilla/WittyMediaServer)

**Ampchor:** is closed source. Its own licence notice says so: "Ampchor itself is proprietary". So we did the one thing anyone can do with a closed app: looked at the files it puts on your computer. A Mac app is a folder. Right-click it, choose **Show Package Contents**, and you can see every file it puts on your computer: no tools, no decompiling, nothing taken apart. That's all we did. Inside Ampchor 1.0.58 for Mac you'll find:

- A copy of **Electron**, with a complete **Next.js** website and its web server in `Resources/standalone`. More on that under the last promise.
- Licence notices, in a file Ampchor wrote itself: `Resources/THIRD_PARTY_LICENSES.md`.
- A file named `tmdb-key.json` holding Ampchor's key for The Movie Database's API, readable by anyone who opens the folder.
- An `Info.plist` that turns off macOS App Transport Security for every connection (`NSAllowsArbitraryLoads`), not only the app's own local server.

Reading the files a company gives you is not reverse engineering. Ampchor's [terms](https://ampchor.com/terms) now say "do not reverse-engineer, decompile, disassemble", but they're dated **30 November 2026**. We read the earlier terms ourselves, and they said nothing about it. The clause was added after we said publicly what's in the app.

## Built in the open, tools included

> **Our promise.** Every library and tool it’s made with is listed, with its licence and the people who wrote it. Standing on the shoulders of giants is fine. Pretending the shoulders are yours isn’t. [Every third-party licence](https://github.com/wittywilla/WittyMediaServer/blob/master/THIRD_PARTY_LICENSES.md)

**Ampchor:** its licence notice ends: "If a component is missing, contact Ampchor and it will be added." Some are missing. Version 1.0.58 for Mac ships these, and none of them is named in that notice or comes with its licence:

- **Squirrel.framework** (Squirrel.Mac, the updater Electron uses on macOS), **Mantle.framework** and **ReactiveObjC.framework**, in `Contents/Frameworks`. All three are under the MIT licence, which asks for its copyright notice to go with every copy.
- **@napi-rs/canvas**, with Google's **Skia** graphics library (BSD-3-Clause) inside, in `app.asar.unpacked`.
- npm packages inside `app.asar` that aren't in the notice's list, among them **castv2-client**, **mp4box**, **localforage** and **protobufjs**.

The Windows installer, version 1.0.70, lists those npm packages now. It still doesn't name **Skia**, or `elevate.exe`, the helper from electron-builder (MIT) that it puts in `resources`.

## Licences and credits, actually done

> **Our promise.** Every screenshot shows only openly licensed or public-domain media, and every work in it is credited with its licence. It turns out a media server can look great without borrowing anyone’s film posters. Who knew. [Every picture’s credits](/credits/)

**Ampchor:** its slogan is "Your media, your rules." Its own marketing was built on other people's media, under nobody's rules. Its [old website](https://archive.ph/MgaLz), with a Pro upgrade and a Patreon at the top of every page, showed the app full of films, series, albums, games and books that Ampchor doesn't own. We count **42 commercial works from more than 25 studios, networks, record labels and publishers**, among them Disney, Warner Bros., Netflix, HBO, Universal, Sony, Lionsgate and Nintendo. On top of that come three TV networks' logos and a stranger's video. Ampchor has never said it had permission to use any of them, and we don't believe it did.

Below, picture by picture, is everything we could identify. Each work is named with the studio, network, label or publisher best known for it. The rights may sit with others too, but they don't sit with Ampchor. We've left out two things that look openly licensed, a century-old novel's cover and an open movie project, so the list is only work Ampchor had no right to use.

*A note on these pictures: we own no rights in any of the artwork, logos or video in them. They belong to their owners. We include them because this is news reporting and criticism, and the pictures are the evidence: they show what Ampchor used to sell its app. That is fair use under US copyright law, which names news reporting and criticism as fair uses ([17 U.S.C. § 107](https://www.law.cornell.edu/uscode/text/17/107)).*

![Ampchor's old home page: a studio's animated film poster, a drama series' key art and a TV guide made from real networks' logos and shows](/images/news/about-ampchor/old-site-home.webp)

*Ampchor's old home page, the first thing anyone saw, with Pro and Patreon at the top.*

- *The Lion King* (1994), the poster in the middle, Disney logo and all: **Walt Disney Pictures**.
- *The Handmaid's Tale*, its key art: **Hulu**, made by **MGM Television**.
- *Beetlejuice*, the animated series: **Nelvana** and **The Geffen Film Company**, for **Warner Bros.**
- *The Walking Dead*: **AMC**.
- *Pose*: **FX**.
- The logos of the **Fox**, **AMC** and **FX** networks, used as Ampchor's own channel numbers.
- A cooking video from **TikTok**, with TikTok's mark and its creator's handle still on it.

![Ampchor's old "What media does Ampchor support?" section, every kind of media shown with commercial artwork](/images/news/about-ampchor/old-site-media.webp)

*"What media does Ampchor support?" Every answer is someone else's work.*

- *Super Mario All-Stars*, its box art: **Nintendo**.
- Rihanna's *Anti*, the album cover: **Westbury Road** and **Roc Nation**.
- Fleetwood Mac's *Fleetwood Mac* (1975), the deluxe edition's cover: **Reprise Records**.
- Britney Spears' "...Baby One More Time", a still from the music video: **Jive Records**.
- Stephen King's *Fairy Tale*, the audiobook's cover: **Simon & Schuster Audio**.
- An *X-Men* comic, its pages: **Marvel Comics**.

![Ampchor's old "Where can I use Ampchor?" section: screenshots of the app full of studio film posters and album covers](/images/news/about-ampchor/old-site-devices.webp)

*"Where can I use Ampchor?" On a computer, a phone and a TV, the app is shown with other people's films and music.*

- On the computer, the poster of *Dune: Part Two*: **Legendary Pictures** and **Warner Bros.**
- In the row of films beneath it: *Halloweentown II* (**Disney Channel**), two *Harry Potter* films (**Warner Bros.**), *Casino* (**Universal Pictures**), *102 Dalmatians* (**Walt Disney Pictures**), *The Hunger Games: Mockingjay* (**Lionsgate**), *A Kid in King Arthur's Court* (**Walt Disney Pictures**), *The Notebook* (**New Line Cinema**) and *Gremlins 2: The New Batch* (**Warner Bros.**).
- On the phone, Fleetwood Mac again (**Reprise Records**) and The Rolling Stones' *England's Newest Hit Makers* (**London Records**, now **ABKCO**).
- On the TV, the page of *Black Swan* (2010), with its official synopsis and rating: **Fox Searchlight Pictures**. Below it are four genre tiles cut from stills of other studios' films.

![Ampchor's old AmpTV page: a guide of well-known series and films, and a frame from a streaming series with its subtitles](/images/news/about-ampchor/old-site-amptv.webp)

*AmpTV, Ampchor's live-TV feature, sold with a guide of other people's series, real episode titles and all.*

- *The Boys*, a frame from the series with its subtitles on: **Amazon Prime Video**, made by **Sony Pictures Television**.
- *Game of Thrones*, on the guide and playing on the phone: **HBO**.
- *The Handmaid's Tale*: **Hulu**.
- *Orange Is the New Black*: **Netflix**, made by **Lionsgate Television**.
- *Witches of East End*: **Lifetime**.
- *10 Things I Hate About You*: **Touchstone Pictures**.
- *What We Do in the Shadows*: **FX**.
- *The Purge: Election Year*: **Universal Pictures**.
- *Talk to Me*: **A24**.
- *Charmed*: **Spelling Television**, for **The WB**.
- *Gilmore Girls*: **Warner Bros. Television**.
- *Russian Doll*, *Squid Game* and *Bridgerton*: **Netflix**, *Bridgerton* made by **Shondaland**.
- *John Wick: Chapter 3 – Parabellum*: **Lionsgate**.

None of these works shows anything Ampchor made. They show what other people made, used as the reason to download Ampchor and pay for it.

### Fifteen days of sales

On **13 November 2026** Ampchor [announced](https://www.tiktok.com/@ampchor.com/video/7707816100834086158) and started selling **Ampchor Pro** in a Black Friday sale, with that page as its sales pitch. The artwork stayed up until **28 November**: fifteen days of taking money with other people's films, shows, music and games as the shop window. To us it looked like a cash grab: sell as much as possible while the borrowed artwork did the selling, then take it down.

### Asked, ignored, reported

We asked Ampchor to take that artwork down **11 times**: eight times on its Patreon and TikTok, its main channels and the places it points people to for contact, and three times by email. It said no, then stopped answering. So we told the owners of the artwork what was being used, and where.

### The quiet switch

On 28 November Ampchor's [current website](https://ampchor.com) replaced the artwork with public-domain and Creative Commons media, without a word about why. Swapping it out after the sale had run for two weeks doesn't change what was sold with it.

### Asking for disc copies

In a [video Ampchor posted](https://archive.org/details/original-sound-23a-9e) (archived copy), its developer asked viewers to send in ISO copies of their DVDs and Blu-ray discs. A disc image of a commercial film is a full copy of that film, and handing one to a stranger is something copyright law in most countries doesn't allow. A company that wants to be trusted with your media library shouldn't be asking for them.

Ampchor isn't somewhere that's out of reach of those laws, either. The public record for its domain, ampchor.com, gives the owner's address as **Oregon, in the United States**. US copyright law gives only the people who own a film the right to copy it and hand out copies ([17 U.S.C. § 106](https://www.law.cornell.edu/uscode/text/17/106)), and a DVD or Blu-ray image sent to a stranger is exactly that kind of copy. In our view, asking the public to send them in is asking people to break that law, and to break it for Ampchor.

## No borrowed fame

> **Our promise.** No studio logos, no streaming-service artwork, and no winking hints at partnerships with media giants who’ve never heard of us. We aren’t “trusted by” anyone we haven’t met. We spend our evenings writing code, not threads. Just a media server, made by people who use one.

**Ampchor:** made three real US TV networks into its own channel numbers, and showed their shows on its guide as if they came with the app. Nowhere does its site say that any of them, or any studio named above, agreed to it.

![Ampchor's old "On your TV" section: real US TV networks' logos as channel numbers, with their shows on the guide](/images/news/about-ampchor/old-site-on-your-tv.webp)

*"On your TV": three real networks, renumbered as Ampchor's channels.*

- The **Fox**, **AMC** and **FX** logos, with *Beetlejuice*, *The Walking Dead* and *Pose* on now.
- *House*: **Universal Television**, for **Fox**.
- *Stan & Ollie*: **Entertainment One** and **BBC Films**.
- *The Sandlot*: **20th Century Fox**.
- *The Da Vinci Code*: **Columbia Pictures**.
- *The Covenant*: **Screen Gems**.

## Remote access is free. All of it. Forever.

> **Our promise.** Watching away from home costs nothing, for every feature, and always will. No subscription to stream your own films to your own phone, no remote add-on, and nothing that works on your Wi-Fi only until you pay. It’s your server. You already paid for the electricity. [Setting up remote access](/docs/remote/)

**Ampchor:** is a website already. Open the app's folder and the first thing in `Resources/standalone` is `server.js`: a Next.js web server, with the web pages it serves in `.next` and `public`. When you open Ampchor, it starts that server on your own computer, and Electron, which is Chromium, a web browser, shows you the page. Every screen in Ampchor's desktop app is a web page.

So there is no technical reason Ampchor can't be opened in a browser on another computer, a TV or a phone. The server is there, and the pages are there. All that's missing is permission to reach them. We've watched people ask for one on Ampchor's TikTok and Reddit, and what they've had back is reasons not to build it. In our view those are excuses. What a web interface would actually change is money: **Pro**, at $49.50 in its launch sale, is mostly access "away from home", and a page any browser could reach would let people use the free remote-access tools many already use instead. A web interface isn't missing because it's hard. It's missing because Ampchor charges for the way around it.

## What we'd suggest

Your media library deserves software you can look inside without being punished for it, and that keeps working whether or not its makers like you. WittyMediaServer is open source under the AGPL: every line is [on GitHub](https://github.com/wittywilla/WittyMediaServer), you can read it, change it and run it however you like, and nobody can switch your copy off.
