---
title: About Ampchor, and what's inside it
summary: Ampchor is a paid media app that sold itself with other people's films and shows, ignored requests to stop, and then switched off our copy of its free app after we described the files it ships. Here's what happened, what anyone can see in the app, and why we think you should be careful.
date: 2026-12-10
draft: true
---

People keep asking us about **Ampchor**, a closed-source media app for Mac, Windows, Linux and phones, so here is what happened between us and them, and what anyone can check for themselves. Where something is our opinion, we say so. Where it's something we saw ourselves, as it happened, we say that too. Everything else links to where you can see it.

**Selling with other people's work.** Ampchor's [old website](https://archive.ph/MgaLz), with a Pro upgrade and a Patreon at the top of every page, showed its app full of other people's work. Ampchor owns none of it. Counting only what's plainly commercial, that's more than 40 titles:

- **The first thing you saw** was the poster of a major studio's animated feature, beside the key art of a streaming drama series.
- **"What media does Ampchor support?"** answered with a video game's box art, a pop star's album cover and music video, two classic rock albums, a best-selling novelist's audiobook, pages from a superhero comic and a film still.
- **Screenshots of the app** showed a row of studio film posters, among them two films from one of the biggest fantasy series ever made, and a recent science-fiction film. They also showed a 2010 drama's page, complete with its official synopsis and rating, and genre tiles cut from stills of a superhero film, two animated films and an anime film.
- **AmpTV, its live-TV feature,** was shown with a guide of about 15 well-known series and films, listed by name with real episode titles. It also showed a frame from a streaming series, with its subtitles, and a frame from a fantasy series on a phone.
- **"On your TV"** used the logos of three real US TV networks as channel numbers, with their shows and a handful of studio films on the guide, over a still from a drama series.
- **Short videos** were shown with a stranger's clip, made for another app, with its creator's handle still on it.

The archived page shows all of it. Ampchor has never said it had permission to use any of it, and we don't believe it did.

Here is how it looked, as Ampchor showed it.

*A note on these pictures: we own no rights in any of the artwork, logos or video in them. They belong to their owners. We include them because this is news reporting and criticism, and the pictures are the evidence: they show what Ampchor used to sell its app. That is fair use under US copyright law, which names news reporting and criticism as fair uses ([17 U.S.C. § 107](https://www.law.cornell.edu/uscode/text/17/107)).*

![Ampchor's old home page: a studio's animated film poster, a drama series' key art and a TV guide made from real networks' logos and shows](/images/news/about-ampchor/old-site-home.webp)

*Ampchor's old home page, with Pro and Patreon at the top: an animated studio film's poster in the middle, a drama series' key art, a stranger's short video, and a TV guide made from three real networks' logos and shows.*

![Ampchor's old "What media does Ampchor support?" section, every kind of media shown with commercial artwork](/images/news/about-ampchor/old-site-media.webp)

*"What media does Ampchor support?": every kind of media shown with commercial artwork, a game's box art, album covers, a music video, an audiobook and a comic among them.*

![Ampchor's old "Where can I use Ampchor?" section: screenshots of the app full of studio film posters and album covers](/images/news/about-ampchor/old-site-devices.webp)

*"Where can I use Ampchor?": the desktop app full of studio film posters, the phone app with classic rock albums, and the TV app on a 2010 drama's page.*

![Ampchor's old AmpTV page: a guide of well-known series and films, and a frame from a streaming series with its subtitles](/images/news/about-ampchor/old-site-amptv.webp)

*AmpTV: a guide of well-known series and films by name, with real episode titles, and a frame from a streaming series, subtitles and all.*

![Ampchor's old "On your TV" section: real US TV networks' logos as channel numbers, with their shows on the guide](/images/news/about-ampchor/old-site-on-your-tv.webp)

*"On your TV": real networks' logos as channel numbers, their shows on the guide, and a still from a drama series behind it.*

**Taking money for a year.** The sale wasn't the first time Ampchor took money. Its [Patreon](https://www.patreon.com/cw/Ampchor), started about a year ago, charges members for a "fast track" into Ampchor's private beta. The archived site has that Patreon link at the top of every page, right above the borrowed artwork. So Ampchor has been taking money with other people's work as its shop window for far longer than one sale.

**Fifteen days of sales.** On **13 November 2026** Ampchor [announced](https://www.tiktok.com/@ampchor.com/video/7707816100834086158) and started selling **Ampchor Pro** in a Black Friday sale, with that page as its sales pitch. The artwork stayed up until **28 November**: fifteen days of taking money with other people's films, shows, music and games as the shop window. To us it looked like a cash grab: sell as much as possible while the borrowed artwork did the selling, then take it down.

**Asked, ignored, reported.** We asked Ampchor to take that artwork down **11 times**: eight times on its Patreon and TikTok, its main channels and the places it points people to for contact, and three times by email. It said no, then stopped answering. So we told the owners of the artwork what was being used, and where.

**The quiet switch.** On 28 November Ampchor's [current website](https://ampchor.com) replaced the artwork with public-domain and Creative Commons media, without a word about why. Swapping it out after the sale had run for two weeks doesn't change what was sold with it.

**Asking for disc copies.** In a [video Ampchor posted](https://archive.org/details/original-sound-23a-9e) (archived copy), its developer asked viewers to send in ISO copies of their DVDs and Blu-ray discs. A disc image of a commercial film is a full copy of that film, and handing one to a stranger is something copyright law in most countries doesn't allow. A company that wants to be trusted with your media library shouldn't be asking for them.

Ampchor isn't somewhere that's out of reach of those laws, either. The public record for its domain, ampchor.com, gives the owner's address as **Oregon, in the United States**. US copyright law gives only the people who own a film the right to copy it and hand out copies ([17 U.S.C. § 106](https://www.law.cornell.edu/uscode/text/17/106)), and a DVD or Blu-ray image sent to a stranger is exactly that kind of copy. In our view, asking the public to send them in is asking people to break that law, and to break it for Ampchor.

**Looking inside an app isn't reverse engineering.** A Mac app is a folder. Right-click it, choose **Show Package Contents**, and you can see every file it puts on your computer: no tools, no decompiling, nothing taken apart. That's all we did. Inside Ampchor 1.0.58 for Mac you'll find:

- A copy of **Electron**, with a complete **Next.js** website and its web server in `Resources/standalone`. More on that below.
- Licence notices, in a file Ampchor wrote itself: `Resources/THIRD_PARTY_LICENSES.md`.
- A file named `tmdb-key.json` holding Ampchor's key for The Movie Database's API, readable by anyone who opens the folder.
- An `Info.plist` that turns off macOS App Transport Security for every connection (`NSAllowsArbitraryLoads`), not only the app's own local server.

Reading the files a company gives you is not reverse engineering. Ampchor's [terms](https://ampchor.com/terms) now say "do not reverse-engineer, decompile, disassemble", but they're dated **30 November 2026**. The earlier terms said nothing about it. [SCREENSHOT OF THE TERMS BEFORE AND AFTER, TO COME.] The clause was added after we said publicly what's in the app.

**Then they switched us off.** Since then, our copy of Ampchor's *free* app opens to one message: "This copy of Ampchor has been turned off." There's a Quit button and nothing else.

![Ampchor's free app, opening to "This copy of Ampchor has been turned off." and a Quit button](/images/news/about-ampchor/turned-off.webp)

*Our copy of Ampchor's free app, as it opens now.*

 The free version has no account and no sign-up, yet Ampchor can still turn it off from afar. In our view that's the real lesson: if you annoy the company, your "free" app, and your way into your own library, can stop working. Ampchor Pro is sold "for as long as Ampchor exists", on the same terms.

**Criticism disappears.** We saw this ourselves, as it happened: comments on Ampchor's social media from people describing security problems they'd had with the app, deleted shortly after they were posted. To us it looks like Ampchor deals with criticism by removing it rather than answering it. If you've had a problem with Ampchor, keep a copy of what you wrote.

**Missing credits.** Ampchor's licence notice ends: "If a component is missing, contact Ampchor and it will be added." Some are missing. Version 1.0.58 for Mac ships these, and none of them is named in that notice or comes with its licence:

- **Squirrel.framework** (Squirrel.Mac, the updater Electron uses on macOS), **Mantle.framework** and **ReactiveObjC.framework**, in `Contents/Frameworks`. All three are under the MIT licence, which asks for its copyright notice to go with every copy.
- **@napi-rs/canvas**, with Google's **Skia** graphics library (BSD-3-Clause) inside, in `app.asar.unpacked`.
- npm packages inside `app.asar` that aren't in the notice's list, among them **castv2-client**, **mp4box**, **localforage** and **protobufjs**.

The Windows installer, version 1.0.70, lists those npm packages now. It still doesn't name **Skia**, or `elevate.exe`, the helper from electron-builder (MIT) that it puts in `resources`.

**An "in-house" emulator that wasn't.** Ampchor presented its PlayStation 2 emulator as its own. That emulator was **Play!**, written by Jean-Philip Desjardins since 2006 and already available as a libretro core. Ampchor's own licence notice says so: "Built from Ampchor's fork of Play!", from "the version libretro's buildbot ships". Ampchor made a few changes. That doesn't make someone else's emulator in-house. Since 6 November Play! is "retired", and Ampchor ships another project's emulator instead: libretro's LRPS2, from the PCSX2 team, with "three commits on top".

**It's already a website.** Open the app's folder and the first thing in `Resources/standalone` is `server.js`: a Next.js web server, with the web pages it serves in `.next` and `public`. When you open Ampchor, it starts that server on your own computer, and Electron, which is Chromium, a web browser, shows you the page. Every screen in Ampchor's desktop app is a web page.

So there is no technical reason Ampchor can't be opened in a browser on another computer, a TV or a phone. The server is there, and the pages are there. All that's missing is permission to reach them. We've watched people ask for one on Ampchor's TikTok and Reddit, and what they've had back is reasons not to build it. In our view those are excuses. What a web interface would actually change is money: **Pro**, at $49.50 in its launch sale, is mostly access "away from home", and a page any browser could reach would let people use the free remote-access tools many already use instead. A web interface isn't missing because it's hard. It's missing because Ampchor charges for the way around it.

**What we'd suggest.** Your media library deserves software you can look inside without being punished for it, and that keeps working whether or not its makers like you. WittyMediaServer is open source under the AGPL: every line is [on GitHub](https://github.com/wittywilla/WittyMediaServer), you can read it, change it and run it however you like, and nobody can switch your copy off.
