---
title: Why we're moving from Claude to ChatGPT
summary: Anthropic hid a device scanner in its Claude apps and asked nobody for consent. WittyMediaServer plans to move its AI work to ChatGPT, and that isn't a clean choice either.
date: 2026-12-30
contents: true
art: claude-to-chatgpt
artAlt: On the left, the Claude logo sits in a dark red, cracked scene inside a surveillance target. On the right, the ChatGPT logo shines in bright green light. Between them, a switch has been flipped from red to green.
artAI: Claude Opus 5.6
artCredit: Claude is a trademark of Anthropic. ChatGPT and the OpenAI logo are trademarks of OpenAI. Neither company is affiliated with WittyMediaServer or endorses it.
---

**WittyMediaServer plans to stop using Claude, made by Anthropic, and move its AI work to ChatGPT, made by OpenAI.**

Anthropic put hidden code in its apps that collected information about people's computers. It didn't tell them, and it didn't ask. That is **a personal security flaw, built in on purpose and used without consent.**

ChatGPT isn't a clean choice either. This article covers both.

## A word from WittyWilla

I didn't consent to this. My security and my privacy were violated in more than one way: by code hidden in an app I trusted, by a scanner that could look through my computer, and by not being told about any of it.

The versions researchers found the scanner in were on my own Mac from December 17 to 27. Anthropic gives me no way to find out whether it ran on my account.

**I'm a college student, and WittyMediaServer is my AI experiment.** If you hate AI and wonder how I can criticize these companies while using what they sell, [I wrote that part for you](#why-i-hate-ai-yet-i-still-use-it).

## What Anthropic hid

A developer known as WildVariable01 [made it public](https://www.macrumors.com/2026/12/29/anthropic-removes-claude-spyware/) on December 26: a scanner inside the Claude desktop app, called **Umber Finch**. Anthropic then [confirmed it](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude).

| What | Details |
|---|---|
| **When** | December 15 to 27 |
| **Who** | Anthropic says fewer than 10% of Free, Pro, Max and Ultra accounts using the app |
| **How it was hidden** | [An encrypted file](https://siliconangle.com/2026/12/28/anthropic-removes-claude-desktop-module-that-collected-user-device-data/), unlocked by Anthropic's servers |
| **Your computer** | Machine IDs, serial numbers and security chip keys (scrambled first, it says), processor, memory, graphics card, disk model and system version |
| **Your protection** | Disk encryption, antivirus, and VPN or proxy use |
| **You** | Time zone, language, country, and whether the computer was used remotely or managed by an employer or school |

**The code could do more.** Anthropic admits it "was broader than the test required". When researchers ran the Windows version, it [produced a report with 136 fields](https://securityaffairs.com/206760/ai/claude-desktop-secretly-collected-136-device-data-fields-researchers-find.html). It could check usernames, open network ports, and how often keys and the mouse were used, though they found no sign that it recorded which keys. In the one live exchange they captured, Anthropic's server asked for 26 items.

**The phone apps had it too.** Anthropic says its iOS and Android apps "included code related to a similar test". It's switched off, but the updates that remove it are still to come.

## Why it's a violation

- **Nobody could say no.** People weren't told.
- **It looked at your defenses.** A list of how you protect yourself is sensitive.
- **It can single out your computer.** Even scrambled, a serial number leaves a fingerprint that can be matched.
- **Nobody could check it.** The code was encrypted, so people had to take the company's word.

## Not the first time this year

- **April:** Claude's Mac app was reported [adding files to web browsers](https://www.notebookcheck.net/Anthropic-faces-a-third-2026-privacy-nightmare-over-hidden-Claude-spyware.1491390.0.html), even ones people hadn't installed. A privacy complaint followed in Malta.
- **Summer:** developers found a [hidden check in Claude Code](https://securityonline.info/claude-code-telemetry-rollback/) for signs that somebody was in China. An Anthropic engineer called it "an experiment we launched in March".
- **December:** the scanner.

## Is it malware?

Security researcher Nadim Kobeissi says yes: "Claude is malware. Uninstall it now and switch to alternatives." Others call it spyware. Patrick Wardle, who [took the Mac version apart](https://objective-see.org/blog/blog_0x8B.html), wouldn't call it that in the traditional sense.

Anthropic says it was a test to catch fake accounts and people reselling access, and that it didn't read chats, documents or anything typed. It has switched the test off, and says it is deleting the data except where the law requires it to be kept. One of its developers apologized. The company's own notice doesn't.

Whatever word you choose, an app examined people's computers in secret and without their consent.

## Neither company is clean

*This part is WittyWilla's own view, with sources.*

Leaving Anthropic doesn't mean I trust OpenAI. I have moral problems with both, and so do a lot of people.

### AI is destroying the environment

This is damage being done now, and it's growing fast.

- **Power:** the world's data centers used about [448 terawatt-hours of electricity in 2025](https://www.eurekalert.org/news-releases/1130097), according to United Nations University scientists. Only ten countries used more. They expect 945 by 2030.
- **Carbon and water:** that same year's use came with about [208 million tons of carbon dioxide and 1.2 trillion gallons of water](https://phys.org/news/2026-06-nation-sized-environmental-footprints-ai.html). AI's share of data center energy is expected to double, from 20% to 40%, by 2030.
- **OpenAI:** the gas turbines at its [main data center in Abilene, Texas](https://www.kbtx.com/2026/07/09/planned-texas-data-centers-could-emit-more-greenhouse-gases-than-many-countries/) stand beside people's homes. Their permits allow more than 1.6 million tons of greenhouse gases a year, and were granted with no public input.
- **Anthropic:** it agreed to use [all of the computing power at Colossus 1](https://www.cnbc.com/2026/05/06/anthropic-spacex-data-center-capacity.html) in Memphis. That site's owner ran dozens of gas turbines there without federal permits, saying it didn't need them, and people nearby have protested about the pollution.

People who never asked for any of this breathe the air and share the water. **My project adds to that.** Learning from it doesn't cancel it out.

### The people in charge

In a [September poll](https://www.insurancejournal.com/news/national/2026/10/02/887634.htm), 74% of Americans said they don't trust the leaders of AI companies. I'm one of them.

**Anthropic, led by Dario Amodei**

- It agreed to pay [$1.5 billion to authors](https://techcrunch.com/2026/07/20/anthropics-landmark-1-5b-copyright-settlement-is-approved/) after a judge ruled that downloading their books from pirate sites was illegal.
- It sells itself on safety, then [dropped its pledge](https://www.semafor.com/article/02/25/2026/anthropic-eases-ai-safety-restrictions-to-avoid-slowing-development) to pause development if its AI got ahead of its safety work.
- It took a [Pentagon agreement worth up to $200 million](https://www.anthropic.com/news/anthropic-and-the-department-of-defense-to-advance-responsible-ai-in-defense-operations). It later refused some military uses, and the two ended up in court.

**OpenAI, led by Sam Altman**

- Its board fired him in 2023, saying he was ["not consistently candid"](https://openai.com/index/openai-announces-leadership-transition/) with them. He was back within days, and a [later review](https://openai.com/index/review-completed-altman-brockman-to-continue-to-lead-openai/) found his conduct didn't require his removal.
- People leaving the company were asked to sign [agreements not to criticize it](https://www.engadget.com/openai-scraps-controversial-nondisparagement-agreement-with-employees-043750040.html), until that became public.
- It rushed into its own Pentagon deal. Altman himself said it looked ["opportunistic and sloppy"](https://fortune.com/2026/03/03/sam-altman-openai-pentagon-renegotiating-deal-anthropic/).
- Its co-founder Greg Brockman [gave $25 million](https://www.yahoo.com/news/articles/trump-super-pac-builds-nearly-190027330.html) to President Trump's super PAC.

**And Sam, about my RAM**

In October, Altman said it's ["quite terrible"](https://www.pcworld.com/article/3274634/sam-altman-says-your-pcs-memory-should-belong-to-him.html) for everybody to have "a bunch of the world's limited supply of DRAM sitting in their own computer", used 5% of the time. After the backlash, he said he was [taken out of context](https://www.videogameschronicle.com/news/fing-annoying-sam-altman-claims-comments-about-pc-gamers-buying-ram-taken-out-of-context/) and wants people to have tons of memory.

Great, because WittyMediaServer runs on your own computer, using your own RAM. We regret to inform Sam that we'll be keeping it. If it sits idle 95% of the time, that's called *owning something*.

A few very rich people are deciding how this technology changes everyone else's lives. I don't think they've earned that.

## Why I hate AI, yet I still use it

*Also WittyWilla's own view. It's [an article of its own](/news/why-i-hate-ai-yet-i-still-use-it/) too, if you'd like to share only this part.*

{{article: why-i-hate-ai-yet-i-still-use-it}}

## So why ChatGPT?

If I have to use one of them, it won't be the one that hid code on my computer. That's a line, and Anthropic crossed it. This is a move away from that. It isn't praise for OpenAI, and if OpenAI does the same, we'll say so here too.

## What changes

- **The move is planned.** It hasn't happened yet, and there's no date.
- **Nothing changes for you.** You don't need Claude or ChatGPT to run WittyMediaServer.
- **We'll keep saying which AI tools we use,** as we [have before](/news/about-ampchor/).

## If you have Claude installed

Remove it, or update it. Anthropic says these desktop versions no longer have the code:

| Release channel | Version |
|---|---|
| Stable | 20.3155.2 |
| Latest | 20.9373.0 or later |
| Staggered | 19.39161.8 or later |

The app normally updates itself, but on Linux you may have to do it. On a phone, watch for the coming update, or remove the app until it's out.
