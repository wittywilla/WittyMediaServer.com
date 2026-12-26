// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The home page's carousel of features, and the WittyTube page.
// A feature is marked "In progress" (progress: true) unless it has been seen in the version that can be downloaded.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { page, pageHead, shotImg, credit, PROGRESS, PROGRESS_MEANS } from '../layout.mjs'
import { icon } from '../icons.mjs'
import { esc } from '../util.mjs'

// [id, name, one line, page, picture, icon, progress]
const FEATURES = [
  ['disc-menus', 'DVD and Blu-ray menus', 'Disc images play with their own menus. Needs a module; encrypted discs aren’t played.', '/server/', 'dvd-menu', 'disc'],
  ['karaoke', 'Karaoke', 'Turn a song into karaoke, and set how loud the singer is.', '/karaoke/', 'karaoke-veil', 'music'],
  ['lyrics', 'Lyrics', 'Words that follow the song, line by line.', '/karaoke/', 'karaoke-molten', 'list'],
  ['visualizers', 'Visualizers', 'Light shows that follow your music. Off until you turn one on: moving lights can trigger seizures.', '/karaoke/', 'viz-veil', 'sparkle'],
  ['channels', 'Your own TV channels', 'Your library, running like television, with a guide.', '/server/', 'wittytv-guide', 'tv'],
  ['live-tv', 'Live TV', 'With a module, and a tuner or a source of your own. Encrypted channels aren’t played.', '/modules/', null, 'tv'],
  ['era-guides', 'Guides from other years', 'A TV guide in the style of the one you grew up with.', '/try/', null, 'layout', true],
  ['wittytube', 'WittyTube', 'A video site of your own, with looks from the years you remember.', '/wittytube/', 'wittytube', 'layers', true],
  ['watch-together', 'Watch together', 'Start a watch party and stay in step.', '/server/', null, 'users'],
  ['share-links', 'Share links', 'Share one thing with a link that stops working when you say.', '/server/', null, 'network'],
  ['away', 'Away from home', 'The app finds its own way to your server, once you turn Remote access on.', '/remote/', 'phone-home', 'network'],
  ['your-year', 'Your year', 'A look back at what you watched and played, worked out on your own server.', '/server/', null, 'sparkle'],
  ['profiles', 'Profiles and kids’ limits', 'Everyone keeps their own place, and children see what suits them.', '/start/', null, 'users'],
  ['music', 'Music and audiobooks', 'Albums, playlists, and books that remember your place.', '/server/', 'music', 'music'],
  ['reading', 'Books and comics', 'Read in the browser, with highlights and notes.', '/reader/', 'comics', 'book'],
  ['photos', 'Photos and home videos', 'Browse by date and album.', '/server/', 'photos', 'photo'],
  ['games', 'Games', 'Play your own game files. Needs a module.', '/modules/', 'games', 'game'],
  ['pc-games', 'Games from your PC', 'Play what’s on a PC of yours in a browser. Needs a module.', '/modules/', null, 'game'],
  ['disc-check', 'Disc check', 'When a disc misbehaves, make a report that says why.', '/support/', null, 'disc'],
  ['looks', 'Looks and themes', 'Choose how each screen looks.', '/try/', 'home', 'palette', true],
  ['headset', 'A TV in virtual reality', 'Watch on a television you can stand in front of, from the year you like.', '/client/', null, 'devices', true],
]

export function featureCarousel() {
  const total = FEATURES.length
  const list = FEATURES.map(([id, name], i) => `<li><a href="#f-${id}" data-feat-go="${i}"${i === 0 ? ' aria-current="true"' : ''}>${esc(name)}</a></li>`).join('\n        ')
  const cards = FEATURES.map(([id, name, line, href, pic, ic, progress], i) => {
    const tube = pic === 'wittytube'
    const img = tube ? tubePic('today', '').replace(/^<div class="feat-pic">|<\/div>$/g, '') : pic ? shotImg(pic, { alt: '', latest: true }) : ''
    return `<li class="feat-card" id="f-${id}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}: ${esc(name)}">
          <div class="feat-pic${img ? '' : ' plain'}" aria-hidden="true">${img || icon(ic)}</div>
          ${img ? `<p class="pic-meta">${tube ? 'testing branch, demo videos' : credit(pic, { latest: true })}</p>` : ''}
          <h3>${esc(name)}</h3>
          <p>${progress ? `${PROGRESS} ` : ''}${esc(line)}</p>
          <p><a class="btn small" href="${href}">More<span class="sr-only"> about ${esc(name)}</span></a></p>
        </li>`
  }).join('\n        ')
  return `<section class="section" aria-labelledby="does" aria-roledescription="carousel">
  <div class="wrap">
    <div class="section-head mid"><h2 id="does">What you can do</h2></div>
    <div class="feat" data-feat>
      <nav class="feat-list" aria-label="All features"><ul>
        ${list}
      </ul></nav>
      <div class="feat-main">
        <ul class="feat-track" tabindex="0" aria-label="Features">
        ${cards}
        </ul>
        <div class="feat-ctl js-only">
          <button type="button" class="icon-btn" data-feat-prev aria-label="Previous feature">${icon('back')}</button>
          <button type="button" class="btn small" data-feat-pause>Pause</button>
          <button type="button" class="icon-btn next" data-feat-next aria-label="Next feature">${icon('back')}</button>
        </div>
      </div>
    </div>
  </div>
</section>`
}

// ---------- WittyTube ----------
// Pictures of the testing build with made-up accounts and demo media: images/wittytube/<id>.webp,
// each recorded in content/licences.json as wittytube/shots/<id>.
const picDir = fileURLToPath(new URL('../../images/wittytube/', import.meta.url))
const PHONE = new Set(['vertical-phone', 'channel-phone'])
function tubePic(id, alt) {
  if (!fs.existsSync(`${picDir}${id}.webp`)) return ''
  const [w, h] = PHONE.has(id) ? [390, 844] : [1440, 900]
  return `<div class="feat-pic"><img src="/images/wittytube/${id}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></div>`
}

const ERAS = [
  ['2005', '2005', 'Plain boxes, blue links and five stars. Here: a channel page.'],
  ['2007', '2007', 'Purple tabs and a small player. Here: watching a video.'],
  ['2009', '2009', 'A channel with its own colors and boxes.'],
  ['2011', '2011', 'A channel with the player up front and the list beside it.'],
  ['2013', '2013', 'White cards and a folding guide. Here: the home page.'],
  ['2017', '2017', 'Flat and airy. Here: watching a video.'],
  ['today', 'Today', 'A dark, wide player with what’s next beside it.'],
  ['years', 'The year slider', 'The Looks dialog: slide to a year, and choose whether videos bring their own.'],
]

const eraCard = ([id, title, line]) => `<article class="card era">
        ${tubePic(id, id === 'years' ? 'The Looks dialog with its year slider' : `WittyTube in the look of ${title.toLowerCase()}, showing made-up demo videos`)}
        <h3>${esc(title)}</h3>
        <p>${esc(line)}</p>
      </article>`

const points = (list) => `<ul>${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`

export function pages() {
  const body = `
${pageHead({ eyebrow: 'Module', title: 'WittyTube', lead: 'A video site of your own, for home videos and the channels you have the right to keep. Remember the video sites you grew up with? The years can come back.' })}
<section class="section">
  <div class="wrap stack">
    <p class="notice info">${PROGRESS}<span>WittyTube is ${PROGRESS_MEANS.charAt(0).toLowerCase()}${esc(PROGRESS_MEANS.slice(1))} Everything on this page is the plan.</span></p>
    <div class="two-up">
      <article class="card"><h2 class="col-h">Watch</h2>${points(['A home page, subscriptions, history and watch later', 'Playlists, chapters, captions and keys your fingers already know', 'Comments from the people in your home', 'Suggestions worked out on your own server, which you can switch off'])}</article>
      <article class="card"><h2 class="col-h">Make it yours</h2>${points(['Home videos, and channels you have the right to keep', 'Channel pages with a picture, a banner and sections', 'Fill it from files you already have, with a preview first. No downloader is built in', 'Import only what you made or may keep'])}</article>
    </div>
  </div>
</section>
<section class="section tint" aria-labelledby="eras">
  <div class="wrap">
    <div class="section-head mid"><h2 id="eras">Pick your year</h2><p>Our own drawings of how video pages used to feel. Each person picks theirs; a channel’s maker can give it an era of its own.</p></div>
    <div class="two-up">
      ${ERAS.map(eraCard).join('\n      ')}
    </div>
    <p class="center muted mt-6">Pictures are from the testing branch, with made-up accounts and demo videos.</p>
    <p class="center muted mt-6">The years are for computers. Phones and TVs keep their own layout, made for touch and remotes.</p>
  </div>
</section>
<section class="section" aria-labelledby="channels-time">
  <div class="wrap">
    <div class="section-head mid"><h2 id="channels-time">Each video and channel keeps its own time</h2><p>${PROGRESS} A video or a channel can have its own date and look.</p></div>
    <div class="two-up">
      <article class="card"><h3>Dates and looks</h3>${points(['Give each video and each channel its own date and theme', 'Match the look to a video’s year, and go back to yours when you leave it', 'Or stay in one year: ages count from then, and later videos stay away'])}
        <h3>A channel’s old look</h3><p>For content you own, bring in a channel’s old look from a web archive. Personal backups only for content you own. Use at your own risk.</p></article>
      <article class="card era">${tubePic('channel-phone', 'A channel page on a phone, with made-up demo videos')}<p>The same channel on a phone.</p></article>
    </div>
  </div>
</section>
<section class="section tint" aria-labelledby="verticals">
  <div class="wrap">
    <div class="section-head mid"><h2 id="verticals">Verticals</h2><p>${PROGRESS} Upright videos, one at a time, on a computer or a phone.</p></div>
    <div class="two-up">
      <article class="card era">${tubePic('verticals', 'An upright video filling the middle of a computer screen')}<p>On a computer</p></article>
      <article class="card era">${tubePic('vertical-phone', 'An upright video filling a phone screen')}<p>On a phone</p></article>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap narrow">
    <p class="notice info"><span>For personal backups of content you own or may keep. You use it at your own risk.</span></p>
    <p class="center mt-6"><a class="btn" href="/modules/">All modules</a> <a class="btn" href="/download/">Download WittyMediaServer</a></p>
  </div>
</section>`
  return [{ path: '/wittytube/', html: page({ path: '/wittytube/', title: 'WittyTube', description: 'A video site of your own for home videos and channels you may keep. In progress.', body, active: '/modules/' }) }]
}
