// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 WittyWilla and contributors
// The download page's Docker cards: Docker Compose or docker run, and for the server,
// the graphics that convert video. Every line follows the server's docker-compose.yml,
// deploy/docker/compose.intel-amd.yml and compose.nvidia.yml, and docs/TRANSCODING.md
// ("In Docker"); the relay's follow WittyRelay's docker-compose.yml and README.
// Without a script the page shows Compose with no graphics card, and no switches.
import { icon, ext } from '../layout.mjs'
import { esc } from '../util.mjs'

const MODES = [['compose', 'Docker Compose'], ['run', 'docker run']]

const copyBox = (id, code, attrs = '') => `<div class="codebox"${attrs}><pre id="${id}"><code>${esc(code)}</code></pre><button class="icon-btn copy" type="button" data-copy="#${id}" data-done='${icon('check')}' aria-label="Copy" hidden>${icon('copy')}</button></div>`

// What's shown only in one mode or for one graphics choice: hidden unless it's the default.
const only = ({ mode, gpu } = {}) => `${mode ? ` data-mode="${mode}"` : ''}${gpu ? ` data-gpu="${gpu}"` : ''}${(mode && mode !== 'compose') || (gpu && gpu !== 'none') ? ' hidden' : ''}`

const chips = (label, key, options) => `<div class="docker-pick" role="group" aria-label="${esc(label)}" data-js hidden>
        <span class="docker-pick-label">${esc(label)}</span>
        <div class="seg">${options.map(([v, name], i) => `<button type="button" class="chip" data-${key}-pick="${v}" aria-pressed="${i === 0}">${esc(name)}</button>`).join('')}</div>
      </div>`

/** A Docker card: words on the left, the command for the chosen mode (and graphics) on the right. */
function dockerCard({ id, system, title = 'Docker', text, gpus, code }) {
  const boxes = []
  for (const [mode] of MODES) {
    for (const [gpu] of gpus || [['none']]) {
      boxes.push(copyBox(`${id}-${mode}-${gpu}`, code(mode, gpu), only({ mode, gpu: gpus ? gpu : undefined })))
    }
  }
  return `<div class="card sys wide docker-card" data-system="${system}" data-docker>
    <div class="docker-head">
      <div class="card-top"><span class="tile">${icon('container')}</span><h3>${esc(title)}</h3></div>
      ${chips('Run it with', 'mode', MODES)}
    </div>
    ${gpus ? chips('Graphics for converting video', 'gpu', gpus) : ''}
    <div class="docker-body">
      <div class="docker-text">${text}</div>
      <div class="docker-code">${boxes.join('\n      ')}</div>
    </div>
  </div>`
}

// ---------------------------------------------------------------- the server

const GPUS = [['none', 'Default'], ['intel', 'Intel'], ['amd', 'AMD'], ['nvidia', 'NVIDIA']]
const IMAGE = 'ghcr.io/wittywilla/wittymediaserver:alpha'

function serverCode(mode, gpu) {
  const dri = gpu === 'intel' || gpu === 'amd'
  if (mode === 'run') {
    return [
      'docker run -d --name wittymediaserver --restart unless-stopped',
      '  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true',
      '  -p 9797:9797 -p 9796:9796/tcp -p 9796:9796/udp',
      ...(dri ? ['  --device /dev/dri:/dev/dri --group-add 105'] : []),
      ...(gpu === 'nvidia' ? ['  --gpus all'] : []),
      '  -v wms-config:/config',
      '  -v /path/to/movies:/media/movies:ro',
      `  ${IMAGE}`,
    ].join(' \\\n')
  }
  return [
    'services:',
    '  wittymediaserver:',
    `    image: ${IMAGE}`,
    '    container_name: wittymediaserver',
    '    restart: unless-stopped',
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
    '      - wms-config:/config',
    '      - /path/to/movies:/media/movies:ro',
    ...(dri ? [
      '    devices:',
      '      - /dev/dri:/dev/dri',
      '    group_add:',
      '      - "105" # the render group\'s number: ls -ln /dev/dri',
    ] : []),
    ...(gpu === 'nvidia' ? [
      '    deploy:',
      '      resources:',
      '        reservations:',
      '          devices:',
      '            - driver: nvidia',
      '              count: 1 # or all',
      '              capabilities: [gpu]',
    ] : []),
    'volumes:',
    '  wms-config:',
  ].join('\n')
}

export function serverDocker(site) {
  const transcoding = 'https://github.com/wittywilla/WittyMediaServer/blob/master/docs/TRANSCODING.md#in-docker'
  const text = `
        <p>On a NAS or any machine that runs containers, on amd64, arm64 or armv7. Change the media line to your own folder, and add one like it for each library.</p>
        <p class="docker-step"${only({ mode: 'compose' })}>Save it as <code>docker-compose.yml</code>, then run <code>docker compose up -d</code>.</p>
        <p class="docker-step"${only({ mode: 'run' })}>Paste it into a terminal on that machine.</p>
        <p class="docker-step">Then open <code>http://&lt;that machine&gt;:9797</code>. From another device, setup asks for the code in <code>docker logs wittymediaserver</code>.</p>
        <div class="notice info docker-gpu"${only({ gpu: 'none' })}>${icon('sparkle')}<p>Video is converted on the processor. Choose your graphics above to convert on it instead, which is faster and leaves the processor free.</p></div>
        <div class="notice info docker-gpu"${only({ gpu: 'intel' })}>${icon('sparkle')}<p><strong>Quick Sync and VA-API.</strong> Change <code>105</code> to the group that owns <code>/dev/dri/renderD128</code> on the host, by number: the fourth column of <code>ls -ln /dev/dri</code>. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${only({ gpu: 'amd' })}>${icon('sparkle')}<p><strong>VA-API.</strong> Change <code>105</code> to the group that owns <code>/dev/dri/renderD128</code> on the host, by number: the fourth column of <code>ls -ln /dev/dri</code>. Then tick the encoder in <strong>Settings → Live transcoding</strong>.</p></div>
        <div class="notice info docker-gpu"${only({ gpu: 'nvidia' })}>${icon('sparkle')}<p><strong>NVENC.</strong> The host needs NVIDIA’s driver and the ${ext('https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html', 'NVIDIA Container Toolkit')}. Then tick <strong>NVIDIA NVENC</strong> in <strong>Settings → Live transcoding</strong>.</p></div>
        <p class="docker-links">${ext(site.docs.docker, 'Docker and NAS setup')} · ${ext(transcoding, 'Hardware transcoding in Docker')}</p>`
  return dockerCard({ id: 'wms', system: 'docker', text, gpus: GPUS, code: serverCode })
}

// ---------------------------------------------------------------- WittyRelay

const RELAY_IMAGE = 'ghcr.io/wittywilla/wittyrelay:latest'
const ANNOUNCE = '/dns4/relay.example.com/udp/4001/quic-v1,/dns4/relay.example.com/tcp/4001'

function relayCode(mode) {
  if (mode === 'run') {
    return [
      'docker run -d --name wittyrelay --restart unless-stopped',
      '  --read-only --cap-drop ALL --security-opt no-new-privileges:true',
      '  -p 4001:4001/udp -p 4001:4001/tcp',
      '  -p 127.0.0.1:8080:8080 -p 127.0.0.1:8081:8081',
      '  -v wittyrelay-data:/data',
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
    '    restart: unless-stopped',
    '    ports:',
    '      - "4001:4001/udp"',
    '      - "4001:4001/tcp"',
    '      - "127.0.0.1:8080:8080" # health and metrics, this machine only',
    '      - "127.0.0.1:8081:8081" # the admin page, this machine only',
    '    volumes:',
    '      - wittyrelay-data:/data',
    '    environment:',
    `      WITTYRELAY_ANNOUNCE: "${ANNOUNCE}"`,
    '      WITTYRELAY_ACCESS: "key"',
    '      WITTYRELAY_KEYS: "<your key>"',
    '      WITTYRELAY_ADMIN: ":8081"',
    '    read_only: true',
    '    cap_drop: [ALL]',
    '    security_opt: ["no-new-privileges:true"]',
    '    mem_limit: 256m',
    'volumes:',
    '  wittyrelay-data:',
  ].join('\n')
}

export function relayDocker(repo) {
  const text = `
        <ol class="steps">
          <li><span><strong>Make an access key</strong> and put it in place of <code>&lt;your key&gt;</code>:
            <code class="docker-cmd"${only({ mode: 'compose' })}>docker compose run --rm wittyrelay key</code><code class="docker-cmd"${only({ mode: 'run' })}>docker run --rm ${RELAY_IMAGE} key</code></span></li>
          <li><span><strong>Change <code>relay.example.com</code></strong> to the machine’s name or public address, in both places.</span></li>
          <li><span><strong>Start it</strong>${'<span' + only({ mode: 'compose' }) + '>, with <code>docker compose up -d</code> next to the file</span>'}, and read its address, which ends in <code>/p2p/12D3KooW…</code>:
            <code class="docker-cmd"${only({ mode: 'compose' })}>docker compose logs wittyrelay | grep "relay address"</code><code class="docker-cmd"${only({ mode: 'run' })}>docker logs wittyrelay 2&gt;&amp;1 | grep "relay address"</code></span></li>
          <li><span><strong>Point your server at it</strong> in <strong>Settings → Remote Access → Peer-to-peer connections → Your own WittyRelay</strong>: paste the address and the key, choose <strong>Check</strong>, then <strong>Use this relay</strong>. Apps need nothing.</span></li>
        </ol>
        <p class="docker-links">${ext(repo + '#readme', 'Settings, limits and the admin page')} · ${ext(repo + '/blob/main/docker-compose.yml', 'The full docker-compose.yml')}</p>`
  return dockerCard({ id: 'relay', system: 'relay-docker', text, code: relayCode })
}
