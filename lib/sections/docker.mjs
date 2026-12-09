// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The download page's Docker cards. Each picks how to run it (Docker Compose or docker
// run) and where (any Linux machine, or a make of NAS), and the server's also picks the
// graphics that convert video. The server's lines follow its docker-compose.yml,
// deploy/docker/compose.intel-amd.yml and compose.nvidia.yml, docs/TRANSCODING.md
// ("In Docker") and each NAS guide (docs/DOCKER-<make>.md). The relay's follow
// WittyRelay's docker-compose.yml and README.
//
// Every combination is written here when the site is built, into a JSON block the page's
// script reads; without a script the page shows Compose on any Linux machine, with no
// graphics card. The choices can be set from the address too, such as
// /download/?run=compose&nas=synology&gpu=nvidia#server.
import { icon, ext } from '../layout.mjs'
import { esc } from '../util.mjs'

const DOCS = 'https://github.com/wittywilla/WittyMediaServer/blob/master/docs/'

const MODES = [['compose', 'Docker Compose'], ['run', 'docker run']]
const GPUS = [['none', 'Default'], ['intel', 'Intel'], ['amd', 'AMD'], ['nvidia', 'NVIDIA']]

// Where it runs. user, render, config and media are the NAS guides' own example lines;
// where says where the Compose file goes, and log where the setup code is.
const PLACES = [
  { id: 'linux', name: 'Any Linux', guide: 'DOCKER-LINUX.md' },
  { id: 'synology', name: 'Synology', guide: 'DOCKER-SYNOLOGY.md', user: '1026:100', render: '937', root: '/volume1/docker', media: '/volume1/video:/media/video:ro',
    where: 'In <strong>Container Manager → Project → Create</strong>, name it <code>NAME</code>, set the path to <code>/docker/NAME</code>, choose <strong>Create docker-compose.yml</strong>, and paste this.',
    log: '<strong>Container Manager → Container → NAME → Log</strong>' },
  { id: 'qnap', name: 'QNAP', guide: 'DOCKER-QNAP.md', user: '1000:100', render: '44', root: '/share/Container', media: '/share/Multimedia:/media:ro',
    where: 'In <strong>Container Station → Applications → Create</strong>, name it <code>NAME</code>, paste this, press <strong>Validate</strong>, then <strong>Create</strong>.',
    log: '<strong>Containers → NAME → Logs</strong>' },
  { id: 'ugreen', name: 'UGREEN', guide: 'DOCKER-UGREEN.md', user: '999:10', render: '105', root: '/volume1/docker', media: '/volume1/Media:/media:ro',
    where: 'In <strong>Docker → Project → Create</strong>, name it <code>NAME</code>, choose <code>/volume1/docker/NAME</code> as its path, and paste this.',
    log: '<strong>Docker → Container → NAME → Log</strong>' },
  { id: 'unraid', name: 'Unraid', guide: 'DOCKER-UNRAID.md', user: '99:100', render: '', root: '/mnt/user/appdata', media: '/mnt/user/Media:/media:ro',
    where: 'With the <strong>Docker Compose Manager</strong> plugin, add a stack named <code>NAME</code> and paste this.',
    log: 'the terminal: <code>docker logs NAME</code>' },
  { id: 'truenas', name: 'TrueNAS', guide: 'DOCKER-TRUENAS.md', user: '568:568', render: '107', root: '/mnt/tank/apps', media: '/mnt/tank/media:/media:ro',
    where: 'In <strong>Apps → Discover Apps → ⋮ → Install via YAML</strong>, name it <code>NAME</code> and paste this. Change <code>tank</code> to your pool.',
    log: '<strong>Apps → NAME → Workloads → Logs</strong>' },
  { id: 'asustor', name: 'Asustor', guide: 'DOCKER-ASUSTOR.md', user: '1000:100', render: '44', root: '/volume1/Docker', media: '/volume1/Media:/media:ro',
    where: 'In <strong>Portainer</strong>, choose the local environment, then <strong>Stacks → Add stack</strong>. Name it <code>NAME</code>, paste this into the web editor, and <strong>Deploy the stack</strong>.',
    log: '<strong>Containers → NAME → Logs</strong>' },
]
const place = (id) => PLACES.find((p) => p.id === id)

const copyButton = (id) => `<button class="icon-btn copy" type="button" data-copy="#${id}" data-done='${icon('check')}' aria-label="Copy" hidden>${icon('copy')}</button>`

// What's shown for only some choices: data-<key>="a b" lists the values it's for, and
// it starts hidden unless the defaults are among them.
function only(choices, defaults) {
  let attrs = '', shown = true
  for (const [key, values] of Object.entries(choices)) {
    const list = [].concat(values)
    attrs += ` data-${key}="${list.join(' ')}"`
    if (!list.includes(defaults[key])) shown = false
  }
  return attrs + (shown ? '' : ' hidden')
}

const picker = (label, key, options) => `<div class="docker-pick" role="group" aria-label="${esc(label)}" data-js hidden>
        <span class="docker-pick-label">${esc(label)}</span>
        <div class="docker-seg">${options.map(([v, name], i) => `<button type="button" class="chip" data-pick="${key}" data-value="${v}" aria-pressed="${i === 0}">${esc(name)}</button>`).join('')}</div>
      </div>`

/** A Docker card: pickers, words on the left, and the command for the choices on the right. */
function dockerCard({ id, anchor, system, text, pickers, code }) {
  const defaults = Object.fromEntries(pickers.map((p) => [p.key, p.options[0][0]]))
  // Every combination of choices, keyed by their values in the pickers' order.
  const all = {}
  const walk = (i, state) => {
    if (i === pickers.length) { all[pickers.map((p) => state[p.key]).join('|')] = code(state); return }
    for (const [v] of pickers[i].options) walk(i + 1, { ...state, [pickers[i].key]: v })
  }
  walk(0, {})
  const [head, ...rest] = pickers
  return `<div class="card sys wide docker-card" id="${anchor}" data-system="${system}" data-docker="${pickers.map((p) => p.key).join(' ')}">
    <div class="docker-head">
      <div class="card-top"><span class="tile">${icon('container')}</span><h3>Docker</h3></div>
      ${picker(head.label, head.key, head.options)}
    </div>
    <div class="docker-picks">${rest.map((p) => picker(p.label, p.key, p.options)).join('')}</div>
    <div class="docker-body">
      <div class="docker-text">${text((choices) => only(choices, defaults))}</div>
      <div class="docker-code"><div class="codebox"><pre id="${id}-code"><code>${esc(code(defaults))}</code></pre>${copyButton(`${id}-code`)}</div></div>
    </div>
    <script type="application/json" data-docker-code>${JSON.stringify(all).replace(/</g, '\\u003c')}</script>
  </div>`
}

// ---------------------------------------------------------------- the server

const IMAGE = 'ghcr.io/wittywilla/wittymediaserver:alpha'

function serverCode({ run, nas, gpu }) {
  const p = place(nas)
  const dri = gpu === 'intel' || gpu === 'amd'
  const config = p.root ? `${p.root}/wittymediaserver:/config` : 'wms-config:/config'
  const media = p.media || '/path/to/movies:/media/movies:ro'
  const group = dri && p.render !== ''
  const renderNote = 'the render group from ls -ln /dev/dri'
  if (run === 'run') {
    return [
      'docker run -d --name wittymediaserver --restart unless-stopped',
      ...(p.user ? [`  --user ${p.user}`] : []),
      '  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true',
      '  -p 9797:9797 -p 9796:9796/tcp -p 9796:9796/udp',
      ...(dri ? [`  --device /dev/dri:/dev/dri${group ? ` --group-add ${p.render || '105'}` : ''}`] : []),
      ...(gpu === 'nvidia' ? ['  --gpus all'] : []),
      `  -v ${config}`,
      `  -v ${media}`,
      `  ${IMAGE}`,
    ].join(' \\\n')
  }
  return [
    'services:',
    '  wittymediaserver:',
    `    image: ${IMAGE}`,
    '    container_name: wittymediaserver',
    '    restart: unless-stopped',
    ...(p.user ? [`    user: "${p.user}" # <- your numbers from id`] : []),
    ...(group ? ['    group_add:', `      - "${p.render || '105'}" # <- ${renderNote}`] : []),
    ...(dri ? ['    devices:', '      - /dev/dri:/dev/dri'] : []),
    '    read_only: true',
    '    tmpfs:',
    '      - /tmp',
    '    cap_drop:',
    '      - ALL',
    '    security_opt:',
    '      - no-new-privileges:true',
    '    ports:',
    '      - "9797:9797"',
    '      - "9796:9796/tcp" # devices away from home',
    '      - "9796:9796/udp"',
    '    volumes:',
    `      - ${config}`,
    `      - ${media} # <- your media`,
    ...(gpu === 'nvidia' ? [
      '    deploy:',
      '      resources:',
      '        reservations:',
      '          devices:',
      '            - driver: nvidia',
      '              count: 1 # or all',
      '              capabilities: [gpu]',
    ] : []),
    ...(p.root ? [] : ['volumes:', '  wms-config:']),
  ].join('\n')
}

const nasSteps = (name, show) => PLACES.filter((p) => p.where).map((p) => `
        <p class="docker-step"${show({ nas: p.id, run: 'compose' })}>${p.where.replaceAll('NAME', name)}</p>
        <p class="docker-step"${show({ nas: p.id, run: 'run' })}>Paste it into a terminal on the NAS, over SSH.</p>
        <p class="docker-step"${show({ nas: p.id })}>Make <code>${esc(p.root)}/${name}</code> first. Change <span${show({ run: 'compose' })}>the <code>user</code> line</span><span${show({ run: 'run' })}><code>--user</code></span> to your numbers from running <code>id</code> over SSH. ${ext(DOCS + p.guide, `The ${p.name} guide`)} has every step.</p>`).join('')

export function serverDocker(site) {
  const nasIds = PLACES.filter((p) => p.root).map((p) => p.id)
  const text = (show) => `
        <p>On a NAS or any machine that runs containers, on amd64, arm64 or armv7. Change the media line to your own folder, and add one like it for each library.</p>
        <p class="docker-step"${show({ nas: 'linux', run: 'compose' })}>Save it as <code>docker-compose.yml</code>, then run <code>docker compose up -d</code>.</p>
        <p class="docker-step"${show({ nas: 'linux', run: 'run' })}>Paste it into a terminal on that machine.</p>${nasSteps('wittymediaserver', show)}
        <p class="docker-step"${show({ nas: 'linux' })}>Then open <code>http://&lt;that machine&gt;:9797</code>. From another device, setup asks for the code in <code>docker logs wittymediaserver</code>.</p>
        ${PLACES.filter((p) => p.log).map((p) => `<p class="docker-step"${show({ nas: p.id })}>Then open <code>http://&lt;the NAS&gt;:9797</code>. The setup code is in ${p.log.replaceAll('NAME', 'wittymediaserver')}.</p>`).join('\n        ')}
        <div class="notice info docker-gpu"${show({ gpu: 'none' })}>${icon('sparkle')}<p>Video is converted on the processor. Choose your graphics above to convert on it instead, which is faster and leaves the processor free.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'intel', nas: ['linux', ...nasIds.filter((n) => n !== 'unraid')] })}>${icon('sparkle')}<p><strong>Quick Sync and VA-API.</strong> Change the <code>group_add</code> number to the group that owns <code>/dev/dri/renderD128</code> on the host: the fourth column of <code>ls -ln /dev/dri</code>. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'amd', nas: ['linux', ...nasIds.filter((n) => n !== 'unraid')] })}>${icon('sparkle')}<p><strong>VA-API.</strong> Change the <code>group_add</code> number to the group that owns <code>/dev/dri/renderD128</code> on the host: the fourth column of <code>ls -ln /dev/dri</code>. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'intel', nas: 'unraid' })}>${icon('sparkle')}<p><strong>Quick Sync and VA-API.</strong> If <code>ls -ln /dev/dri</code> shows <code>renderD128</code> as <code>crw-rw-rw-</code>, there’s nothing more to do. Otherwise add <code>group_add</code> with its fourth column’s number. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'amd', nas: 'unraid' })}>${icon('sparkle')}<p><strong>VA-API.</strong> If <code>ls -ln /dev/dri</code> shows <code>renderD128</code> as <code>crw-rw-rw-</code>, there’s nothing more to do. Otherwise add <code>group_add</code> with its fourth column’s number. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'nvidia', nas: ['linux', ...nasIds.filter((n) => n !== 'unraid')] })}>${icon('sparkle')}<p><strong>NVENC.</strong> The host needs NVIDIA’s driver and the ${ext('https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html', 'NVIDIA Container Toolkit')}. Then tick <strong>NVIDIA NVENC</strong> in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${show({ gpu: 'nvidia', nas: 'unraid' })}>${icon('sparkle')}<p><strong>NVENC.</strong> Install the <strong>Nvidia Driver</strong> plugin first. Then tick <strong>NVIDIA NVENC</strong> in <strong>Settings → Live transcoding</strong>.</p></div>
        <p class="docker-links">${ext(site.docs.docker, 'Docker and NAS setup')} · ${ext(DOCS + 'TRANSCODING.md#in-docker', 'Hardware transcoding in Docker')}</p>`
  return dockerCard({
    id: 'wms', anchor: 'docker', system: 'docker', text, code: serverCode,
    pickers: [
      { key: 'run', label: 'Run it with', options: MODES },
      { key: 'nas', label: 'Where it runs', options: PLACES.map((p) => [p.id, p.name]) },
      { key: 'gpu', label: 'Graphics for converting video', options: GPUS },
    ],
  })
}

// ---------------------------------------------------------------- WittyRelay

const RELAY_IMAGE = 'ghcr.io/wittywilla/wittyrelay:latest'
const ANNOUNCE = '/dns4/relay.example.com/udp/4001/quic-v1,/dns4/relay.example.com/tcp/4001'

function relayCode({ run, nas }) {
  const p = place(nas)
  const data = p.root ? `${p.root}/wittyrelay:/data` : 'wittyrelay-data:/data'
  // QNAP's own admin page is on port 8080 of the NAS.
  const health = nas === 'qnap' ? '127.0.0.1:8090:8080' : '127.0.0.1:8080:8080'
  if (run === 'run') {
    return [
      'docker run -d --name wittyrelay --restart unless-stopped',
      ...(p.user ? [`  --user ${p.user}`] : []),
      '  --read-only --cap-drop ALL --security-opt no-new-privileges:true',
      '  -p 4001:4001/udp -p 4001:4001/tcp',
      `  -p ${health} -p 127.0.0.1:8081:8081`,
      `  -v ${data}`,
      `  -e WITTYRELAY_ANNOUNCE=${ANNOUNCE}`,
      '  -e WITTYRELAY_KEYS=<your key>',
      '  -e WITTYRELAY_ADMIN=:8081',
      `  ${RELAY_IMAGE}`,
    ].join(' \\\n')
  }
  return [
    'services:',
    '  wittyrelay:',
    `    image: ${RELAY_IMAGE}`,
    '    container_name: wittyrelay',
    '    restart: unless-stopped',
    ...(p.user ? [`    user: "${p.user}" # <- your numbers from id`] : []),
    '    ports:',
    '      - "4001:4001/udp"',
    '      - "4001:4001/tcp"',
    `      - "${health}" # health and metrics, this machine only`,
    '      - "127.0.0.1:8081:8081" # the admin page, this machine only',
    '    volumes:',
    `      - ${data}`,
    '    environment:',
    `      WITTYRELAY_ANNOUNCE: "${ANNOUNCE}"`,
    '      WITTYRELAY_ACCESS: "key"',
    '      WITTYRELAY_KEYS: "<your key>"',
    '      WITTYRELAY_ADMIN: ":8081"',
    '    read_only: true',
    '    cap_drop: [ALL]',
    '    security_opt: ["no-new-privileges:true"]',
    '    mem_limit: 256m',
    ...(p.root ? [] : ['volumes:', '  wittyrelay-data:']),
  ].join('\n')
}

export function relayDocker(repo) {
  const text = (show) => `
        <ol class="steps">
          <li><span><strong>Make an access key</strong> and put it in place of <code>&lt;your key&gt;</code>:
            <code class="docker-cmd"${show({ run: 'compose', nas: 'linux' })}>docker compose run --rm wittyrelay key</code><code class="docker-cmd"${show({ run: ['run', 'compose'], nas: PLACES.filter((p) => p.root).map((p) => p.id) })}>docker run --rm ${RELAY_IMAGE} key</code><code class="docker-cmd"${show({ run: 'run', nas: 'linux' })}>docker run --rm ${RELAY_IMAGE} key</code>
            <span class="docker-step"${show({ nas: PLACES.filter((p) => p.root).map((p) => p.id) })}>On a NAS, run it over SSH.</span></span></li>
          <li><span><strong>Change <code>relay.example.com</code></strong> to the machine’s name or public address, in both places.</span></li>
          <li><span><strong>Start it.</strong> <span${show({ nas: 'linux', run: 'compose' })}>Run <code>docker compose up -d</code> next to the file.</span><span${show({ nas: 'linux', run: 'run' })}>Paste the command into a terminal on that machine.</span>${PLACES.filter((p) => p.where).map((p) => `<span${show({ nas: p.id, run: 'compose' })}>${p.where.replaceAll('NAME', 'wittyrelay')} Make <code>${esc(p.root)}/wittyrelay</code> first, and set the <code>user</code> line to your numbers from <code>id</code>.</span><span${show({ nas: p.id, run: 'run' })}>Make <code>${esc(p.root)}/wittyrelay</code>, set <code>--user</code> to your numbers from <code>id</code>, and paste the command into a terminal on the NAS, over SSH.</span>`).join('')}
            Then read its address, which ends in <code>/p2p/12D3KooW…</code>, from ${'<span' + show({ nas: 'linux' }) + '><code>docker logs wittyrelay</code></span>'}${PLACES.filter((p) => p.log).map((p) => `<span${show({ nas: p.id })}>${p.log.replaceAll('NAME', 'wittyrelay')}</span>`).join('')}.</span></li>
          <li><span><strong>Open port 4001</strong>, UDP and TCP, on the router in front of it, to this machine.</span></li>
          <li><span><strong>Point your server at it</strong> in <strong>Settings → Remote Access → Peer-to-peer connections → Your own WittyRelay</strong>: paste the address and the key, choose <strong>Check</strong>, then <strong>Use this relay</strong>. Apps need nothing.</span></li>
        </ol>
        <div class="notice info"${show({ nas: PLACES.filter((p) => p.root).map((p) => p.id) })}>${icon('sparkle')}<p><strong>On a NAS, put it somewhere else.</strong> A relay at the same home as your server doesn’t help apps reach that server. A NAS at a friend’s or family member’s home, with port 4001 open there, does.</p></div>
        <div class="notice info">${icon('shield')}<p><strong>No graphics needed.</strong> The relay passes on encrypted traffic it can’t read, so it never converts video. Any NAS or machine will do, with or without graphics.</p></div>
        <p class="docker-links">${ext(repo + '#readme', 'Settings, limits and the admin page')} · ${ext(repo + '/blob/main/docker-compose.yml', 'The full docker-compose.yml')}</p>`
  return dockerCard({
    id: 'relay', anchor: 'relay-docker', system: 'relay-docker', text, code: relayCode,
    pickers: [
      { key: 'run', label: 'Run it with', options: MODES },
      { key: 'nas', label: 'Where it runs', options: PLACES.map((p) => [p.id, p.name]) },
    ],
  })
}
