// Writes community-index.json: what the library's firmware cards show for each
// Simple Touch entry in the Synthux community directory. Run by
// .github/workflows/community-index.yml, or by hand: node scripts/community-index.mjs
//
// A file or address as the first argument reads the directory from there instead, such as
// a local build of community-instruments: node scripts/community-index.mjs ../community-instruments/dist/projects.json
//
// Everything read here is other people's text. Strings are cut to a length and
// the page escapes them again. No date goes into the file, so it only changes
// when a firmware does.
//
// GITHUB_TOKEN (optional) lifts GitHub's API limit of 60 requests an hour.

import { access, mkdir, readFile, writeFile } from 'node:fs/promises';

const DIRECTORY = 'https://synthux-academy.github.io/community-instruments/projects.json';
const LABEL_FILE = 'simple-touch-labels.json';
const OUT = new URL('../community-index.json', import.meta.url);
const REPO_RE = /^https:\/\/(github\.com|codeberg\.org)\/([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/;
// An entry's path: its folder in a repository it shares with other firmwares (FOLDER_RE, core.js)
const FOLDER_RE = /^(?=.{1,200}$)[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_FILE = 400000;
const MEDIA = 'community-media';   // the videos' stills, beside the index
const YOUTUBE_RE = /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i;

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const https = (v) => (typeof v === 'string' && /^https:\/\/[^\s"'<>]+$/.test(v) ? v.slice(0, 300) : '');
// A file in the repository: no scheme, no leading slash, no "..".
const repoPath = (v, ext) => (typeof v === 'string' && v.length <= 200 && /^[\w.-]+(\/[\w.-]+)*$/.test(v) && !v.split('/').includes('..') && ext.test(v) ? v : '');

const THEMES = ['light', 'dark', 'vis', 'panel', 'gold', 'print'];   // THEME_NAMES, core.js
const SAFE_COLOUR = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*(,\s*[\d.]+%?\s*){2,3}\)|transparent|none|[a-z]{3,20})$/i;

// The colours of the creator's panel drawing, for the card's picture: the theme
// their file opens in and what it changes in that theme's panel. Plain values only.
function lookOf(d) {
  if (!d.design || typeof d.design !== 'object' || !('size1' in d.design)) return {};
  const theme = THEMES.includes(d.view?.theme) ? d.view.theme : 'panel';
  const src = d.design.v === 2 ? d.design.themes?.[theme]?.panel : null;
  const panel = {};
  for (const [k, v] of Object.entries(src && typeof src === 'object' ? src : {})) {
    if (!/^[a-z]{2,12}$/.test(k)) continue;
    if (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1000) panel[k] = v;
    else if (typeof v === 'string' && SAFE_COLOUR.test(v.trim())) panel[k] = v.trim();
  }
  return Object.keys(panel).length ? { theme, panel } : { theme };
}

// The label file's listing block, as listingOf (core.js) reads it: tags, a card image, lists of videos and
// sounds, each { src, text }, and up to 4 links, each { url, text }. Older files hold one address as a string.
const EXT = { video: /\.(mp4|m4v|mov|webm)$/i, audio: /\.(mp3|ogg|oga|wav|m4a|flac)$/i, image: /\.(png|jpe?g|webp)$/i };
const TAG_SUGGEST = ['Synth', 'FX', 'Sampler', 'Looper', 'Drum', 'Sequencer', 'Granular', 'Drone', 'Ambient', 'Generative', 'Experimental', 'MIDI', 'Utility'];
const tagKey = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const tagClean = (t) => (typeof t === 'string' ? t.replace(/[^\p{L}\p{N} &+./'-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 24).trim() : '');
const lines = (v) => (typeof v === 'string' ? v.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).slice(0, 10).join('\n').trim().slice(0, 600) : '');
// Tags in their usual spelling (tagsOf, core.js): the directory's lowercase slugs or a label file's words
function tagsOf(list) {
  const seen = new Set();
  const tags = [];
  for (const t of Array.isArray(list) ? list : []) {
    const c = tagClean(t);
    const k = tagKey(c);
    if (!k || seen.has(k) || tags.length === 6) continue;
    seen.add(k);
    tags.push(TAG_SUGGEST.find((x) => tagKey(x) === k) || c);
  }
  return tags;
}
function listingOf(l, repo = '') {
  const out = {};
  if (!l || typeof l !== 'object') return out;
  const tags = tagsOf(l.tags);
  if (tags.length) out.tags = tags;
  const image = repoPath(typeof l.image === 'string' ? l.image.trim() : '', EXT.image);
  if (image) out.image = image;
  for (const k of ['video', 'audio']) {
    const list = (Array.isArray(l[k]) ? l[k] : [l[k]]).map((e) => {
      const o = e && typeof e === 'object' ? e : { src: e };
      const v = typeof o.src === 'string' ? o.src.trim() : '';
      const src = https(v) || repoPath(v, EXT[k]);
      const text = lines(o.text);
      return !src ? null : text ? { src, text } : { src };
    }).filter(Boolean).slice(0, 6);
    if (list.length) out[k] = list;
  }
  const links = [];
  for (const e of Array.isArray(l.links) ? l.links : [l.links]) {
    const o = e && typeof e === 'object' ? e : { url: e };
    const url = https(typeof o.url === 'string' ? o.url.trim() : '');
    const text = typeof o.text === 'string' ? o.text.replace(/\s+/g, ' ').trim().slice(0, 40).trim() : '';
    if (!url || url.replace(/\/+$/, '') === repo || links.some((x) => x.url === url) || links.length === 4) continue;
    links.push(text ? { url, text } : { url });
  }
  if (links.length) out.links = links;
  return out;
}

const rawUrl = (r, path) => (r.host === 'github.com'
  ? `https://raw.githubusercontent.com/${r.owner}/${r.name}/HEAD/${path}`
  : `https://codeberg.org/api/v1/repos/${r.owner}/${r.name}/raw/${path}`);

async function text(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const t = await res.text();
    return t.length > MAX_FILE ? null : t;
  } catch { return null; }
}

// A YouTube video's still as community-media/yt-<id>.jpg, fetched once. The page shows it
// before anyone presses play, so opening the library sends nothing to YouTube.
async function still(video) {
  const m = video.match(YOUTUBE_RE);
  if (!m) return '';
  const path = `${MEDIA}/yt-${m[1]}.jpg`;
  const file = new URL(`../${path}`, import.meta.url);
  try { await access(file); return path; } catch { /* not fetched yet */ }
  // oardefault keeps a Short's portrait frame. hqdefault is 4:3 with bars.
  for (const name of [/\/shorts\//.test(video) ? 'oardefault' : 'maxresdefault', 'hqdefault']) {
    try {
      const res = await fetch(`https://i.ytimg.com/vi/${m[1]}/${name}.jpg`);
      if (!res.ok) continue;
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 2000 || bytes.length > 600000) continue;
      await mkdir(new URL(`../${MEDIA}/`, import.meta.url), { recursive: true });
      await writeFile(file, bytes);
      return path;
    } catch { /* try the next size */ }
  }
  return '';
}

async function latestRelease(r) {
  const api = r.host === 'github.com'
    ? `https://api.github.com/repos/${r.owner}/${r.name}/releases/latest`
    : `https://codeberg.org/api/v1/repos/${r.owner}/${r.name}/releases/latest`;
  const headers = { accept: 'application/json', 'user-agent': 'simple-touch-labels-index' };
  if (r.host === 'github.com' && process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(api, { headers });
    if (res.status === 404) return null;                 // no release
    if (!res.ok) throw new Error(`${api}: ${res.status}`);
    const d = await res.json();
    const bins = (Array.isArray(d.assets) ? d.assets : []).filter((a) => /\.bin$/i.test(a?.name || ''));
    return { tag: str(d.tag_name, 40), date: str(d.published_at, 10), bins: bins.length };
  } catch (e) {
    console.warn(String(e.message || e));
    return undefined;                                    // unknown: keep what the last snapshot had
  }
}

// The first link in a text to the repository owner's Pages (owner.github.io, owner.codeberg.page). pagesLink, community.js.
function pagesLink(r, t) {
  if (!t) return '';
  const host = r.host === 'github.com' ? 'github\\.io' : 'codeberg\\.page';
  const m = t.match(new RegExp(`https://${r.owner.replace(/\./g, '\\.')}\\.${host}(?:/[^\\s)"'<>\\]]*)?`, 'i'));
  return m ? https(m[0].replace(/[.,;:]+$/, '')) : '';
}

// The repository's Pages site and its website field. GitHub says has_pages. Codeberg says nothing, so its
// Pages address is tried (a pages branch, served at owner.codeberg.page/name/). undefined when the API failed.
async function repoSite(r) {
  const gh = r.host === 'github.com';
  const api = gh ? `https://api.github.com/repos/${r.owner}/${r.name}` : `https://codeberg.org/api/v1/repos/${r.owner}/${r.name}`;
  const headers = { accept: 'application/json', 'user-agent': 'simple-touch-labels-index' };
  if (gh && process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(api, { headers });
    if (!res.ok) throw new Error(`${api}: ${res.status}`);
    const d = await res.json();
    const homepage = https(str(gh ? d.homepage : d.website, 300));
    const own = r.name.toLowerCase() === `${r.owner.toLowerCase()}.${gh ? 'github.io' : 'codeberg.page'}`;
    let pages = '';
    if (gh && d.has_pages) pages = own ? `https://${r.owner.toLowerCase()}.github.io/` : `https://${r.owner.toLowerCase()}.github.io/${r.name}/`;
    if (!gh) {
      const url = `https://${r.owner.toLowerCase()}.codeberg.page/${r.name === 'pages' ? '' : r.name + '/'}`;
      try { if ((await fetch(url, { method: 'HEAD' })).ok) pages = url; } catch { /* no Pages */ }
    }
    return { pages, homepage };
  } catch (e) {
    console.warn(String(e.message || e));
    return undefined;
  }
}

// The build plays in the library only from the firmware's own repository (emulatorOf, core.js).
function ownBuild(wasm, r) {
  if (typeof wasm !== 'string') return false;
  const o = r.owner.toLowerCase();
  const u = wasm.toLowerCase();
  return r.host === 'github.com'
    ? u.startsWith(`https://raw.githubusercontent.com/${o}/${r.name.toLowerCase()}/`) || u.startsWith(`https://${o}.github.io/`)
    : u.startsWith(`https://codeberg.org/${o}/${r.name.toLowerCase()}/`) || u.startsWith(`https://${o}.codeberg.page/`);
}

function fromLabelFile(d, r) {
  if (!d || typeof d !== 'object' || !d.labels || !d.firmware) return null;
  const e = d.emulator && typeof d.emulator === 'object' ? d.emulator : {};
  const listing = listingOf(d.listing, `https://${r.host}/${r.owner}/${r.name}`);
  return {
    version: str(d.firmware.version, 24),
    play: e.embed === 'allowed' && e.abi === 'simple-touch-web/1' && ownBuild(e.wasm, r) && /^[0-9a-f]{64}$/.test(e.sha256 || ''),
    page: e.embed === 'link-only' ? https(e.url) : '',
    live: !!(d.device && typeof d.device === 'object' && d.device.live),
    oled: e.oled === true || !!d.oled,
    look: !!(d.design || d.theme || d.faceplate || d.faceplateFile),
    modes: Array.isArray(d.modes?.list) ? d.modes.list.length : 0,
    listing,
    ...lookOf(d),
  };
}

// known: the directory's collections by id
async function card(p, old, known) {
  const m = p.repo.match(REPO_RE);
  const r = { host: m[1], owner: m[2], name: m[3] };
  // A firmware in a folder (the entry's path) has its label file and README there. The repository's
  // releases, Pages and website belong to all of its firmwares, so they are not read.
  const dir = p.path || '';
  const at = (f) => (dir ? `${dir}/${f}` : f);

  const file = await text(rawUrl(r, at(LABEL_FILE)));
  let fromFile = null;
  if (file) { try { fromFile = fromLabelFile(JSON.parse(file), r); } catch { /* not JSON */ } }
  let readme = null;
  for (const n of ['README.md', 'readme.md', 'Readme.md']) {
    readme = await text(rawUrl(r, at(n)));
    if (readme) break;
  }

  // The directory's tags. The label file's listing.tags (deprecated) count only for an entry without them.
  const own = tagsOf(p.tags);
  const tags = own.length ? own : fromFile?.listing.tags || [];
  if (fromFile) delete fromFile.listing.tags;
  const collections = [...new Set(Array.isArray(p.collections) ? p.collections : [])].filter((id) => known.has(id));
  const out = {
    id: p.id,
    name: str(p.name, 80),
    author: str(p.author?.name, 80),
    authorUrl: https(p.author?.url),
    description: str(p.description, 200),
    repo: p.repo,
    ...(dir ? { path: dir } : {}),
    ...(tags.length ? { tags } : {}),
    ...(collections.length ? { collections } : {}),
    labels: 'none',
  };
  if (fromFile) {
    Object.assign(out, fromFile, { labels: 'file' });
    for (const k of ['version', 'page']) if (!out[k]) delete out[k];
    for (const k of ['play', 'live', 'oled', 'look', 'modes']) if (!out[k]) delete out[k];
    for (const v of out.listing.video || []) { const s = await still(v.src); if (s) v.still = s; }
    if (!Object.keys(out.listing).length) delete out.listing;
  } else if (readme) out.labels = 'readme';
  if (dir) {
    if (out.page) out.site = out.page;
    return out;
  }

  // The creator's own page, best first: a link-only build's page, the Pages site, a Pages address in the README,
  // the repository's website field. The library says so above the manual.
  const site = await repoSite(r);
  const best = out.page || site?.pages || pagesLink(r, readme) || site?.homepage || '';
  if (best && best.replace(/\/+$/, '') !== p.repo) out.site = best;
  else if (site === undefined && old?.site) out.site = old.site;

  const rel = await latestRelease(r);
  if (rel) out.release = rel;
  else if (rel === undefined && old?.release) out.release = old.release;
  return out;
}

const source = process.argv[2] || DIRECTORY;
const directory = /^https:\/\//.test(source) ? await (await fetch(source)).json() : JSON.parse(await readFile(source, 'utf8'));
const entries = (Array.isArray(directory.projects) ? directory.projects : [])
  .filter((p) => p && p.platform === 'touch' && typeof p.id === 'string' && typeof p.name === 'string' && REPO_RE.test(p.repo || '')
    && (p.path === undefined || (typeof p.path === 'string' && FOLDER_RE.test(p.path))))
  .sort((a, b) => a.id.localeCompare(b.id));
// Collections such as Residency 2026 (the directory's collections.json): id, title and showcase page
const known = new Map((Array.isArray(directory.collections) ? directory.collections : [])
  .filter((c) => c && SLUG_RE.test(c.id || '') && str(c.title, 80))
  .map((c) => [c.id, { id: c.id, title: str(c.title, 80), ...(https(c.url) ? { url: https(c.url) } : {}) }]));

let before = { firmware: [] };
try { before = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* first run */ }
const oldOf = (id) => (Array.isArray(before.firmware) ? before.firmware.find((c) => c.id === id) : null);

const firmware = [];
for (const p of entries) firmware.push(await card(p, oldOf(p.id), known));
const collections = [...known.values()].filter((c) => firmware.some((f) => f.collections?.includes(c.id)));

await writeFile(OUT, JSON.stringify({ format: 'simple-touch-index/1', collections, firmware }, null, 2) + '\n');
console.log(`${firmware.length} firmware: ${firmware.map((c) => `${c.id} (${c.labels})`).join(', ')}`);
