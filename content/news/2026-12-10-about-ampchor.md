---
title: What we found when we looked at Ampchor
summary: Ampchor, a closed-source media app, promoted its paid tier with at least 42 copyrighted films, series, albums and games it doesn't own, and kept them up through a two-week sale after 11 requests to take them down. Its app leaves components out of its licence notice, and after we described its files, our copy of the free app was switched off. Here is the evidence.
date: 2026-12-10
art: ampchor-evidence
artAlt: The Ampchor logo with its power cord pulled out of the wall and a price tag reading “Free”, until we don't like you. Red strings tie it to a note with a padlock that still has its key in it, and a note with a fingerprint on a computer screen. Faded posters stamped with copyright marks fill the wall behind.
artAI: Claude Opus 5.6
artCredit: Satire, based on the findings below. The tag is our joke, not Ampchor's words. The key is the one it left in a readable file, and the fingerprint is the one its app takes of your computer. The Ampchor name and logo belong to their owner.
updated: 2026-12-30
contents: true
---

**Ampchor** is a closed-source media app for Mac, Windows, Linux and phones, run by [**Ampchor LLC**](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), a limited liability company [registered with the Oregon Secretary of State](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) on June 30, 2026, with its [principal place of business](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) in Portland, Oregon.

Its domain, ampchor.com, was [registered](https://lookup.icann.org/en/lookup?name=ampchor.com) the same day, June 30, 2026, to an owner in Oregon.

It's free to use at home, and sells a paid tier, **Ampchor Pro**.

:::stats
- [42](#licences-and-credits-actually-done) | commercial works on its website, with no word of permission
- [11](#the-requests) | requests before the artwork came down
- [$99](#there-will-never-be-a-wittymediaserver-pro) | for Pro, which lasts "for as long as Ampchor exists"
- [Off](#no-drm-no-kill-switch) | what our free copy was switched to
:::

## What we found

From its own website, its own app and its own terms, we found the following:

:::cards two
- [Its website was built on other people's work](#licences-and-credits-actually-done) | Until November 28, 2026, Ampchor's website showed its app with at least **42 commercial works** from more than 25 studios, networks, record labels and publishers. Ampchor has never said it had permission to use any of them.
- [It showed real TV networks as its own channels](#no-borrowed-fame) | The logos of Fox, AMC and FX, renumbered as Ampchor channels.
- [It sold Pro with that website](#the-sale) | A Black Friday sale ran from November 13 to November 28. Ampchor was [asked 11 times](#the-requests) to take the artwork down before it did.
- [It charged for a place in its beta, and promised a free Pro for 10,000 subscribers](#no-waitlist-no-velvet-rope) | A paid Patreon "fast track" past the waitlist, and $5 a month towards a goal of 10,000 members.
- [It asked the public for copies of discs](#asking-for-disc-copies) | In a video, its developer asked viewers to send in ISO copies of DVDs and Blu-ray discs.
- [Its terms changed after its files were described](#open-since-the-first-commit) | A ban on reverse engineering appeared on November 30.
- [Its app has basic security problems](#security-problems) | A hardware fingerprint it didn't clearly disclose, encryption protection switched off for every connection, a private API key in a file anyone can read, and administrator rights on Windows.
- [Its free app can be switched off remotely](#no-drm-no-kill-switch) | After we described its files in public, our copy of the free app stopped working.
- [Its app doesn't credit everything it ships](#built-in-the-open-tools-included) | The Mac and Windows apps contain open-source components that its licence notice leaves out.
- [Its "in-house" emulator is someone else's](#our-own-work-with-receipts) | Play!, and then LRPS2, from libretro.
- [It sells remote access to an app that's already a website](#remote-access-is-free-all-of-it-forever) | The web server and pages are already there, kept from your other devices.
- [It announced it would go open source, and none of it is new](#nothing-new) | Every major feature existed, free, years before.
:::

The sections below set out each finding and the evidence for it.

### How it unfolded

:::timeline
- June 30, 2026 | Ampchor LLC and ampchor.com are both registered.
- Sep 30 | Its Patreon goes live, with a paid "fast track" into the beta.
- Nov 13 | The Black Friday sale of Pro begins, [on a website full of other people's work](#the-sale).
- Nov 28 | The artwork is replaced, all at once, after [11 requests](#the-requests).
- Nov 30 | New terms are dated. They now [ban reverse engineering](#open-since-the-first-commit).
- Dec 10 | This article goes up.
- Dec 12 | The date on the privacy policy that describes the off switch. Ampchor had [already used it on us](#no-drm-no-kill-switch).
:::

### How we looked {#how-we-looked}

Everything here comes from things anyone can check:

- **Ampchor's old website**, as [archived](https://archive.ph/MgaLz), and screenshots we took of it before it changed.
- **Ampchor's [current website](https://ampchor.com)** and its [terms](https://ampchor.com/terms), dated November 30, 2026.
- **The apps themselves:** Ampchor 1.0.58 for Mac, and the Windows installer for 1.0.70. We read the files they install, without running anything or taking anything apart.
- **Ampchor LLC's [entry in Oregon's business registry](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA)**, the [public record](https://lookup.icann.org/en/lookup?name=ampchor.com) for the domain ampchor.com, and Ampchor's own posts on TikTok and Patreon.

Where something rests on what we saw ourselves, as it happened, we say so. Where something is our opinion, we say that too.

:::note A disclosure
We make WittyMediaServer, which is also a media server, so we aren't neutral about Ampchor. That's why this article keeps to what the record shows, and links to it.
:::

## How Ampchor sold itself

### Licences and credits: 42 copyrighted works used to promote the app {#licences-and-credits-actually-done}

Ampchor's slogan is "Your media, your rules." Until November 28 its website showed the app full of films, series, albums, games and books that Ampchor doesn't own, with a Pro upgrade and a Patreon link at the top of every page.

We count **42 commercial works from more than 25 studios, networks, record labels and publishers**, among them Disney, Warner Bros., Netflix, HBO, Universal, Sony, Lionsgate and Nintendo.

Ampchor has never said it had permission to use any of them, and nothing on the site credits them.

Below, picture by picture, is everything we could identify. Each work is named with the studio, network, label or publisher best known for it. The rights may sit with others too.

We've left out two things that look openly licensed: a century-old novel's cover, and an open movie project.

:::note About these pictures
We own no rights in any of the artwork, logos or video in them. They belong to their owners. We include them because this is news reporting and criticism, and the pictures are the evidence: they show what Ampchor used to sell its app.

That is fair use under US copyright law, which names news reporting and criticism as fair uses ([17 U.S.C. § 107](https://www.law.cornell.edu/uscode/text/17/107)).
:::

:::picture wide
![Ampchor's old home page: a studio's animated film poster, a drama series' key art and a TV guide made from real networks' logos and shows](/images/news/about-ampchor/old-site-home.webp)
Ampchor's old home page, with Pro and Patreon at the top.
:::

:::more Copyrighted content and IP Ampchor took to sell its app: the home page
- *The Lion King* (1994), the poster in the middle, Disney logo and all: **Walt Disney Pictures**.
- *The Handmaid's Tale*, its key art: **Hulu**, made by **MGM Television**.
- *Beetlejuice*, the animated series: **Nelvana** and **The Geffen Film Company**, for **Warner Bros.**
- *The Walking Dead*: **AMC**.
- *Pose*: **FX**.
- The logos of the **Fox**, **AMC** and **FX** networks, shown as channel numbers.
- A cooking video from **TikTok**, with TikTok's mark and its creator's handle still on it.
:::

:::picture wide
![Ampchor's old "What media does Ampchor support?" section, every kind of media shown with commercial artwork](/images/news/about-ampchor/old-site-media.webp)
Ampchor's old "What media does Ampchor support?" section.
:::

:::more Copyrighted content and IP Ampchor took to sell its app: kinds of media
- *Super Mario All-Stars*, its box art: **Nintendo**.
- Rihanna's *Anti*, the album cover: **Westbury Road** and **Roc Nation**.
- Fleetwood Mac's *Fleetwood Mac* (1975), the deluxe edition's cover: **Reprise Records**.
- Britney Spears' "...Baby One More Time", a still from the music video: **Jive Records**.
- Stephen King's *Fairy Tale*, the audiobook's cover: **Simon & Schuster Audio**.
- An *X-Men* comic, its pages: **Marvel Comics**.
:::

:::picture wide
![Ampchor's old "Where can I use Ampchor?" section: screenshots of the app full of studio film posters and album covers](/images/news/about-ampchor/old-site-devices.webp)
Ampchor's old "Where can I use Ampchor?" section: the app on a computer, a phone and a TV.
:::

:::more Copyrighted content and IP Ampchor took to sell its app: devices
- On the computer, the poster of *Dune: Part Two*: **Legendary Pictures** and **Warner Bros.**
- In the row of films beneath it: *Halloweentown II* (**Disney Channel**), two *Harry Potter* films (**Warner Bros.**), *Casino* (**Universal Pictures**), *102 Dalmatians* (**Walt Disney Pictures**), *The Hunger Games: Mockingjay* (**Lionsgate**), *A Kid in King Arthur's Court* (**Walt Disney Pictures**), *The Notebook* (**New Line Cinema**) and *Gremlins 2: The New Batch* (**Warner Bros.**).
- On the phone, Fleetwood Mac again (**Reprise Records**) and The Rolling Stones' *England's Newest Hit Makers* (**London Records**, now **ABKCO**).
- On the TV, the page of *Black Swan* (2010), with its official synopsis and rating: **Fox Searchlight Pictures**. Below it are four genre tiles cut from stills of other studios' films.
:::

:::picture wide
![Ampchor's old AmpTV page: a guide of well-known series and films, and a frame from a streaming series with its subtitles](/images/news/about-ampchor/old-site-amptv.webp)
Ampchor's old AmpTV page: its live-TV guide, with series named and real episode titles.
:::

:::more Copyrighted content and IP Ampchor took to sell its app: the AmpTV page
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
:::

#### The sale

On **November 13, 2026** Ampchor [announced](https://www.tiktok.com/@ampchor.com/video/7707816100834086158) a Black Friday sale of **Ampchor Pro**, at $49.50 instead of $99. The website above was its sales page. The artwork stayed up until **November 28**, so it was there for the first fifteen days of the sale.

#### The requests

This is our own account, as it happened. We asked Ampchor to take the artwork down **11 times**: eight times on its Patreon and TikTok, the channels it points people to for contact, and three times by email.

We asked because we were concerned that advertising and selling a product with other people's work, without their permission, broke copyright and intellectual property law, and suggested an official relationship with those studios, networks and labels when there was none.

It said no, then stopped answering.

We then contacted the owners of the artwork, by email and by phone, along with government agencies that deal with copyright, and told them what was being used, and where.

#### The change

On **November 28** Ampchor's website replaced the artwork with public-domain and Creative Commons media, all at once. It didn't tell us, and it made no public statement: no reason given, and nothing said about the artwork it had used before.

:::note Our speculation
**Why it changed is our speculation, not something we can show.**

Ampchor had refused 11 requests and then gone quiet, so we don't think it changed its mind on its own.

We think it's more than likely that the many emails and phone calls to the owners of that artwork, and to the agencies that handle copyright, led to formal demands, and that those demands are what caused such a sudden, complete change to how Ampchor shows off its product.
:::

### Borrowed fame: real TV networks shown as Ampchor channels {#no-borrowed-fame}

The same website showed AmpTV, Ampchor's live-TV feature, on a television. Three real US networks, **Fox**, **AMC** and **FX**, appeared as its channels, with their logos as channel numbers and their shows on the guide. Nothing on the site says any of those networks, or any studio named above, agreed to it.

:::picture wide
![Ampchor's old "On your TV" section: real US TV networks' logos as channel numbers, with their shows on the guide](/images/news/about-ampchor/old-site-on-your-tv.webp)
Ampchor's old "On your TV" section.
:::

:::more Copyrighted content and IP Ampchor took to sell its app: the TV guide
- The **Fox**, **AMC** and **FX** logos, with *Beetlejuice*, *The Walking Dead* and *Pose* on now.
- *House*: **Universal Television**, for **Fox**.
- *Stan & Ollie*: **Entertainment One** and **BBC Films**.
- *The Sandlot*: **20th Century Fox**.
- *The Da Vinci Code*: **Columbia Pictures**.
- *The Covenant*: **Screen Gems**.
:::

### A paid fast track past the beta waitlist {#no-waitlist-no-velvet-rope}

Ampchor's old website was a waitlist for a "private beta", with "Join the waitlist" twice on its home page. Ampchor's [Patreon](https://www.patreon.com/cw/Ampchor) charges members for a "fast track" into that beta.

The Patreon link sat at the top of every page of the website described above, so Ampchor was taking money while that artwork was up, before the Black Friday sale began.

Ampchor LLC was [registered](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA) on June 30, 2026, so by the time the artwork came down on November 28, the company was less than five months old.

**"Make Ampchor Pro free for everyone."** That's how Ampchor sells its [Patreon](https://www.patreon.com/cw/Ampchor), which went live on September 30, 2026.

The page asks people to "Help us grow the Patreon and make Ampchor Pro free for everyone, and keep Ampchor alive!"

Its $5-a-month Founding Member tier promises: "Every Founding Member brings us closer to 10,000, when Ampchor Pro becomes free for everyone."

Do the sums:

:::stats
- $50,000 | a month from 10,000 members at $5
- $600,000 | a year, for as long as they keep paying
- $99 | what Pro sells for, once
- 638 | members when we checked, free and paying together
:::

Ampchor Pro sells for $99, once, from a company whose website promises "no subscriptions".

And nothing stands between Pro and being free except Ampchor's own decision. It could make Pro free tomorrow without a single new member.

When we checked, the Patreon page showed **638 members**. That counts free and paying members together, since the page offers a free membership too, so it doesn't say how many are paying. But it does show how far the goal of 10,000 is, and how long people may be paying towards it.

In our view, that pitch is misleading. It takes something Ampchor controls outright, offers to give it away once enough people pay, and uses that promise to turn one-off buyers into monthly subscribers.

A target of 10,000 paying members isn't a path to a free app. It's a recurring income, dressed up as generosity, for software that, as this article shows, was sold with other people's work.

### A request for copies of discs {#asking-for-disc-copies}

In a [video Ampchor posted](https://archive.org/details/original-sound-23a-9e) (archived copy), its developer asked viewers to send in ISO copies of their DVDs and Blu-ray discs.

A disc image of a commercial film is a complete, perfect copy of that film.

Under US law only the film's owner may copy it or hand copies out ([17 U.S.C. § 106](https://www.law.cornell.edu/uscode/text/17/106)). Sending a disc image to someone over the internet does both.

It's copyright infringement, whoever asks for it, and owning the disc doesn't change that.

That law applies to Ampchor. It's run by [Ampchor LLC](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), a company [registered in Oregon](https://egov.sos.state.or.us/br/pkg_web_name_srch_inq.do_name_srch?p_name=&p_regist_nbr=259583798&p_srch=PHASE1&p_print=FALSE&p_entity_status=ACTINA), in the United States.

And asking for the copies matters as much as sending them: the US Supreme Court has held that anyone who encourages other people to infringe is liable for that infringement too ([*MGM Studios v. Grokster*, 2005](https://www.law.cornell.edu/supct/html/04-480.ZS.html)).

The penalties are serious. Willful infringement can cost up to **$150,000 for each work** ([17 U.S.C. § 504](https://www.law.cornell.edu/uscode/text/17/504)), and infringement for commercial advantage or private financial gain can be a **federal crime** ([17 U.S.C. § 506](https://www.law.cornell.edu/uscode/text/17/506)).

In our view, this isn't a grey area. A company that sells a media app asked the public, on video, to send it pirated copies of films.

That's asking its own users to break the law for it, and putting them at risk of the same penalties.

## Inside the app

### Closed source, and a ban on looking inside added after the fact {#open-since-the-first-commit}

Ampchor's code isn't published. Its own licence notice says "Ampchor itself is proprietary".

What anyone can do is look at the files it puts on their computer: a Mac app is a folder, and **Show Package Contents** opens it, with no tools and no decompiling. That's what we did.

Inside Ampchor 1.0.58 for Mac are:

- A copy of **Electron**, with a complete **Next.js** website and its web server, in `Resources/standalone`.
- Ampchor's own licence notice, `Resources/THIRD_PARTY_LICENSES.md`.
- A file named `tmdb-key.json`, holding Ampchor's key for The Movie Database's API, readable by anyone who opens the folder. More [below](#security-api-key).
- An `Info.plist` that turns off macOS App Transport Security for every connection (`NSAllowsArbitraryLoads`), not only for the app's own local server. More [below](#security-switched-off).

Ampchor's [terms](https://ampchor.com/terms) now say "do not reverse-engineer, decompile, disassemble".

They're dated **November 30, 2026**. We read the earlier terms ourselves, and they said nothing about reverse engineering. The clause appeared after we described in public what's in the app.

Reading the files an app installs isn't reverse engineering.

### Tools used but not credited {#built-in-the-open-tools-included}

Ampchor's licence notice ends: "If a component is missing, contact Ampchor and it will be added." Version 1.0.58 for Mac ships these, and none of them is named in that notice or comes with its licence:

- **Squirrel.framework** (Squirrel.Mac, the updater Electron uses on macOS), **Mantle.framework** and **ReactiveObjC.framework**, in `Contents/Frameworks`. All three are under the MIT licence, which asks for its copyright notice to go with every copy.
- **@napi-rs/canvas**, with Google's **Skia** graphics library (BSD-3-Clause) inside, in `app.asar.unpacked`.
- npm packages inside `app.asar` that aren't in the notice's list, among them **castv2-client**, **mp4box**, **localforage** and **protobufjs**.

The Windows installer for 1.0.70 lists those npm packages now. It still doesn't name **Skia**, or `elevate.exe`, the helper from electron-builder (MIT) that it installs in `resources`.

### An "in-house" emulator that is someone else's work {#our-own-work-with-receipts}

Ampchor presented its PlayStation 2 emulator as its own. That emulator was **Play!**, written by Jean-Philip Desjardins since 2006 and already available as a libretro core.

Ampchor's licence notice says so: "Built from Ampchor's fork of Play!", from "the version libretro's buildbot ships". Ampchor made a few changes.

Since November 6, Play! is "retired", and Ampchor ships libretro's LRPS2, from the PCSX2 team, with "three commits on top".

Side by side:

:::compare
- . | At first | Now
- The emulator | Play! | LRPS2
- Whose work | Jean-Philip Desjardins, since 2006 | The PCSX2 team, from libretro
- Ampchor's part | A few changes | "Three commits on top"
:::

## Security problems in the app itself {#security-problems}

An app like Ampchor sits on your computer, runs a web server there, reads your whole media library and talks to the internet. How carefully it's built, and how honest it is about what it does, matters.

Everything below is in Ampchor 1.0.58 for Mac as installed, or the 1.0.70 Windows installer, or Ampchor's own [privacy policy](https://ampchor.com/privacy). Anyone can check it on their own copy.

### It fingerprints your computer, and didn't clearly tell you {#security-fingerprint}

Ampchor reads your computer's own hardware identity:

:::cards
- On a Mac | It reads the hardware UUID that macOS keeps for the machine (`IOPlatformUUID`).
- On Windows | It runs `reg query` for the `MachineGuid` that Windows gives the PC.
- On Linux | It reads `/etc/machine-id`.
:::

All three feed a function in the app called `getMachineFp`: a machine fingerprint.

Ampchor's privacy policy spells out what that fingerprint is for. "Whatever you chose about reports", every copy of Ampchor "checks in with our service when it starts and about every 6 hours after that".

It sends "a scrambled id of the computer it runs on", made "from the id your operating system gives the computer", so that "the same computer always gives the same scramble even after Ampchor is installed again".

Ampchor's servers keep codes made from your home network too. A person at Ampchor can then link devices together, and "decides whether to watch for the devices coming back, or to turn them off".

If the app reports that its developer tools were opened, "that copy is turned off automatically".

**None of this was clearly disclosed.** The app's first run asks about one thing: anonymous bug reports. It doesn't ask about a hardware fingerprint, a check-in every six hours, or a switch Ampchor can throw, and saying no to reports doesn't stop any of it.

The only description is in a web page you'd have to go looking for, and the version we read is dated **December 12, 2026**, two days after this article first went up and after Ampchor had already used that switch on us.

In our view, that's a serious privacy failure. An identifier tied to your hardware, which survives reinstalling the app, is exactly the kind of thing people are owed a clear notice and a real choice about.

In the EU, reading information like that from someone's device generally needs their consent unless it's strictly necessary for the service they asked for ([ePrivacy Directive, Article 5(3)](https://eur-lex.europa.eu/eli/dir/2002/58/oj)).

:::pull
A free media player with no account doesn't need to fingerprint your computer to play your films. It needs it to keep the power to turn your copy off.
:::

### Security switched off for every connection {#security-switched-off}

macOS has a protection called [App Transport Security](https://developer.apple.com/documentation/bundleresources/information-property-list/nsapptransportsecurity/nsallowsarbitraryloads): apps must use secure, encrypted connections unless they opt out.

Ampchor opts out of everything. Its `Info.plist` sets `NSAllowsArbitraryLoads` to true, which switches the protection off for **every connection the app makes**, to any server, anywhere.

It didn't need to. The same file already has its own exceptions for the app's local server (`localhost` and `127.0.0.1`), and even those accept encryption as old as TLS 1.0. The blanket switch goes far beyond them.

With it, macOS doesn't stop the app from loading or sending data over plain, unencrypted connections, which anyone on the same network can read or change.

You can see it on your own Mac with one command:

```
plutil -extract NSAppTransportSecurity xml1 -o - /Applications/Ampchor.app/Contents/Info.plist
```

### A private key anyone can read {#security-api-key}

`tmdb-key.json` is a 50-byte file holding a single thing: Ampchor's 32-character key for The Movie Database's API, in plain text, readable by every user on the computer. It's in the Mac app, and the same file ships in the Windows installer.

Anyone with a copy of the app has Ampchor's key, and can use it as if they were Ampchor. We haven't printed it here.

Keys like this are meant to stay on a company's own servers, behind its own service, where nobody else can read them.

Shipping one inside the app, as plain text in a file literally named after it, is a horrendous practice. It's among the first things anyone writing software for the public learns not to do, and in our view it shows how inexperienced the people building Ampchor are.

### Administrator rights, firewall changes and system tools on Windows {#security-windows}

The Windows app ships `elevate.exe`, a helper whose job is to run a program with administrator rights, and it has modes that relaunch Ampchor that way:

- one to apply Windows Firewall changes (`--ampchor-apply-firewall`)
- one to move files (`--ampchor-move-elevated`)

It also keeps a list of the system programs it's set up to run, among them:

- **PowerShell**
- the command prompt
- `netsh` (network and firewall settings)
- `reg` (the registry)
- `wmic`, `tasklist` and `netstat`
- `wevtutil` (the Windows event logs)

A media player that can raise itself to administrator, change your firewall and drive PowerShell needs to be held to a very high standard.

This is the same app that leaves its API key in a readable file, and that you can't inspect, because its code is closed and its terms now forbid looking.

### A home server that phones home {#security-phones-home}

Stop and think about what all of this adds up to. Do you really want a media server, software whose whole point is to keep your library at home, checking in with someone else's servers every six hours, under a fingerprint of your computer?

What privacy can you expect from software that answers to remote signals telling it whether it may run?

Now ask what happens if Ampchor itself is ever compromised. Every copy of the app takes instructions from Ampchor's servers, and updates itself from `updates.ampchor.com`.

Those updates are signed, and that helps, but only for as long as Ampchor keeps its signing keys and its servers safe.

Whoever controls them controls the off switch on every copy at once, and the channel that puts new code onto every computer running Ampchor.

On Windows, that's an app that can already raise itself to administrator, change the firewall and run PowerShell.

Those are risks with any software that phones home.

With Ampchor they come from a company only six months old, which shipped its API key in a readable file, switched off its users' connection security, and deleted public reports of security problems instead of answering them.

Judge for yourself how well it's likely to guard the keys to every copy of its app.

### Security reports that disappear {#security-reports}

We saw this ourselves, as it happened: comments on Ampchor's social media from people describing security problems they'd had with the app, deleted shortly after they were posted.

A company that takes security seriously answers reports like those, and fixes what they describe. Deleting them leaves everyone else using the app without the warning.

### A kill switch in the free app {#no-drm-no-kill-switch}

After we described its files in public, our copy of Ampchor's free app stopped working. It now opens to one message, "This copy of Ampchor has been turned off.", and a Quit button.

:::picture
![Ampchor's free app, opening to "This copy of Ampchor has been turned off." and a Quit button](/images/news/about-ampchor/turned-off.webp)
Our copy of Ampchor's free app, as it opens now.
:::

The free version has no account and no sign-up, yet it can be turned off remotely. How: the [hardware fingerprint and six-hourly check-in](#security-fingerprint) described above.

#### Not for any reason Ampchor gives

Ampchor's [privacy policy](https://ampchor.com/privacy) lists what the check is for: stopping "misuse of Ampchor, such as publishing a copy of the app or sharing a license or a download code".

It turns a copy off automatically only "if our app reports that developer tools were opened or a debugger was attached".

We did none of those things. On our copy, no developer tools were ever opened and no debugger was ever attached. We didn't publish the app, and we had no license or download code to share.

All we did was look at the files it installs, and then write about them in public.

So in our view, the flag the policy describes makes no sense for our copy.

Ampchor must have picked out our copy some other way, using information from outside anything its own policy describes, and switched it off anyway.

A company that writes careful rules about when it will turn your software off, then turns off a critic's copy outside them, is telling you how much those rules are worth.

In our view that means anyone who uses it can lose access to it, and to the library they've set up in it, at Ampchor's discretion. The terms say Pro lasts "for as long as Ampchor exists".

We're not aware of any rule that makes building a competing app grounds for being switched off. Nor is telling a company uncomfortable truths: about how it treats user feedback, how it handles security problems, and how it used other people's copyrighted work to sell itself.

None of that is a reason to single out a critic and silence them. Doing it doesn't make the problems go away. It only shows how Ampchor deals with being criticised.

#### Deleted comments

People who reported security problems with Ampchor on its social media saw their comments deleted. More on that under [security reports that disappear](#security-reports).

## What you pay for

### Pro, sold as "lifetime" for as long as Ampchor exists {#there-will-never-be-a-wittymediaserver-pro}

Ampchor's [website](https://ampchor.com) says "No ads, no subscriptions." **Ampchor Pro** costs $99, or $49.50 in the launch sale, and is billed as "Lifetime. No subscription."

The [terms](https://ampchor.com/terms) define how long that is: Pro lasts "for as long as Ampchor exists".

### Watching away from home sits behind a paywall {#nothing-behind-a-paywall}

The free app works at home. Pro is what adds "your movies, shows, AmpTV and games away from home", "share with friends and family" and "unlimited devices".

Watching your own films on your own phone, outside your own house, is the part Ampchor charges for.

### Paid remote access, for an app that is already a website {#remote-access-is-free-all-of-it-forever}

The first file in the app's `Resources/standalone` folder is `server.js`: a Next.js web server, with the pages it serves in `.next` and `public`. When Ampchor opens, it starts that server on your computer, and Electron, which is built on the Chromium web browser, shows its pages.

Every screen of Ampchor's desktop app is a web page.

Read that again. Ampchor already *is* a website. It runs a web server on your computer and shows you its pages in a browser it ships with.

The only thing standing between that website and the browser on your phone, your TV or your laptop is a decision Ampchor made.

**There is no excuse.** The server is written. The pages are written. They're running every time you open the app. Letting another device reach a web server that's already running is about as small a change as software gets.

:::pull
This isn't a feature that's hard to build. It's a feature that's already built and deliberately kept behind a locked door.
:::

We've watched people ask Ampchor for a web interface on its TikTok and Reddit, again and again. What came back each time was a reason not to. Not one of those reasons survives a look inside the app's own folder, because the web interface they're asking for is the one they're already using.

So why lock it to one window on one computer? Look at what Pro sells: watching "away from home", "share with friends and family", "unlimited devices". A web page any browser could reach would give much of that away.

In our view that's the real reason, and the only one left standing: remote access is held back on purpose, so Ampchor can sell it back to you.

That isn't a missing feature. It's a paywall built around one the app already has.

## Their side, and ours

### An open-source announcement, and features that already existed {#nothing-new}

#### The announcement

This is our own account, as it happened. Ampchor blocked us. Then, of our building an open-source alternative to its app, it said: "it's giving mental illness".

It then posted a video announcing that it would become open source, and in it referred to WittyMediaServer without naming it. WittyMediaServer has been open source since its first commit.

We kept a copy of that video, and we'll link it here once it's on the Internet Archive. Until Ampchor publishes its code, the licence notice in the versions we looked at still says "Ampchor itself is proprietary".

#### None of it is new

Most of what Ampchor sells has been done before, often years before, in free and open-source projects:

:::cards
- TV channels made from your own media | That's what AmpTV does: [Broadcaster](https://github.com/BuiltByTed/Broadcaster) (2021) builds 24/7 channels from a local library, with a retro TV-style web page to watch them in. [dizqueTV](https://github.com/vexorian/dizquetv) (2020), [ErsatzTV](https://github.com/ErsatzTV/ErsatzTV) (2021) and [Tunarr](https://github.com/chrisbenincasa/tunarr) (2024) do the same.
- DVD and Blu-ray playback | [VLC](https://www.videolan.org/vlc/) has played DVDs, menus included, for many years, and Blu-ray discs through VideoLAN's own [libbluray](https://code.videolan.org/videolan/libbluray). How both kinds of disc are laid out is documented in the open.
- Games | [RetroArch](https://github.com/libretro/RetroArch) and its libretro cores have run console games since 2010. Ampchor's own emulators come from libretro, as its licence notice says.
- A media server for the whole house | [Jellyfin](https://jellyfin.org), [Plex](https://www.plex.tv), [Emby](https://emby.media) and [Kodi](https://kodi.tv), which began as Xbox Media Center in the early 2000s.
:::

#### Where we stand

We aren't unique either. WittyMediaServer's design and features draw heavily on Jellyfin, Plex, Emby and Kodi, and we say so. Its DVD and Blu-ray players are our own code, written from the discs' published structure, with [the source](https://github.com/wittywilla/WittyBluray) there to read.

Building on what came before is how this kind of software gets made. It just isn't something to sell as new.

### Ampchor's side {#ampchors-side}

Ampchor answered our requests to take down the copyrighted artwork by saying no, then stopped replying, and later blocked us.

When the artwork did come down, it said nothing to us and made no public statement.

Apart from the remark quoted above, it hasn't responded to any of this. If it wants to, we'll add its reply.

### A note from us {#a-note-from-us}

We said at the start that we make a media server too. WittyMediaServer is open source under the AGPL: [every line is on GitHub](https://github.com/wittywilla/WittyMediaServer), and no copy of it can be switched off.

#### If you want to spend money on a media server, spend it on people who've earned it

[Donate to Jellyfin](https://opencollective.com/jellyfin), or buy [Plex Pass](https://www.plex.tv/plex-pass/) or [Emby Premiere](https://emby.media/premiere.html).

Those teams have spent years building the things Ampchor now sells as new, and they've done it without calling the people who criticise them mentally ill.

Any one of them is a far better place for your money than Ampchor.

#### A word about AI, because it matters here {#a-word-about-ai}

Look back at what's laid out above. A company less than five months old shipped a media server, a live-TV guide, game emulation, disc playback and apps for Mac, Windows, Linux and phones. In it:

- An API key left in a file anyone can open.
- Security turned off for every connection.
- Open-source parts bundled in without their credits.
- Emulators lifted from other projects with "a few changes" and "three commits on top", then called in-house.
- A website wrapped in a desktop app, and the one obvious step, letting a browser reach it, never taken.

Plenty of developers will recognise that pattern. It's what you tend to get when code is produced faster than anyone reads it, by someone who can't always explain what it does.

Ampchor has never been open about whether AI coding tools wrote its app. Companies proud of how their software is made usually tell you.

**We'll say it plainly: we strongly suspect that much of Ampchor was written with AI, whatever its developer may claim.**

It isn't only a hunch. We saw evidence of AI coding tools in older copies of the app that Ampchor distributed. We didn't properly archive those copies at the time, so we can't show them here, and we're telling you that rather than pretending otherwise.

On top of that, the inexperience on show in everything above, from the key in a readable file to the security switched off and the emulators passed off as in-house, writes that story on the wall in large letters.

We'd rather be straight with you: **WittyMediaServer is built with heavy use of AI tools.** We say so here and in the open, because a lot of people distrust software made that way, and they have every right to know before they trust it with their library.

Our problem with Ampchor was never the tools anyone might use. It's a company that won't tell you how its software is made, and sells it to you as its own craft.

#### If we ever take donations

They won't buy features, and they won't unlock access. Nothing in WittyMediaServer will ever sit behind them. We'll only take them from people who understand exactly what they're supporting: software that is free, open source, and made with heavy use of AI tools.

Whatever you choose, choose software you're allowed to look inside, made by people who are honest about how it's made, and that keeps working whether or not its makers like you.
