---
title: Why we're moving from Claude to ChatGPT
summary: Anthropic hid a device scanner in its Claude apps, and nobody was asked for consent. It's a personal security and privacy violation, and the third such case this year. WittyMediaServer plans to move its AI work to ChatGPT.
date: 2026-12-30
art: claude-to-chatgpt
artAlt: On the left, the Claude logo sits in a dark red, cracked scene inside a surveillance target. On the right, the ChatGPT logo shines in bright green light. Between them, a switch has been flipped from red to green.
artCredit: Claude is a trademark of Anthropic. ChatGPT and the OpenAI logo are trademarks of OpenAI. Neither company is affiliated with WittyMediaServer or endorses it.
---

WittyMediaServer is built with heavy use of AI tools, and we've [said so openly](/news/about-ampchor/). Until now, the main one has been Claude, made by Anthropic. **We plan to stop using it and move that work to ChatGPT, made by OpenAI.**

The reason is simple. Anthropic put hidden code in its apps that collected information about people's computers. **It didn't tell them, and it didn't ask.** Other people had to find it.

We're calling this what it is to the people it happened to: **a personal security flaw, built in on purpose and used without consent.**

## A word from WittyWilla

I didn't consent to this. My security and my privacy were violated, and in more than one way: by code hidden in an app I trusted, by a scanner that could look through my computer, and by not being told about any of it.

The versions researchers found the scanner in were on my own Mac from December 17 to 27. Anthropic gives me no way to find out whether it ran on my account. I shouldn't have to wonder.

## The hidden scanner

On December 26, a developer known as WildVariable01 [made public](https://www.macrumors.com/2026/12/29/anthropic-removes-claude-spyware/) a component inside the Claude desktop app called **Umber Finch**. Anthropic has since [confirmed it](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude). It ran from December 15 to 27 on what Anthropic says was fewer than 10% of Free, Pro, Max and Ultra accounts using the app.

**It was hard to see.** The scanner [shipped as an encrypted file](https://siliconangle.com/2026/12/28/anthropic-removes-claude-desktop-module-that-collected-user-device-data/), and the key to unlock it came from Anthropic's servers. Somebody looking through the app couldn't read what it did.

**Anthropic says it collected:**

- machine IDs, hardware serial numbers and security chip keys, which it says were scrambled (hashed) first
- the processor, memory, graphics card and disk model
- the system version, and whether the disk was encrypted and antivirus was present
- whether a VPN or proxy was in use
- time zone, language and country
- whether the computer was used remotely, or managed by an employer or school
- whether tools for disguising a device were present

**The code could do more than that.** Anthropic admits it "was broader than the test required" and could have reached data it says it didn't collect. When researchers ran the Windows version themselves, it [produced a report with 136 fields](https://securityaffairs.com/206760/ai/claude-desktop-secretly-collected-136-device-data-fields-researchers-find.html). Among the things it could check were usernames, open network ports, and how many times keys and the mouse were used within a few seconds. They found no sign that it recorded which keys were pressed. In the one live exchange they captured, Anthropic's server asked for 26 items.

## Why it's a personal security problem

- **Nobody could agree to it.** People weren't told, so they had no chance to say no.
- **It looked at how you protect yourself.** Disk encryption, antivirus and VPN use are your defenses. A list of them is sensitive.
- **It can single out your computer.** Serial numbers and machine IDs stay the same for years, and hashing them still leaves a fingerprint that can be matched.
- **It reached further than it needed to,** by Anthropic's own account.
- **You couldn't check it.** The code was encrypted, so people had to take the company's word for what it did.

## It was in the phone apps too

Anthropic's notice also says its iPhone, iPad and Android apps "included code related to a similar test". It says that code is switched off, and that updates to remove it are still to come.

## Not the first time

- **April:** a privacy consultant reported that Claude's Mac app was [adding files to web browsers](https://www.notebookcheck.net/Anthropic-faces-a-third-2026-privacy-nightmare-over-hidden-Claude-spyware.1491390.0.html), including browsers people hadn't installed, to give its extension access in advance. A privacy complaint followed in Malta.
- **Summer:** developers found a [hidden check in Claude Code](https://securityonline.info/claude-code-telemetry-rollback/), Anthropic's programming tool. It looked for signs that somebody was in China or using certain servers. An Anthropic engineer called it "an experiment we launched in March". It was removed after it was found.
- **December:** the scanner described above.

In both the summer and December cases, the code went out without people being told, and was withdrawn after somebody outside the company found it.

## Is it malware?

Some security researchers say yes. Nadim Kobeissi wrote: "Claude is malware. Uninstall it now and switch to alternatives." Others have called it spyware. Patrick Wardle, who [took the Mac version apart](https://objective-see.org/blog/blog_0x8B.html), said he wouldn't call it spyware in the traditional sense, and found Anthropic's explanation plausible.

Whatever word you choose, the facts don't change. An app examined people's computers in secret and without their consent. That's a violation of their personal security and privacy.

## What Anthropic says

Anthropic says this was a test to catch fraud: fake accounts, and people reselling access. It says it didn't read chats, documents or anything people typed. It has switched the test off, removed the code from the desktop app, and says it is deleting what it collected, except where the law requires it to be kept.

An Anthropic developer, Addy Osmani, apologized publicly. The company's own notice doesn't apologize. It also doesn't say whether anyone was told beforehand, and [there is no way to find out](https://www.macrumors.com/2026/12/29/anthropic-removes-claude-spyware/) whether your account was included.

## Why this matters to us

People run WittyMediaServer because they want their media, and what they do with it, to stay their own business. We ask modules to say what they want to reach before you install them. We can't hold to that and shrug when a tool we rely on hides what it's doing.

## What changes

- **We plan to move our AI work from Claude to ChatGPT.** It hasn't happened yet, and we don't have a date.
- **Nothing changes in how you use WittyMediaServer.** Claude is a tool used to write the project. You don't need it, or ChatGPT, to run the server.
- **We'll keep saying which AI tools we use.**

## If you have Claude installed

Update it, or remove it. Anthropic says these desktop versions no longer have the code: **20.3155.2** on the stable channel, **20.9373.0** or later on the latest channel, and **19.39161.8** or later on the staggered one. The app normally updates itself, but on Linux you may have to do it yourself. On a phone, watch for the coming update, or remove the app until it's out.
