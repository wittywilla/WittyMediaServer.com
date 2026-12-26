// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// Reaching your server from away, peer to peer: a section for the home page and a page at /remote/.
// Every fact comes from the server's docs/REMOTE.md ("Peer-to-peer connections") and docs/P2P.md,
// and the apps' CHANGELOG for which apps have it; nothing is claimed beyond them.
import { page, pageHead, sectionHead, btn, icon, shotImg, credit } from '../layout.mjs'
import { esc } from '../util.mjs'
import { inline } from '../markdown.mjs'

const md = (s) => inline(s)
const guide = (hash = '') => `/docs/remote/${hash}`
const DESIGN = 'https://github.com/wittywilla/WittyMediaServer/blob/master/docs/P2P.md'

// How an app finds its way to the server, best first (P2P.md, "The layers").
const LAYERS = [
  ['home', 'At home', 'On your own network, the app talks to your server as usual. None of this is needed.'],
  ['network', 'Straight there', 'Away from home, your device connects directly to your server where your internet connection allows it.'],
  ['server', 'Your router lets it in', 'Many routers can be asked to open one way in. Your server asks for you, and closes it when you turn this off.'],
  ['devices', 'Both sides knock at once', 'Your device and your server reach out at the same moment, so both routers let the connection through. This works with most home and mobile networks.'],
  ['users', 'A relay, last', 'A relay is a computer that passes the connection along. Here it is another person’s WittyMediaServer, offered to help. It is slow, and it can’t see what you watch.'],
]

// What protects it (REMOTE.md and P2P.md, "The security model").
const SAFETY = [
  ['lock', 'Encrypted all the way', 'Only your device and your server can read what passes. A relay in between can’t read it, change it or pretend to be your server.'],
  ['shield', 'Only devices you approved', 'Your server keeps a list of devices that may connect. Anything else is turned away, and strangers never see a sign-in page.'],
  ['users', 'Still a password', 'Being on the list signs nobody in. An approved device still has to sign in, as from anywhere outside your home.'],
  ['tv', 'Always “away”', 'A peer-to-peer connection always counts as away from home, however it arrives: the limits for viewers away from home apply, and password-free profiles don’t.'],
  ['server', 'Nothing until you turn it on', 'Off, there’s no connection, nobody is contacted and the router is asked for nothing. Turning it off closes everything and removes the port.'],
  ['list', 'Written down', 'Turning it on, each device added or removed, each invite and each refusal go in the server’s log. Removing a device cuts it off at once.'],
]

// Which apps have it (WittyMediaClient's CHANGELOG).
const APPS = [
  ['monitor', 'Desktop app', 'macOS, Windows and Linux. The title bar says how it’s connected: direct, or through a relay.'],
  ['phone', 'iPhone and iPad', '**You → From away** says how the server is being reached, and the app carries on where it was when it comes back to the screen.'],
  ['tv', 'Apple TV', 'The same, and a TV that has never been home joins with a code it shows.'],
  ['phone', 'Android', 'Phones, tablets and TVs. **You → From away**, invite links, and **Join from away** for a device that has never been home.'],
]

// The comparison, as REMOTE.md has it.
const COMPARE = {
  head: ['', 'Tailscale or NetBird', 'Peer to peer', 'Forwarding a port'],
  rows: [
    ['Who can reach the sign-in page', 'Devices on your private network', 'Devices on your server’s own list', '**Anyone on the internet**'],
    ['Set up on the router', 'Nothing', 'Nothing', 'A forwarded port'],
    ['An account with a company', 'Yes', 'No', 'No'],
    ['Who helps devices find each other', 'That company’s servers', 'Volunteers’ computers on a public network', 'Nobody: you give out an address'],
    ['How proven', 'Used by millions, audited', '**New in this release, never audited**', 'As old as the internet, and attacked constantly'],
    ['Works from a web browser', 'Yes', '**No: it needs the app**', 'Yes'],
    ['Works with every router', 'Nearly', 'With most. Not when both ends have a strict router and nobody offers a relay', 'If your provider gives you a real address'],
  ],
}

// Who is contacted, and what they can see (REMOTE.md "What it exposes", P2P.md "Who is contacted").
const CONTACTS = [
  ['A public network’s starting points', 'The way into the network where apps look up your server', 'Your server’s ID (its public name on that network), your home’s internet address, and that it runs WittyMediaServer'],
  ['Other people’s computers that keep that network’s address book', 'So your devices can look your server up', 'The same. One asked where your server is also sees the address of whoever asked'],
  ['Computers that dial back', 'Checking whether your server can be reached from outside', 'The addresses they were asked to try'],
  ['Relays', 'Introducing a device to your server; a community relay can carry the connection', 'Both internet addresses, when, and how much is sent. **Never what is sent**: it’s encrypted'],
  ['Your own router', 'Opening a port, if you leave that on', 'A request on your home network. Nothing leaves your home for it'],
]

const NOT_YET = [
  'Not tried across two real home routers. Hole punching is tested through a simulated firewall, and the whole path on the public network from one machine.',
  'No independent security audit, of this or of the libraries it’s built on.',
  'Community relays need owners to offer them, and none do yet. Without one, two strict routers can’t be joined.',
  'A TV joining by a code has only met its server on one machine.',
]

const table = ({ head, rows }, caption) => `<div class="table-wrap"><table>
  <caption class="sr-only">${esc(caption)}</caption>
  <thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${esc(first)}</th>${rest.map((c) => `<td>${md(c)}</td>`).join('')}</tr>`).join('\n  ')}</tbody>
</table></div>`

const layerList = () => `<ol class="p2p-layers">
      ${LAYERS.map(([i, t, p], n) => `<li><span class="p2p-step" aria-hidden="true">${n + 1}</span><span class="tile">${icon(i)}</span><div><h3>${esc(t)}</h3><p>${esc(p)}</p></div></li>`).join('\n      ')}
    </ol>`

// The page's path: the same ways as a numbered route, and a drawing of the two ends.
const routeMap = () => `<svg class="route-map" viewBox="0 0 640 170" role="img" aria-label="Your phone connects to your server by an encrypted connection, either directly or, as a last resort, through a relay.">
      <path class="route-direct" d="M112 108H528"/>
      <path class="route-around" d="M112 80C190 14 260 30 290 30M350 30C380 30 450 14 528 80"/>
      <g class="route-end"><rect x="56" y="46" width="48" height="90" rx="10"/><path d="M72 56h16M74 125h12"/></g>
      <g class="route-end"><rect x="536" y="52" width="60" height="36" rx="6"/><rect x="536" y="96" width="60" height="36" rx="6"/><path d="M548 70h.1M548 114h.1M564 70h20M564 114h20"/></g>
      <g class="route-relay"><circle cx="320" cy="30" r="24"/><path d="M308 30h24M325 23l7 7-7 7"/></g>
      <g class="route-lock"><circle cx="320" cy="108" r="22"/><path d="M311 106h18v12h-18zM314 106v-5a6 6 0 0 1 12 0v5"/></g>
      <text x="80" y="160">Your phone</text><text x="320" y="73">Relay</text><text x="566" y="160">Your server</text>
    </svg>`

const route = (list) => `<ol class="route route-${list.length}">
      ${list.map(([i, t, p], n) => `<li><span class="route-num">${n + 1}</span><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('\n      ')}
    </ol>`

/** The home page's section, right under the hero. */
export function homeRemote() {
  return `<section class="section p2p-home" aria-labelledby="p2p-home-title">
  <div class="wrap">
    <div class="p2p-panel">
      <div class="p2p-intro">
        <p class="eyebrow">New in 0.8.0-alpha · Remote access</p>
        <h2 id="p2p-home-title">Your server, from anywhere. Nothing to set up on the router.</h2>
        <p class="p2p-lead">Turn on peer-to-peer connections and the app on your phone, TV or laptop finds its own way home: <strong>no port forwarding, no rented server, and no account with anyone.</strong></p>
        <ul class="ticks">
          <li>${icon('check')}<span>Encrypted from end to end, to a key only your server holds</span></li>
          <li>${icon('check')}<span>Only devices you approved can connect, and they still sign in</span></li>
          <li>${icon('check')}<span>Always counts as away from home, with your limits for viewers away</span></li>
          <li>${icon('check')}<span>In the desktop, iPhone, iPad, Apple TV and Android apps. A browser away from home needs the app</span></li>
          <li>${icon('check')}<span>A TV that has never been home joins with a code it shows</span></li>
        </ul>
        <div class="btn-row">
          ${btn('/remote/', 'How it works', { kind: 'primary', iconName: 'arrow', after: true })}
          ${btn(guide('#turning-it-on'), 'Turn it on', { kind: 'ghost' })}
        </div>
      </div>
      <div class="p2p-path">
        <p class="eyebrow plain">How the app finds its way, best first</p>
        ${layerList()}
      </div>
    </div>
    <p class="p2p-note muted">Off until you turn it on. New in this release and never audited: if you’re happy to make an account, Tailscale is still the better-proven choice. <a href="/remote/#compare">How they compare</a>.</p>
  </div>
</section>`
}

// The next version ("Away from home"). From the server's docs/P2P.md and WittyRelay's docs, and from what was tried.
const NEXT_WAYS = [
  ['home', 'At home', 'On your own network, the app talks to your server directly. Nothing outside is involved.'],
  ['network', 'Straight there', 'Away from home, your device talks straight to your server over the internet, where both networks allow it.'],
  ['server', 'Through a relay', 'Some networks block that, such as in many hotels and offices. A relay, a computer that passes the connection along, gets around it. It can’t see what you watch.'],
]
const NEXT_IN = [
  ['phone', 'Scan a QR code', 'For a phone or tablet beside you. It works once, for fifteen minutes.'],
  ['copy', 'Send a file', 'For someone far away. The file is locked with a password, works for as long as you choose, and can ask you first.'],
  ['tv', 'Set up a TV from your phone', 'The TV shows a short code. Pick the TV on your phone, check that both show the same picture, and it is in. Nothing to type on the TV.'],
  ['list', 'Type a short code', 'For a device without a camera: it shows a code, and you type it on your server.'],
]
const NEXT_RELAYS = [
  ['users', 'A friend’s server', 'If their server can be reached from outside, they press one button and give you a code. Nothing to install.'],
  ['server', 'A small computer of your own', 'The smallest rented one is enough. From the first release, one line sets it up and shows a relay code as text and QR. Until then it runs in Docker.'],
]
// What the rewritten WittyRelay does: from its testing branch's README, CHANGELOG and docs.
const NEXT_RELAY_NEW = [
  ['copy', 'One code, no setup to type', 'A relay code, as text or QR, holds all a server needs. Give each friend their own, choose how many servers it lets in, and take it back at once. It can also travel as a password-protected .wittyrelay file.'],
  ['network', 'Made for strict networks', 'One port does it all, the one secure web pages use, so hotels, offices and schools are less likely to block it.'],
  ['server', 'Picks the best way', 'A direct connection is preferred to a relayed one. A connection carries on when the server’s address changes, and after a restart everyone knows to connect again.'],
  ['list', 'A page to run it from', 'How the relay is doing, its health, its limits and its codes, in your own browser. Changed limits apply to new connections without a restart.'],
  ['home', 'Browsers can come too', 'A web page can reach your server through the relay, and directly where both networks allow it.'],
  ['users', 'Open it to everybody, if you like', 'A public mode takes any server without a code, with monthly amounts so that it can’t run up a bill by itself. The project runs none.'],
]
export const relayNew = () => cards(NEXT_RELAY_NEW, 'two')
export const relayDrawing = () => `${routeMap()}${route(NEXT_WAYS)}`

const NEXT_SAFE = [
  ['lock', 'Encrypted all the way', 'From your device to your server, whatever is in between. A relay sees which addresses are connected and how much passes, never what you watch.'],
  ['shield', 'Only devices you let in', 'Everything else is turned away before it sees a sign-in page. Each device has its own key.'],
  ['list', 'Take it back any time', 'Every invitation and device is in one list. Take one back, and it is cut off at once.'],
  ['home', 'Off until you turn it on', 'Before that nothing outside your home is contacted. The switch shows everyone who will be.'],
]
const NEXT_NOT_YET = [
  'Between two real home networks. So far it has been tried on simulated ones: strict routers, mobile networks, hotels that only allow web pages, slow and unreliable lines, and changing networks in the middle of a movie.',
  'By anyone independent. No outside expert has checked its security yet.',
]
const cards = (list, columns) => `<div class="grid ${columns} mid-cards">
      ${list.map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('\n      ')}
    </div>`

function next() {
  return `
<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'How it works', title: 'Peer to peer, in plain words', intro: 'Peer to peer means your device talks to your own server, with no company holding your movies in between. You turn it on and add each device once. The app then tries these in order and uses the first that works. When a better one turns up, it changes over while the movie plays on. The app always says which one is in use.' })}
    ${routeMap()}
    ${route(NEXT_WAYS)}
  </div>
</section>
<section class="section tint" id="start">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Turning it on', title: 'Three steps' })}
    <ol class="p2p-steps">
      <li>On your server, open <strong>Settings → Away from home</strong> and choose <strong>Reach my server from outside</strong>. Read who is contacted, then turn it on.</li>
      <li>Add your phone: choose <strong>Connect a device</strong>, and scan the code with the app. This is called pairing, and you do it once for each device.</li>
      <li>Press <strong>Check now</strong>. The server tries it the way a phone away from home would, and says in plain words what works and what would help.</li>
    </ol>
  </div>
</section>
<section class="section" id="devices">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Your devices', title: 'Four ways to let one in' })}
    ${cards(NEXT_IN, 'two')}
    <p class="mt-6 muted measure">Send a file’s password another way than the file, for example by phone. A lost password can’t be recovered: take the file back and make a new one.</p>
  </div>
</section>
<section class="section tint" id="relay">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'WittyRelay', title: 'When a network blocks the way', intro: 'In progress. A relay passes the connection along when the direct way is blocked. Most of the time you don’t need one. The server says when one would help. You add one by pasting its code, and the server tries it before it says that it works.' })}
    ${cards(NEXT_RELAYS, 'two')}
    <p class="mt-6 measure">Your own server has a relay inside, too. Give a friend a code under <strong>Settings → Relay</strong>, and their server can use yours. Nobody gets in without a code, and you can take each one back.</p>
    <h3 class="center mt-8">New in the rewritten relay</h3>
    ${relayNew()}
  </div>
</section>
<section class="section" id="browser">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'On a computer without the app', title: 'Open your server in a browser' })}
    <p class="measure">A Connect page is being built for this site: open your invitation file there, and your own server appears in the browser. The file is read on your device and isn’t uploaded, and movies come straight from your server, not through us. It isn’t open yet. Until then, use the app when you’re away.</p>
  </div>
</section>
<section class="section tint" id="safe">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Safety', title: 'Your devices, and nobody else' })}
    ${cards(NEXT_SAFE, 'two')}
  </div>
</section>
<section class="section" id="untried">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Honestly', title: 'What hasn’t been tried yet' })}
    <ul class="p2p-notyet">
      ${NEXT_NOT_YET.map((t) => `<li>${icon('sparkle')}<span>${esc(t)}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>`
}

function remote(d) {
  const body = `
${pageHead({
    eyebrow: 'Remote access', title: 'Your server, from anywhere',
    lead: 'Watch your own server away from home. The app on your phone, TV or laptop connects to it directly where it can. There’s no account with anyone and usually nothing to set up on your router. It’s built into the server and the apps, and it’s off until you turn it on.',
  })}
<div class="when-next">${next()}</div>
<div class="when-today">
<div class="wrap btn-row center">${[btn(guide('#turning-it-on'), 'Turn it on', { kind: 'primary', iconName: 'arrow', after: true }), btn(guide('#private-connections'), 'The guide', { iconName: 'book' }), btn(DESIGN, 'The design, for developers', { kind: 'ghost', iconName: 'external', after: true, external: true })].join('')}</div>
<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'How it works', title: 'Peer to peer, in plain words', intro: 'Peer to peer means your device talks to your own server, with no company holding your movies in between. The app tries these ways in order and uses the best one. If a direct way opens up later, it switches without stopping what’s playing.' })}
    ${routeMap()}
    ${route(LAYERS)}
    <details class="more-files mt-6 measure"><summary>For the curious: the technical details</summary>
      <p>Apps find your server through the address book of a public network called IPFS, using its <strong>connection ID</strong>: a long name starting <code>12D3KooW</code>, the public half of your server’s key. They first try where it was last time. The direct ways use IPv6, then UPnP, NAT-PMP or PCP to ask the router for a port, then hole punching. The network’s starting points are at bootstrap.libp2p.io.</p>
    </details>
  </div>
</section>
<section class="section tint">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Safety', title: 'Only your devices, and only encrypted', intro: 'This is a way into your home, so it’s built to keep strangers out even when they know where you are.' })}
    <div class="grid three mid-cards">
      ${SAFETY.map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section" id="apps">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Client apps', title: 'Which client apps connect this way', intro: 'Each app pairs itself while it’s at home and signed in. Later, when it can’t find the server at home, it connects peer to peer by itself, still signed in.' })}
    <div class="grid two mid-cards">
      ${APPS.map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${md(p)}</p></div>`).join('\n      ')}
    </div>
    <div class="notice info mt-8">${icon('sparkle')}<p><strong>A web browser away from home needs the app.</strong> A web page can’t make the connections this needs. At home, any browser works as before; away, use the app, or one of the <a href="${guide('#which-way-should-i-choose')}">other ways in</a>.</p></div>
  </div>
</section>
<section class="section tint" id="join">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Adding a device', title: 'At home, by a link, or by a code' })}
    <div class="grid three mid-cards">
      ${[
        ['home', 'At home', 'Open the app on each phone, TV and laptop while it’s on your home network and signed in. Within a minute it adds itself to **Devices that may connect**.'],
        ['copy', 'By a link', 'For a device that isn’t at home: **Invite a device that isn’t at home** makes a link that works once, for fifteen minutes. Send it the way you’d send a password.'],
        ['tv', 'By a code a TV shows', 'A TV that has never been home chooses **Join from away** and shows eight letters and digits. Type them into your server’s Remote Access page with your password, and it finds its way and signs in.'],
      ].map(([i, t, p]) => `<div class="card"><span class="tile">${icon(i)}</span><h3>${esc(t)}</h3><p>${md(p)}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section" id="compare">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Choosing', title: 'How it compares', intro: 'The same idea as a private network: only devices you approved can connect, and everything is encrypted between the device and your server.' })}
    ${table(COMPARE, 'Peer-to-peer connections compared with Tailscale or NetBird and with forwarding a port')}
    <p class="mt-6 measure">${esc('Our view: if you’re happy to make an account, Tailscale is still the better choice, because it has been tested by far more people than this has. If you aren’t, this is much safer than forwarding a port, because strangers never see a sign-in page to attack.')}</p>
  </div>
</section>
<section class="section tint" id="who">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Privacy', title: 'Who it contacts, and what they see', intro: 'With it on, your server becomes one of many computers on a public network, which is how apps find it. The honest list:' })}
    ${table({ head: ['Who', 'Why', 'What they learn'], rows: CONTACTS }, 'Who peer-to-peer connections contact, and what each learns')}
    <p class="mt-6 measure"><strong>Nobody on that network ever sees</strong> your media, your file names, your passwords, your accounts, or what you watch. Anyone who has your server’s ID can look up your home’s internet address, but can’t connect with it: the server gives the ID only to signed-in accounts, and you can make a new one.</p>
  </div>
</section>
<section class="section" id="on">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Turning it on', title: 'Four steps' })}
    <ol class="p2p-steps">
      <li><strong>Lock down your accounts first.</strong> A paired device still needs a password, so make it a good one, with two-factor sign-in.</li>
      <li>On the server, open <strong>Settings → Remote access → Peer-to-peer connections</strong>. It lists everyone who’ll be contacted. Tick the box and choose <strong>Turn on peer-to-peer connections</strong>.</li>
      <li>Open the app on each device while it’s at home and signed in. It pairs itself within a minute. Use a link or a code for devices that aren’t at home.</li>
      <li>Test it: turn off Wi-Fi on your phone and open the app on mobile data. It should connect within about half a minute the first time.</li>
    </ol>
    <p class="mt-6 muted measure">It works with <strong>Home network only</strong> still chosen, which keeps every other way in closed. <strong>Help other servers</strong> lets a server that can be reached from outside be a community relay for up to 16 others, 2 GiB each at most, and it sees none of what they send. With it on, the server uses about 60 to 75 MB more memory; off, next to nothing.</p>
    <div class="btn-row center mt-6">${btn(guide('#private-connections'), 'Read the whole guide', { kind: 'primary', iconName: 'arrow', after: true })}</div>
  </div>
</section>
<section class="section tint" id="not-yet">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Honestly', title: 'What hasn’t been tried yet' })}
    <ul class="p2p-notyet">
      ${NOT_YET.map((t) => `<li>${icon('sparkle')}<span>${esc(t)}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>
</div>`
  const shown = body.replace('class="page-head"', 'class="page-head mid"').replaceAll('class="section-head"', 'class="section-head mid"')
    .replace('<section class="section tint" id="relay">', `<section class="section tight"><div class="wrap stack"><div class="phones pair">${['phone-home', 'phone-film'].map((id) => `<figure class="page-pic tall">${shotImg(id)}<figcaption>${credit(id)}</figcaption></figure>`).join('')}</div><p class="center muted">Your server on a phone-sized screen.</p></div></section>
<section class="section tint" id="relay">`)
  return { path: '/remote/', html: page({ path: '/remote/', title: 'Remote access', description: 'Reach your WittyMediaServer from anywhere: no account, encrypted to your server’s key and open only to devices you let in.', body: shown, active: '/remote/' }) }
}

export function pages(d) {
  return [remote(d)]
}
