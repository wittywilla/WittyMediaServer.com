---
title: What we found when we looked at Ampchor
summary: Ampchor, a closed-source media app, promoted its paid tier with at least 42 copyrighted films, series, albums and games it doesn't own, and kept them up through a two-week sale after 11 requests to take them down. Its app leaves components out of its licence notice, and after we described its files, our copy of the free app was switched off. Here is the evidence.
date: 2026-12-10
pinned: true
button: Why you shouldn't trust AmpChor
---

**Ampchor** is a closed-source media app for Mac, Windows, Linux and phones, run by [**Ampchor LLC**](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), a limited liability company [registered with the Oregon Secretary of State](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) on June 30, 2026, with its [principal place of business](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) in Portland, Oregon. Its domain, ampchor.com, was [registered](https://lookup.icann.org/en/lookup?name=ampchor.com) the same day, June 30, 2026, to an owner in Oregon. It's free to use at home, and sells a paid tier, **Ampchor Pro**.

From its own website, its own app and its own terms, we found the following:

- **Its website was built on other people's work.** Until November 28, 2026, Ampchor's website showed its app with at least **42 commercial works** from more than 25 studios, networks, record labels and publishers, and three TV networks' logos. Ampchor has never said it had permission to use any of them.
- **It sold Pro with that website.** A Black Friday sale ran from November 13 to November 28. Ampchor was asked 11 times to take the artwork down before it did.
- **It asked the public for copies of discs.** In a video, its developer asked viewers to send in ISO copies of DVDs and Blu-ray discs.
- **Its app doesn't credit everything it ships.** The Mac and Windows apps contain open-source components that its licence notice leaves out.
- **Its terms changed after its files were described.** A ban on reverse engineering appeared on November 30.
- **Its free app can be switched off remotely.** After we described its files in public, our copy of the free app stopped working.

The sections below set out each finding and the evidence for it.

## How we looked {#how-we-looked}

Everything here comes from things anyone can check:

- **Ampchor's old website**, as [archived](https://archive.ph/MgaLz), and screenshots we took of it before it changed.
- **Ampchor's [current website](https://ampchor.com)** and its [terms](https://ampchor.com/terms), dated November 30, 2026.
- **The apps themselves:** Ampchor 1.0.58 for Mac, and the Windows installer for 1.0.70. We read the files they install, without running anything or taking anything apart.
- **Ampchor LLC's [entry in Oregon's business registry](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA)**, the [public record](https://lookup.icann.org/en/lookup?name=ampchor.com) for the domain ampchor.com, and Ampchor's own posts on TikTok and Patreon.

Where something rests on what we saw ourselves, as it happened, we say so. Where something is our opinion, we say that too.

**A disclosure:** we make WittyMediaServer, which is also a media server, so we aren't neutral about Ampchor. That's why this article keeps to what the record shows, and links to it.

## Licences and credits: 42 copyrighted works used to promote the app {#licences-and-credits-actually-done}

Ampchor's slogan is "Your media, your rules." Until November 28 its website showed the app full of films, series, albums, games and books that Ampchor doesn't own, with a Pro upgrade and a Patreon link at the top of every page. We count **42 commercial works from more than 25 studios, networks, record labels and publishers**, among them Disney, Warner Bros., Netflix, HBO, Universal, Sony, Lionsgate and Nintendo. Ampchor has never said it had permission to use any of them, and nothing on the site credits them.

Below, picture by picture, is everything we could identify. Each work is named with the studio, network, label or publisher best known for it. The rights may sit with others too. We've left out two things that look openly licensed: a century-old novel's cover, and an open movie project.

*A note on these pictures: we own no rights in any of the artwork, logos or video in them. They belong to their owners. We include them because this is news reporting and criticism, and the pictures are the evidence: they show what Ampchor used to sell its app. That is fair use under US copyright law, which names news reporting and criticism as fair uses ([17 U.S.C. § 107](https://www.law.cornell.edu/uscode/text/17/107)).*

![Ampchor's old home page: a studio's animated film poster, a drama series' key art and a TV guide made from real networks' logos and shows](/images/news/about-ampchor/old-site-home.webp)

*Ampchor's old home page, with Pro and Patreon at the top.*

- *The Lion King* (1994), the poster in the middle, Disney logo and all: **Walt Disney Pictures**.
- *The Handmaid's Tale*, its key art: **Hulu**, made by **MGM Television**.
- *Beetlejuice*, the animated series: **Nelvana** and **The Geffen Film Company**, for **Warner Bros.**
- *The Walking Dead*: **AMC**.
- *Pose*: **FX**.
- The logos of the **Fox**, **AMC** and **FX** networks, shown as channel numbers.
- A cooking video from **TikTok**, with TikTok's mark and its creator's handle still on it.

![Ampchor's old "What media does Ampchor support?" section, every kind of media shown with commercial artwork](/images/news/about-ampchor/old-site-media.webp)

*Ampchor's old "What media does Ampchor support?" section.*

- *Super Mario All-Stars*, its box art: **Nintendo**.
- Rihanna's *Anti*, the album cover: **Westbury Road** and **Roc Nation**.
- Fleetwood Mac's *Fleetwood Mac* (1975), the deluxe edition's cover: **Reprise Records**.
- Britney Spears' "...Baby One More Time", a still from the music video: **Jive Records**.
- Stephen King's *Fairy Tale*, the audiobook's cover: **Simon & Schuster Audio**.
- An *X-Men* comic, its pages: **Marvel Comics**.

![Ampchor's old "Where can I use Ampchor?" section: screenshots of the app full of studio film posters and album covers](/images/news/about-ampchor/old-site-devices.webp)

*Ampchor's old "Where can I use Ampchor?" section: the app on a computer, a phone and a TV.*

- On the computer, the poster of *Dune: Part Two*: **Legendary Pictures** and **Warner Bros.**
- In the row of films beneath it: *Halloweentown II* (**Disney Channel**), two *Harry Potter* films (**Warner Bros.**), *Casino* (**Universal Pictures**), *102 Dalmatians* (**Walt Disney Pictures**), *The Hunger Games: Mockingjay* (**Lionsgate**), *A Kid in King Arthur's Court* (**Walt Disney Pictures**), *The Notebook* (**New Line Cinema**) and *Gremlins 2: The New Batch* (**Warner Bros.**).
- On the phone, Fleetwood Mac again (**Reprise Records**) and The Rolling Stones' *England's Newest Hit Makers* (**London Records**, now **ABKCO**).
- On the TV, the page of *Black Swan* (2010), with its official synopsis and rating: **Fox Searchlight Pictures**. Below it are four genre tiles cut from stills of other studios' films.

![Ampchor's old AmpTV page: a guide of well-known series and films, and a frame from a streaming series with its subtitles](/images/news/about-ampchor/old-site-amptv.webp)

*Ampchor's old AmpTV page: its live-TV guide, with series named and real episode titles.*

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

### The sale

On **November 13, 2026** Ampchor [announced](https://www.tiktok.com/@ampchor.com/video/7707816100834086158) a Black Friday sale of **Ampchor Pro**, at $49.50 instead of $99. The website above was its sales page. The artwork stayed up until **November 28**, so it was there for the first fifteen days of the sale.

### The requests

This is our own account, as it happened. We asked Ampchor to take the artwork down **11 times**: eight times on its Patreon and TikTok, the channels it points people to for contact, and three times by email. We asked because we were concerned that advertising and selling a product with other people's work, without their permission, broke copyright and intellectual property law, and suggested an official relationship with those studios, networks and labels when there was none. It said no, then stopped answering. We then contacted the owners of the artwork, by email and by phone, along with government agencies that deal with copyright, and told them what was being used, and where.

### The change

On **November 28** Ampchor's website replaced the artwork with public-domain and Creative Commons media, all at once. It didn't tell us, and it made no public statement: no reason given, and nothing said about the artwork it had used before.

**Why it changed is our speculation, not something we can show.** Ampchor had refused 11 requests and then gone quiet, so we don't think it changed its mind on its own. We think it's more than likely that the many emails and phone calls to the owners of that artwork, and to the agencies that handle copyright, led to formal demands, and that those demands are what caused such a sudden, complete change to how Ampchor shows off its product.

## Borrowed fame: real TV networks shown as Ampchor channels {#no-borrowed-fame}

The same website showed AmpTV, Ampchor's live-TV feature, on a television. Three real US networks, **Fox**, **AMC** and **FX**, appeared as its channels, with their logos as channel numbers and their shows on the guide. Nothing on the site says any of those networks, or any studio named above, agreed to it.

![Ampchor's old "On your TV" section: real US TV networks' logos as channel numbers, with their shows on the guide](/images/news/about-ampchor/old-site-on-your-tv.webp)

*Ampchor's old "On your TV" section.*

- The **Fox**, **AMC** and **FX** logos, with *Beetlejuice*, *The Walking Dead* and *Pose* on now.
- *House*: **Universal Television**, for **Fox**.
- *Stan & Ollie*: **Entertainment One** and **BBC Films**.
- *The Sandlot*: **20th Century Fox**.
- *The Da Vinci Code*: **Columbia Pictures**.
- *The Covenant*: **Screen Gems**.

## A paid fast track past the beta waitlist {#no-waitlist-no-velvet-rope}

Ampchor's old website was a waitlist for a "private beta", with "Join the waitlist" twice on its home page. Ampchor's [Patreon](https://www.patreon.com/cw/Ampchor) charges members for a "fast track" into that beta. The Patreon link sat at the top of every page of the website described above, so Ampchor was taking money while that artwork was up, before the Black Friday sale began. Ampchor LLC was [registered](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) on June 30, 2026, so by the time the artwork came down on November 28, the company was less than five months old.

## A request for copies of discs {#asking-for-disc-copies}

In a [video Ampchor posted](https://archive.org/details/original-sound-23a-9e) (archived copy), its developer asked viewers to send in ISO copies of their DVDs and Blu-ray discs.

A disc image of a commercial film is a complete, perfect copy of that film. Under US law only the film's owner may copy it or hand copies out ([17 U.S.C. § 106](https://www.law.cornell.edu/uscode/text/17/106)). Sending a disc image to someone over the internet does both. It's copyright infringement, whoever asks for it, and owning the disc doesn't change that.

That law applies to Ampchor. It's run by [Ampchor LLC](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), a company [registered in Oregon](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), in the United States. And asking for the copies matters as much as sending them: the US Supreme Court has held that anyone who encourages other people to infringe is liable for that infringement too ([*MGM Studios v. Grokster*, 2005](https://www.law.cornell.edu/supct/html/04-480.ZS.html)). The penalties are serious. Willful infringement can cost up to **$150,000 for each work** ([17 U.S.C. § 504](https://www.law.cornell.edu/uscode/text/17/504)), and infringement for commercial advantage or private financial gain can be a **federal crime** ([17 U.S.C. § 506](https://www.law.cornell.edu/uscode/text/17/506)).

In our view, this isn't a grey area. A company that sells a media app asked the public, on video, to send it pirated copies of films. That's asking its own users to break the law for it, and putting them at risk of the same penalties.

## Closed source, and a ban on looking inside added after the fact {#open-since-the-first-commit}

Ampchor's code isn't published. Its own licence notice says "Ampchor itself is proprietary". What anyone can do is look at the files it puts on their computer: a Mac app is a folder, and **Show Package Contents** opens it, with no tools and no decompiling. That's what we did. Inside Ampchor 1.0.58 for Mac are:

- A copy of **Electron**, with a complete **Next.js** website and its web server, in `Resources/standalone`.
- Ampchor's own licence notice, `Resources/THIRD_PARTY_LICENSES.md`.
- A file named `tmdb-key.json`, holding Ampchor's key for The Movie Database's API, readable by anyone who opens the folder.
- An `Info.plist` that turns off macOS App Transport Security for every connection (`NSAllowsArbitraryLoads`), not only for the app's own local server.

Ampchor's [terms](https://ampchor.com/terms) now say "do not reverse-engineer, decompile, disassemble". They're dated **November 30, 2026**. We read the earlier terms ourselves, and they said nothing about reverse engineering. The clause appeared after we described in public what's in the app. Reading the files an app installs isn't reverse engineering.

## A kill switch in the free app {#no-drm-no-kill-switch}

After we described its files in public, our copy of Ampchor's free app stopped working. It now opens to one message, "This copy of Ampchor has been turned off.", and a Quit button.

![Ampchor's free app, opening to "This copy of Ampchor has been turned off." and a Quit button](/images/news/about-ampchor/turned-off.webp)

*Our copy of Ampchor's free app, as it opens now.*

The free version has no account and no sign-up, yet it can be turned off remotely. In our view that means anyone who uses it can lose access to it, and to the library they've set up in it, at Ampchor's discretion. The terms say Pro lasts "for as long as Ampchor exists".

We're not aware of any rule that makes building a competing app grounds for being switched off. Nor is telling a company uncomfortable truths: about how it treats user feedback, how it handles security problems, and how it used other people's copyrighted work to sell itself. None of that is a reason to single out a critic and silence them. Doing it doesn't make the problems go away. It only shows how Ampchor deals with being criticised.

**Deleted comments.** We also saw, as it happened, comments on Ampchor's social media from people describing security problems they'd had with the app, deleted shortly after they were posted. If you've had a problem with Ampchor, keep a copy of what you wrote.

## Tools used but not credited {#built-in-the-open-tools-included}

Ampchor's licence notice ends: "If a component is missing, contact Ampchor and it will be added." Version 1.0.58 for Mac ships these, and none of them is named in that notice or comes with its licence:

- **Squirrel.framework** (Squirrel.Mac, the updater Electron uses on macOS), **Mantle.framework** and **ReactiveObjC.framework**, in `Contents/Frameworks`. All three are under the MIT licence, which asks for its copyright notice to go with every copy.
- **@napi-rs/canvas**, with Google's **Skia** graphics library (BSD-3-Clause) inside, in `app.asar.unpacked`.
- npm packages inside `app.asar` that aren't in the notice's list, among them **castv2-client**, **mp4box**, **localforage** and **protobufjs**.

The Windows installer for 1.0.70 lists those npm packages now. It still doesn't name **Skia**, or `elevate.exe`, the helper from electron-builder (MIT) that it installs in `resources`.

## An "in-house" emulator that is someone else's work {#our-own-work-with-receipts}

Ampchor presented its PlayStation 2 emulator as its own. That emulator was **Play!**, written by Jean-Philip Desjardins since 2006 and already available as a libretro core. Ampchor's licence notice says so: "Built from Ampchor's fork of Play!", from "the version libretro's buildbot ships". Ampchor made a few changes. Since November 6, Play! is "retired", and Ampchor ships libretro's LRPS2, from the PCSX2 team, with "three commits on top".

## Pro, sold as "lifetime" for as long as Ampchor exists {#there-will-never-be-a-wittymediaserver-pro}

Ampchor's [website](https://ampchor.com) says "No ads, no subscriptions." **Ampchor Pro** costs $99, or $49.50 in the launch sale, and is billed as "Lifetime. No subscription." The [terms](https://ampchor.com/terms) define how long that is: Pro lasts "for as long as Ampchor exists".

## Watching away from home sits behind a paywall {#nothing-behind-a-paywall}

The free app works at home. Pro is what adds "your movies, shows, AmpTV and games away from home", "share with friends and family" and "unlimited devices". Watching your own films on your own phone, outside your own house, is the part Ampchor charges for.

## Paid remote access, for an app that is already a website {#remote-access-is-free-all-of-it-forever}

The first file in the app's `Resources/standalone` folder is `server.js`: a Next.js web server, with the pages it serves in `.next` and `public`. When Ampchor opens, it starts that server on your computer, and Electron, which is built on the Chromium web browser, shows its pages. Every screen of Ampchor's desktop app is a web page.

Read that again. Ampchor already *is* a website. It runs a web server on your computer and shows you its pages in a browser it ships with. The only thing standing between that website and the browser on your phone, your TV or your laptop is a decision Ampchor made.

**There is no excuse.** The server is written. The pages are written. They're running every time you open the app. Letting another device reach a web server that's already running is about as small a change as software gets. This isn't a feature that's hard to build. It's a feature that's already built and deliberately kept behind a locked door.

We've watched people ask Ampchor for a web interface on its TikTok and Reddit, again and again. What came back each time was a reason not to. Not one of those reasons survives a look inside the app's own folder, because the web interface they're asking for is the one they're already using.

So why lock it to one window on one computer? Look at what Pro sells: watching "away from home", "share with friends and family", "unlimited devices". A web page any browser could reach would give much of that away. In our view that's the real reason, and the only one left standing: remote access is held back on purpose, so Ampchor can sell it back to you. That isn't a missing feature. It's a paywall built around one the app already has.

## An open-source announcement, and features that already existed {#nothing-new}

**The announcement.** This is our own account, as it happened. Ampchor blocked us. Then, of our building an open-source alternative to its app, it said: "it's giving mental illness". It then posted a video announcing that it would become open source, and in it referred to WittyMediaServer without naming it. WittyMediaServer has been open source since its first commit. We kept a copy of that video, and we'll link it here once it's on the Internet Archive. Until Ampchor publishes its code, the licence notice in the versions we looked at still says "Ampchor itself is proprietary".

**None of it is new.** Most of what Ampchor sells has been done before, often years before, in free and open-source projects:

- **TV channels made from your own media**, which is what AmpTV does: [Broadcaster](https://github.com/BuiltByTed/Broadcaster) (2021) builds 24/7 channels from a local library, with a retro TV-style web page to watch them in. [dizqueTV](https://github.com/vexorian/dizquetv) (2020), [ErsatzTV](https://github.com/ErsatzTV/ErsatzTV) (2021) and [Tunarr](https://github.com/chrisbenincasa/tunarr) (2024) do the same.
- **DVD and Blu-ray playback:** [VLC](https://www.videolan.org/vlc/) has played DVDs, menus included, for many years, and Blu-ray discs through VideoLAN's own [libbluray](https://code.videolan.org/videolan/libbluray). How both kinds of disc are laid out is documented in the open.
- **Games:** [RetroArch](https://github.com/libretro/RetroArch) and its libretro cores have run console games since 2010. Ampchor's own emulators come from libretro, as its licence notice says.
- **A media server for the whole house:** [Jellyfin](https://jellyfin.org), [Plex](https://www.plex.tv), [Emby](https://emby.media) and [Kodi](https://kodi.tv), which began as Xbox Media Center in the early 2000s.

**Where we stand.** We aren't unique either. WittyMediaServer's design and features draw heavily on Jellyfin, Plex, Emby and Kodi, and we say so. Its DVD and Blu-ray players are our own code, written from the discs' published structure, with [the source](https://github.com/wittywilla/WittyBluray) there to read. Building on what came before is how this kind of software gets made. It just isn't something to sell as new.

## Ampchor's side {#ampchors-side}

Ampchor answered our requests to take down the copyrighted artwork by saying no, then stopped replying, and later blocked us. When the artwork did come down, it said nothing to us and made no public statement. Apart from the remark quoted above, it hasn't responded to any of this. If it wants to, we'll add its reply.

## A note from us {#a-note-from-us}

We said at the start that we make a media server too. WittyMediaServer is open source under the AGPL: [every line is on GitHub](https://github.com/wittywilla/WittyMediaServer), and no copy of it can be switched off.

**If you want to spend money on a media server, spend it on people who've earned it.** [Donate to Jellyfin](https://opencollective.com/jellyfin), or buy [Plex Pass](https://www.plex.tv/plex-pass/) or [Emby Premiere](https://emby.media/premiere.html). Those teams have spent years building the things Ampchor now sells as new, and they've done it without calling the people who criticise them mentally ill. Any one of them is a far better place for your money than Ampchor.

**A word about AI, because it matters here.** Look back at what's laid out above. A company less than five months old shipped a media server, a live-TV guide, game emulation, disc playback and apps for Mac, Windows, Linux and phones. In it: an API key left in a file anyone can open. Security turned off for every connection. Open-source parts bundled in without their credits. Emulators lifted from other projects with "a few changes" and "three commits on top", then called in-house. A website wrapped in a desktop app, and the one obvious step, letting a browser reach it, never taken.

Plenty of developers will recognise that pattern. It's what you tend to get when code is produced faster than anyone reads it, by someone who can't always explain what it does. Ampchor has never said whether AI coding tools wrote its app. It has never said they didn't, either. Companies proud of how their software is made usually tell you. We'll leave you to draw your own conclusions.

We'd rather be straight with you: **WittyMediaServer is built with heavy use of AI tools.** We say so here and in the open, because a lot of people distrust software made that way, and they have every right to know before they trust it with their library. Our problem with Ampchor was never the tools anyone might use. It's a company that won't tell you how its software is made, and sells it to you as its own craft.

**If we ever take donations,** they won't buy features, and they won't unlock access. Nothing in WittyMediaServer will ever sit behind them. We'll only take them from people who understand exactly what they're supporting: software that is free, open source, and made with heavy use of AI tools.

Whatever you choose, choose software you're allowed to look inside, made by people who are honest about how it's made, and that keeps working whether or not its makers like you.
