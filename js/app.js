/* LevelHoney — live video game wiki on RAWG data (sister site of Flickhoney and BingeHoney) */
(() => {
"use strict";

/* ---------- settings ---------- */
const SKEY = "levelhoney.settings.v1", DBKEY = "levelhoney.db.v1", LKEY = "levelhoney.pro.v1";
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const base = window.LEVELHONEY_CONFIG || {};
const cfg = Object.assign({ RAWG_KEY: "", FLICKHONEY_URL: "https://flickhoney.com", BINGEHONEY_URL: "https://bingehoney.com", STORE_REGION: "en-us" }, base);
const saved = store.get(SKEY, {});

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// RAWG images can be resized on their CDN: /media/resize/<width>/-/...
const IMG = (u, w = 640) => !u ? "" : w && /^https:\/\/media\.rawg\.io\/media\/(?!resize|crop)/.test(u) ? u.replace("/media/", `/media/resize/${w}/-/`) : u;
const year = d => (d || "").slice(0, 4);
const pad = n => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const daysAgo = n => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const THIS_YEAR = new Date().getFullYear();
const rnd = n => Math.floor(Math.random() * n);
const fmtNum = n => Number(n || 0).toLocaleString("en-US");
const stripHtml = s => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\n{3,}/g, "\n\n").trim();
const ICON = {
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24" style="transform:rotate(180deg)"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  to: '<svg class="i" viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>',
  on: '<svg class="i" viewBox="0 0 24 24"><path d="M7 7h10a5 5 0 0 1 0 10c-1.6 0-2.6-.8-3.4-1.6L12 14l-1.6 1.4C9.6 16.2 8.6 17 7 17A5 5 0 0 1 7 7zm1 3v1.2H6.8v1.6H8V14h1.6v-1.2h1.2v-1.6H9.6V10zm7.5.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm2 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>',
  seen: '<svg class="i" viewBox="0 0 24 24"><path d="M5 3h14v3h3v3a5 5 0 0 1-4.5 5A6 6 0 0 1 13 17.9V20h4v2H7v-2h4v-2.1A6 6 0 0 1 6.5 14 5 5 0 0 1 2 9V6h3zm0 5H4v1a3 3 0 0 0 1.4 2.5A6 6 0 0 1 5 10zm14 0v2c0 .5 0 1-.1 1.5A3 3 0 0 0 20 9V8z"/></svg>',
  drop: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4 12a8 8 0 0 1 12.9-6.3L5.7 16.9A8 8 0 0 1 4 12zm8 8a8 8 0 0 1-4.9-1.7L18.3 7.1A8 8 0 0 1 12 20z"/></svg>',
  share: '<svg class="i" viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.2 1l-7-4.1a3 3 0 0 0 0-1.8l7-4A3 3 0 1 0 15 5.1l-7 4.1a3 3 0 1 0 0 5.6l7 4.1A3 3 0 1 0 18 16z"/></svg>',
  list: '<svg class="i" viewBox="0 0 24 24"><path d="M3 6h12v2H3zm0 5h12v2H3zm0 5h8v2H3zm14-2v-3h2v3h3v2h-3v3h-2v-3h-3v-2z"/></svg>',
  lock: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M17 9V7A5 5 0 0 0 7 7v2H5v13h14V9zM9 7a3 3 0 0 1 6 0v2H9z"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  stats: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z"/></svg>',
  play: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="i" viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
  cal: '<svg class="i" viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5z"/></svg>',
  user: '<svg class="i" viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12h-6v-6h-4v6z"/></svg>',
  stack: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2 2 7l10 5 10-5zm0 13L4.2 11.1 2 12.2l10 5 10-5-2.2-1.1zm0 5-7.8-3.9L2 17.2l10 5 10-5-2.2-1.1z"/></svg>',
  gift: '<svg class="i" viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.5 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 1-1v1zm5 0V6a1 1 0 1 1 1 1zM4 13v7a1 1 0 0 0 1 1h6v-8zm9 8h6a1 1 0 0 0 1-1v-7h-7z"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M12 17.3l6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.4 4.7-1.6 7z"/></svg>',
  clock: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 3.5 2-1 1.7L11 13V6h2z"/></svg>',
  cart: '<svg class="i" viewBox="0 0 24 24"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5.2 4H2V2h4.6l.9 2H22l-3.6 8.2a2 2 0 0 1-1.8 1.2H8.1L7 15.5V16h12v2H5v-2.8l1.6-2.8z"/></svg>'
};
const nm = m => m.name || m.t || "";

let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800); }

/* ---------- API ---------- */
const cache = new Map();
// Saved copies of RAWG answers (browser Cache Storage), so pages you've seen open instantly.
// An old copy is shown at once and quietly refreshed in the background for next time.
const CNAME = "levelhoney-rawg-v1";
const ttlFor = path => /^\/(genres|platforms)/.test(path) ? 7 * 864e5 : /^\/games\/[\w-]+(\/|$)/.test(path) ? 864e5 : /^\/(developers|publishers|creators)\//.test(path) ? 3 * 864e5 : 3 * 36e5;
async function fetchJSON(url) {
  const r = await fetch(url, { headers: { accept: "application/json" } });
  if (!r.ok) { const e = new Error("RAWG " + r.status); e.status = r.status; throw e; }
  return r.json();
}
async function fromCache(key, path) {
  if (!("caches" in window)) return null;
  try {
    const c = await caches.open(CNAME), hit = await c.match(key); if (!hit) return null;
    const age = Date.now() - +(hit.headers.get("x-at") || 0), data = await hit.json();
    if (age > ttlFor(path)) fetchJSON(key).then(d => toCache(key, d)).catch(() => {});
    return data;
  } catch { return null; }
}
function toCache(key, data) {
  if (!("caches" in window)) return;
  caches.open(CNAME).then(c => c.put(key, new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "x-at": String(Date.now()) } }))).catch(() => {});
}
async function rawg(path, params = {}) {
  const u = new URL("https://api.rawg.io/api" + path);
  const p = Object.assign({ key: cfg.RAWG_KEY }, params);
  for (const [k, v] of Object.entries(p)) if (v !== "" && v != null) u.searchParams.set(k, v);
  const key = u.toString();
  if (cache.has(key)) return cache.get(key);
  const pr = fromCache(key, path).then(d => d || fetchJSON(key).then(d2 => { toCache(key, d2); return d2; }));
  cache.set(key, pr);
  pr.catch(() => cache.delete(key));
  return pr;
}
// start loading a game page when the pointer rests on its card
let hoverT;
document.addEventListener("pointerover", e => {
  const a = e.target.closest && e.target.closest('a[href^="#game/"]'); clearTimeout(hoverT); if (!a || !cfg.RAWG_KEY) return;
  hoverT = setTimeout(() => { const id = a.getAttribute("href").slice(6); rawg(`/games/${id}`).catch(() => {}); rawg(`/games/${id}/movies`).catch(() => {}); rawg(`/games/${id}/screenshots`, { page_size: 24 }).catch(() => {}); }, 120);
});
const soft = pr => pr.catch(() => ({ results: [] }));

/* ---------- platforms ---------- */
// RAWG parent platforms: short label for posters, full name for pages
const PP = { 1: ["PC", "PC"], 2: ["PS", "PlayStation"], 3: ["XB", "Xbox"], 7: ["NS", "Nintendo"], 4: ["iOS", "iOS"], 8: ["AND", "Android"], 5: ["MAC", "Mac"], 6: ["LIN", "Linux"], 11: ["SEGA", "SEGA"], 9: ["ATARI", "Atari"], 10: ["AMIGA", "Commodore / Amiga"], 12: ["3DO", "3DO"], 13: ["NEO", "Neo Geo"], 14: ["WEB", "Web"] };
const PP_ORDER = [1, 2, 3, 7, 4, 8, 5, 6, 11, 9, 10, 12, 13, 14];
const ppIds = m => m.parent_platforms ? m.parent_platforms.map(x => x.platform.id) : m.pp || [];
function ppPills(ids, max = 5) {
  const mine = myPlatforms();
  const list = PP_ORDER.filter(i => ids.includes(i));
  return list.length ? `<span class="pps">${list.slice(0, max).map(i => `<i class="${mine.includes(i) ? "mine" : ""}" title="${esc(PP[i][1])}">${PP[i][0]}</i>`).join("")}${list.length > max ? `<i>+${list.length - max}</i>` : ""}</span>` : "";
}

/* ---------- my lists database (saved in this browser) ---------- */
// db.games[id] = { id, t: name, s: slug, p: image, y: year, mc: Metascore, ur: players' score (0-5), g: genres, pp: parent platform ids,
//   pt: average hours, dev: developers, pub: publishers, w: "to" | "on" (playing) | "seen" (finished) | "drop" (abandoned),
//   v: 1 / -1, my: { rating, date, hours, pct, plat, replay, notes } }
let db = store.get(DBKEY, { games: {} });
if (!db.games) db = { games: {} };
if (!db.lists) db.lists = {};
const MOV = new Map(); // id -> saved info for games seen on screen, so buttons can save it
const remember = m => {
  if (!m || !m.id) return;
  const info = { t: m.name || m.t, s: m.slug || m.s, p: m.background_image !== undefined ? m.background_image : m.p, y: year(m.released) || m.y,
    mc: m.metacritic ?? m.mc, ur: m.rating ?? m.ur, g: m.genres ? m.genres.map(x => x.name) : m.g,
    pp: m.parent_platforms ? m.parent_platforms.map(x => x.platform.id) : m.pp, pt: m.playtime ?? m.pt,
    dev: m.developers ? m.developers.map(x => x.name) : m.dev, pub: m.publishers ? m.publishers.map(x => x.name) : m.pub };
  const old = MOV.get(String(m.id)) || {};
  for (const k in info) if (info[k] === undefined || info[k] === null || (Array.isArray(info[k]) && !info[k].length && old[k])) delete info[k];
  MOV.set(String(m.id), Object.assign(old, info));
};
const inLists = id => Object.values(db.lists).some(l => l.ids.includes(String(id)));
const st = id => db.games[id] || {};
function setState(id, patch) {
  id = String(id);
  const info = MOV.get(id) || {};
  const cur = Object.assign({ id }, db.games[id] || {}, info, patch, { at: Date.now() });
  if (cur.my && !Object.values(cur.my).some(v => v !== undefined && v !== "" && v !== 0)) delete cur.my;
  if (!cur.v && !cur.w && !cur.own && !cur.my && !inLists(id)) delete db.games[id]; else db.games[id] = cur;
  store.set(DBKEY, db);
  syncButtons(id); counts();
  if (!$("#home").hidden) renderList();
}
const WMSG = { to: ["Added to To play", "Removed from To play"], on: ["Marked as playing", "Removed from Playing"], seen: ["Marked as finished", "Unmarked as finished"], drop: ["Marked as abandoned", "Unmarked as abandoned"] };
function act(id, a) {
  const s = st(id);
  if (a === "up" || a === "down") {
    const v = a === "up" ? 1 : -1, nv = s.v === v ? 0 : v;
    setState(id, { v: nv });
    toast(nv === 1 ? "Liked" : nv === -1 ? "Disliked" : "Rating removed");
  } else {
    const nw = s.w === a ? "" : a;
    setState(id, { w: nw });
    toast(WMSG[a][nw ? 0 : 1]);
    if (curMovie && String(curMovie.id) === String(id)) renderSeries(curMovie);
  }
}
function pressed(id, a) { const s = st(id); return a === "up" ? s.v === 1 : a === "down" ? s.v === -1 : s.w === a; }
function syncButtons(id) {
  $$(`[data-act][data-id="${id}"]`).forEach(b => b.setAttribute("aria-pressed", pressed(id, b.dataset.act)));
  $$(`.card[data-mid="${id}"] .flag`).forEach(f => f.remove());
  const w = st(id).w;
  if (w) $$(`.card[data-mid="${id}"] .poster`).forEach(p => p.insertAdjacentHTML("beforeend", flag(w)));
}
const FLAG = { seen: "Finished", to: "To play", on: "Playing", drop: "Abandoned" };
const flag = w => w ? `<span class="flag${w === "on" ? " onf" : w === "drop" ? " dropf" : ""}">${FLAG[w]}</span>` : "";
function counts() {
  const all = Object.values(db.games);
  $("#toCount").textContent = all.filter(m => m.w === "to" || m.w === "on").length;
}

/* ---------- cards ---------- */
const LABEL = { up: "Like", down: "Dislike", to: "To play", on: "Playing", seen: "Finished", drop: "Abandoned" };
const scoreBadge = m => { const mc = m.metacritic ?? m.mc, ur = m.rating ?? m.ur; return mc ? `<span class="badge mc${mc >= 75 ? " hi" : mc >= 50 ? "" : " lo"}" title="Metascore">${mc}</span>` : ur ? `<span class="badge" title="Players' score">${ICON.star}${Number(ur).toFixed(1)}</span>` : ""; };
function card(m, rmList) {
  remember(m);
  const id = m.id, t = nm(m), p = m.background_image !== undefined ? m.background_image : m.p, y = year(m.released) || m.y || (m.tba ? "TBA" : "");
  const btns = ["up", "down", "to", "on", "seen"].map(a => `<button class="vb ${a}" data-act="${a}" data-id="${id}" aria-pressed="${pressed(String(id), a)}" aria-label="${LABEL[a]}" title="${LABEL[a]}">${ICON[a]}</button>`).join("");
  return `<a class="card" href="#game/${id}" data-mid="${id}"><div class="poster">${p ? `<img src="${esc(IMG(p, 640))}" alt="" loading="lazy">` : `<div class="noimg">${esc(t)}</div>`}${scoreBadge(m)}${flag(st(String(id)).w)}${ownOf(id) ? `<span class="ownf" title="${esc(ownLabel(ownOf(id)))}">${ICON.own}</span>` : ""}<div class="votes">${btns}</div>${rmList ? `<button class="rm" data-rm="${id}" data-list="${rmList}" aria-label="Remove from list" title="Remove from list">✕</button>` : ""}</div><h3>${esc(t)}</h3><span class="yr">${esc(y)}${ppPills(ppIds(m), 4)}</span></a>`;
}
const skeletons = n => Array.from({ length: n }, () => `<div><div class="skel"></div></div>`).join("");
const errBox = e => `<div class="empty">${e && (e.status === 401 || e.status === 403) ? "Couldn't load right now. Please try again in a few minutes." : e && e.status === 429 ? "Too many requests to RAWG right now. Wait a minute and try again." : "Couldn't load games. Check your internet connection and try again."}</div>`;

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (b) { e.preventDefault(); e.stopPropagation(); act(b.dataset.id, b.dataset.act); }
}, true);

/* ---------- genres ---------- */
let GENRES = [];
const gName = slug => (GENRES.find(g => g.slug === slug) || {}).name || "";

/* ---------- hero ---------- */
let heroTimer;
async function loadHero() {
  const rail = $("#heroRail");
  try {
    const d = await rawg("/games", { dates: `${daysAgo(120)},${todayStr()}`, ordering: "-added", page_size: 12, exclude_additions: true });
    const list = d.results.filter(m => m.background_image).slice(0, 8);
    list.forEach(remember);
    rail.innerHTML = list.map((m, i) => `<a class="slide" href="#game/${m.id}"><img src="${esc(IMG(m.background_image, 1280))}" alt="" ${i ? 'loading="lazy"' : ""}><div class="in solo"><div><div class="rank">#${i + 1} trending now</div><h1>${esc(m.name)}</h1><div class="facts">${[year(m.released), m.metacritic ? "Metascore " + m.metacritic : m.rating ? "★ " + m.rating.toFixed(1) : "", (m.genres || []).slice(0, 2).map(g => g.name).join(", ")].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</div>${ppPills(ppIds(m), 8)}${(m.short_screenshots || []).length > 1 ? `<div class="hshots">${m.short_screenshots.slice(1, 4).map(s => `<img src="${esc(IMG(s.image, 420))}" alt="" loading="lazy">`).join("")}</div>` : ""}</div></div></a>`).join("");
  } catch (e) { rail.innerHTML = `<div class="slide"><div class="in solo"><div><h1>LevelHoney</h1><p>${e.status === 401 || e.status === 403 ? "Couldn't load games right now. Please try again in a few minutes." : "Couldn't load trending games."}</p></div></div></div>`; }
  const step = d => { const w = rail.clientWidth, i = Math.round(rail.scrollLeft / w), n = rail.children.length; rail.scrollTo({ left: ((i + d + n) % n) * w, behavior: "smooth" }); };
  $("#heroPrev").onclick = () => step(-1);
  $("#heroNext").onclick = () => step(1);
  rail.onkeydown = e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
  clearInterval(heroTimer);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let paused = false;
    $(".hero").onmouseenter = () => paused = true; $(".hero").onmouseleave = () => paused = false;
    heroTimer = setInterval(() => { if (!paused && !$("#home").hidden && document.visibilityState === "visible") step(1); }, 8000);
  }
}

/* ---------- discover ---------- */
let spinSrc = "pop";
/* fake slot-machine spin: flicks through posters already on the page, slowing down, then lands on the pick */
function spinReel(box) {
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const srcs = [...new Set([...document.querySelectorAll("#grid .poster img, .row .poster img, .card .poster img")]
    .map(i => i.currentSrc || i.src).filter(s => s && !s.startsWith("data:")))].sort(() => Math.random() - .5).slice(0, 16);
  if (srcs.length < 4) return Promise.resolve();
  srcs.forEach(s => { new Image().src = s; });
  box.classList.remove("landed"); box.classList.add("spinning");
  box.innerHTML = `<div class="spinreel"><div class="poster"><img alt=""></div></div><div><p class="small" style="margin:0">Spinning…</p><h3 class="reel-t">?</h3><div class="reel-bar"><i></i></div></div>`;
  const img = box.querySelector(".spinreel img"), fr = img.parentElement, t = box.querySelector(".reel-t");
  return (async () => {
    let d = 55;
    for (let i = 0; i < srcs.length; i++) {
      img.src = srcs[i]; fr.classList.remove("tick"); void fr.offsetWidth; fr.classList.add("tick");
      t.textContent = "?".repeat(1 + (i % 3));
      await new Promise(r => setTimeout(r, d)); d = Math.min(d * 1.17, 340);
    }
    box.classList.remove("spinning"); box.classList.add("landed");
  })();
}
async function spin() {
  window.honeyTrack?.("spin");
  const box = $("#spin"), src = isPro() ? spinSrc : "pop", lk = isPro() ? "" : " (Pro)";
  const reel = spinReel(box);
  const sel = `<label class="spinsrc">Pick from <select id="spinSrc"><option value="pop" ${src === "pop" ? "selected" : ""}>Popular games</option><option value="to" ${src === "to" ? "selected" : ""}>My To-play list${lk}</option><option value="mine" ${src === "mine" ? "selected" : ""}>Games on my platforms${lk}</option><option value="short" ${src === "short" ? "selected" : ""}>Short games, under 10 hours${lk}</option></select></label>`;
  try {
    let m;
    if (src === "to") {
      const pool = Object.values(db.games).filter(x => x.w === "to");
      if (!pool.length) throw { msg: "Your To-play list is empty. Add games with the bookmark button first." };
      const r = pool[rnd(pool.length)];
      m = { id: +r.id, name: r.t, background_image: r.p, released: r.y ? r.y + "-01-01" : "", metacritic: r.mc, rating: r.ur, pp: r.pp };
    } else {
      const p = { ordering: "-added", metacritic: "75,100", page_size: 40, page: 1 + rnd(src === "pop" ? 12 : 4), exclude_additions: true };
      if (src === "mine") { if (!myPlatforms().length) throw { msg: "Choose your platforms in ⚙ Settings first." }; p.parent_platforms = myPlatforms().join(","); }
      let d = await rawg("/games", p);
      if (!d.results.length && p.page > 1) { p.page = 1; d = await rawg("/games", p); }
      let pool = d.results;
      if (src === "short") pool = pool.filter(x => x.playtime > 0 && x.playtime < 10);
      if (!pool.length) throw { msg: "No game found. Spin again." };
      m = pool[rnd(pool.length)];
    }
    remember(m);
    await reel;
    box.innerHTML = `<a class="card" href="#game/${m.id}" data-mid="${m.id}"><div class="poster">${m.background_image ? `<img src="${esc(IMG(m.background_image, 640))}" alt="">` : `<div class="noimg">${esc(m.name)}</div>`}</div></a><div><p class="small" style="margin:0">Your next game</p><h3>${esc(m.name)}</h3><span class="mut">${year(m.released)}${m.metacritic ? ` · Metascore ${m.metacritic}` : m.rating ? ` · ★ ${Number(m.rating).toFixed(1)}` : ""}${m.playtime ? ` · about ${m.playtime}h` : ""}</span><div class="acts"><button class="btn" id="spinAgain">Spin again</button><a class="btn ghost" href="#game/${m.id}">Open page</a><button class="btn ghost" data-act="to" data-id="${m.id}" aria-pressed="${pressed(String(m.id), "to")}">${ICON.to}To play</button></div>${sel}</div>`;
  } catch (e) { await reel; box.innerHTML = `<div class="spin-empty">${e && e.msg ? `<p class="mut">${esc(e.msg)}</p>` : errBox(e)}${sel}<div class="acts"><button class="btn" id="spinAgain">Spin again</button></div></div>`; }
  const sl = $("#spinSrc"); if (sl) sl.onchange = () => { if (sl.value !== "pop" && !isPro()) { sl.value = "pop"; return openPro("Smart spin is part of LevelHoney Pro."); } spinSrc = sl.value; spin(); };
  const ag = $("#spinAgain"); if (ag) ag.onclick = spin;
}
const MOODS = [
  { n: "Story-rich", p: { tags: "story-rich", metacritic: "75,100" } },
  { n: "Cozy & relaxing", p: { tags: "relaxing" } },
  { n: "Brutally hard", p: { tags: "difficult" } },
  { n: "Couch co-op", p: { tags: "local-co-op" } },
  { n: "Open worlds", p: { tags: "open-world", metacritic: "70,100" } },
  { n: "Horror nights", p: { tags: "horror" } },
  { n: "Indie gems", p: { genres: "indie", metacritic: "80,100" } },
  { n: "Retro classics", p: { dates: "1980-01-01,1999-12-31" } }
];
let mood = 0;
async function loadMood() {
  $("#moods").innerHTML = MOODS.map((m, i) => `<button class="chip" data-mood="${i}" aria-pressed="${i === mood}">${m.n}</button>`).join("");
  const row = $("#moodRow"); row.innerHTML = skeletons(6);
  try {
    const d = await rawg("/games", Object.assign({ ordering: "-added", page_size: 24, page: 1 + rnd(3), exclude_additions: true }, MOODS[mood].p));
    row.innerHTML = d.results.sort(() => Math.random() - .5).slice(0, 12).map(m => card(m)).join("") || `<div class="empty">Nothing here right now.</div>`;
  } catch (e) { row.innerHTML = errBox(e); }
}
$("#moods").onclick = e => { const b = e.target.closest("[data-mood]"); if (b) { mood = +b.dataset.mood; loadMood(); } };

function loadGenreChips() {
  $("#genreChips").innerHTML = GENRES.map(g => `<button class="chip" data-genre="${esc(g.slug)}">${esc(g.name)}<b>${g.games_count ? fmtNum(g.games_count) : ""}</b></button>`).join("");
}
$("#genreChips").onclick = e => { const b = e.target.closest("[data-genre]"); if (b) { $("#fGenre").value = b.dataset.genre; $("#q").value = ""; browse(true); $("#browse").scrollIntoView(); } };

/* ---------- browse ---------- */
const fDecade = $("#fDecade"), fYear = $("#fYear");
for (let d = Math.floor(THIS_YEAR / 10) * 10; d >= 1970; d -= 10) fDecade.insertAdjacentHTML("beforeend", `<option value="${d}">${d}s</option>`);
$("#fPlatform").insertAdjacentHTML("beforeend", PP_ORDER.map(i => `<option value="${i}">${esc(PP[i][1])}</option>`).join(""));
fDecade.onchange = () => {
  const d = +fDecade.value;
  $("#yearWrap").hidden = !d;
  if (d) {
    let o = `<option value="">All of the ${d}s</option>`;
    for (let y = Math.min(d + 9, THIS_YEAR + 1); y >= d; y--) o += `<option value="${y}">${y}</option>`;
    fYear.innerHTML = o;
  } else fYear.innerHTML = "";
  browse(true);
};
["#fGenre", "#fYear", "#fRating", "#fSort", "#fPlatform"].forEach(s => $(s).onchange = () => browse(true));

let bPage = 1, bBusy = false;
function filters() {
  return { q: $("#q").value.trim(), g: $("#fGenre").value, d: fDecade.value, y: fYear.value, r: $("#fRating").value, s: $("#fSort").value, pl: $("#fPlatform").value };
}
let bAgain = false;
let bEntity = null; // a creator / studio / publisher picked from the search results
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ent]");
  if (b) { e.preventDefault(); bEntity = { type: b.dataset.ent, id: b.dataset.eid, name: b.dataset.ename }; browse(true); $("#browse").scrollIntoView({ behavior: "smooth" }); return; }
  if (e.target.closest("#entBack")) { bEntity = null; browse(true); }
});
async function browse(reset) {
  if (bBusy) { if (reset) bAgain = true; return; }
  bBusy = true;
  const f = filters(), grid = $("#grid"), more = $("#loadMore");
  if (reset) { bPage = 1; grid.style.minHeight = grid.offsetHeight + "px"; grid.innerHTML = skeletons(12); }
  try {
    const p = { page: bPage, page_size: 30, genres: f.g, parent_platforms: f.pl, exclude_additions: true };
    if (f.y) p.dates = `${f.y}-01-01,${f.y}-12-31`;
    else if (f.d) p.dates = `${f.d}-01-01,${+f.d + 9}-12-31`;
    if (f.r) p.metacritic = `${f.r},100`;
    if (f.q && bEntity) { p[bEntity.type] = bEntity.id; p.ordering = f.s === "-added" ? "-added" : f.s; }
    else if (f.q) { p.search = f.q; p.search_precise = true; if (f.s !== "-added") p.ordering = f.s; }
    else {
      p.ordering = f.s;
      if (f.s === "-metacritic" && !f.r) p.metacritic = "1,100";
      if (f.s === "-released" && !f.y && !f.d) p.dates = `1970-01-01,${todayStr()}`;
      if (f.s === "-released" && p.dates && p.dates.slice(11) > todayStr()) p.dates = p.dates.slice(0, 11) + todayStr();
    }
    applyAdv(p, f);
    // a creator (Hideo Kojima), studio (Rockstar North) or publisher (Nintendo) also finds their games
    const lookups = f.q && !bEntity && bPage === 1 ? Promise.all(["creators", "developers", "publishers"].map(t => rawg("/" + t, { search: f.q, page_size: 6 }).then(r => (r.results || []).map(x => ({ ...x, type: t }))).catch(() => []))) : null;
    const d = await rawg("/games", p);
    let works = [], ent = null;
    if (lookups) {
      const norm = x => String(x || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim(), qn = norm(f.q);
      const all = (await lookups).flat().filter(x => x.games_count > 2 && (norm(x.name) === qn || (qn.length > 3 && norm(x.name).includes(qn)) || (qn.includes(" ") && qn.split(" ").every(w => norm(x.name).includes(w)))));
      all.sort((a, b) => (norm(b.name) === qn) - (norm(a.name) === qn) || b.games_count - a.games_count);
      const LBL = { creators: "Game creator", developers: "Studio", publishers: "Publisher" };
      $("#searchPeople").innerHTML = all.length ? `<div class="cast speople">${all.slice(0, 8).map(x => `<button class="person" data-ent="${x.type}" data-eid="${x.id}" data-ename="${esc(x.name)}"><div class="ph">${x.image || x.image_background ? `<img src="${esc(x.image || x.image_background)}" alt="" loading="lazy">` : `<span class="initial">${esc((x.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(x.name)}</b><small>${LBL[x.type]} · ${fmtNum(x.games_count)} games</small></div></button>`).join("")}</div>` : "";
      ent = all[0] || null;
      if (ent) {
        const q2 = { ...p, page: 1, page_size: 18, ordering: "-added", [ent.type]: ent.id }; delete q2.search; delete q2.search_precise;
        works = (await rawg("/games", q2).catch(() => ({ results: [] }))).results || [];
      }
    } else if (!f.q) $("#searchPeople").innerHTML = "";
    const ids = new Set(works.map(m => m.id));
    const list = advClient([...works, ...d.results.filter(m => !ids.has(m.id))]);
    const gn = f.g ? gName(f.g) + " " : "", when = f.y || (f.d ? f.d + "s" : ""), pn = f.pl ? " on " + PP[f.pl][1] : "";
    if (f.q && bEntity) {
      $("#browseTitle").textContent = bEntity.name;
      $("#count").innerHTML = `<span>${fmtNum(d.count)}</span> games by ${esc(bEntity.name)} · <button class="linkbtn" id="entBack">back to results for “${esc(f.q)}”</button>`;
    } else if (f.q) {
      $("#browseTitle").textContent = ent ? ent.name : "Search results";
      $("#count").innerHTML = ent
        ? `Top games by ${esc(ent.name)} (<button class="linkbtn" data-ent="${ent.type}" data-eid="${ent.id}" data-ename="${esc(ent.name)}">see all ${fmtNum(ent.games_count)}</button>) · plus <span>${fmtNum(d.count)}</span> games matching “${esc(f.q)}”`
        : `<span>${fmtNum(d.count)}</span> results for “${esc(f.q)}”${list.length < d.results.length ? " (filters applied)" : ""}`;
    } else {
      $("#browseTitle").textContent = `${gn}${gn ? "games" : "All games"}${pn}${when ? " · " + when : ""}`;
      $("#count").innerHTML = `<span>${fmtNum(d.count)}</span> games found`;
    }
    const html = list.map((m, i) => card(m) + ((i + 1) % 12 === 0 ? `<div class="adtile" data-ad="grid"></div>` : "")).join("");
    if (reset) grid.innerHTML = html || `<div class="empty">No games match. Try other filters.</div>`;
    else grid.insertAdjacentHTML("beforeend", html);
    more.hidden = !d.next || bPage >= 300;
    fillAds();
  } catch (e) { if (reset) grid.innerHTML = errBox(e); }
  grid.style.minHeight = "";
  bBusy = false;
  if (bAgain) { bAgain = false; browse(true); }
}
$("#loadMore").onclick = () => { bPage++; browse(false); };
let qT;
let qScrolled = false;
$("#q").oninput = () => {
  bEntity = null;
  clearTimeout(qT);
  if (!qScrolled && $("#q").value.trim()) {
    qScrolled = true;
    if (location.hash.startsWith("#game/") || location.hash.startsWith("#list/")) go("browse");
    else { const r = $("#browse").getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < 0) $("#browse").scrollIntoView({ behavior: "smooth" }); }
  }
  if (!$("#q").value.trim()) qScrolled = false;
  qT = setTimeout(() => browse(true), 400);
};
$("#searchForm").onsubmit = e => { e.preventDefault(); clearTimeout(qT); go("browse"); browse(true); };

/* ---------- my lists ---------- */
let tab = "to", onlyMine = false;
const BASE_TABS = [["to", "To play"], ["on", "Playing"], ["seen", "Finished"], ["drop", "Abandoned"], ["up", "Liked"], ["down", "Disliked"], ["own", "Owned"]];
const SPECIAL = { diary: ["Diary", "cal", () => diaryHTML()], people: ["Following", "user", () => peopleHTML()], cols: ["Franchises", "stack", () => colsHTML()], stats: ["My stats", "stats", () => statsHTML()], wrapped: ["Wrapped", "gift", () => wrappedHTML()] };
function renderTabs() {
  const all = Object.values(db.games);
  const n = { to: 0, on: 0, seen: 0, drop: 0, up: all.filter(m => m.v === 1).length, down: all.filter(m => m.v === -1).length, own: all.filter(m => m.own).length };
  all.forEach(m => { if (m.w in n) n[m.w]++; });
  const lock = isPro() ? "" : `<span class="protag">${ICON.lock}PRO</span>`;
  $("#tabs").innerHTML = BASE_TABS.map(([k, l]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[k]}${l} <b>${n[k]}</b></button>`).join("")
    + Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at).map(([k, l]) => `<button class="chip" data-tab="L:${k}" aria-pressed="${tab === "L:" + k}">${ICON.list}${esc(l.name)} <b>${l.ids.length}</b></button>`).join("")
    + `<button class="chip ghostchip" data-newlist>+ New list ${lock}</button>`
    + `<span class="tabsep"></span>` + Object.entries(SPECIAL).map(([k, [l, ic]]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[ic]}${l} ${lock}</button>`).join("");
}
$("#tabs").onclick = e => {
  if (e.target.closest("[data-newlist]")) { if (!isPro()) return openPro("Custom lists are part of LevelHoney Pro."); return openListModal(null); }
  const b = e.target.closest("[data-tab]"); if (!b) return;
  if (b.dataset.tab === "own" && !isPro()) return openPro("Your owned collection is part of LevelHoney Pro.");
  if (SPECIAL[b.dataset.tab] && !isPro()) return openPro(`${SPECIAL[b.dataset.tab][0]} is part of LevelHoney Pro.`);
  tab = b.dataset.tab; onlyMine = false; renderList();
};
function renderList() {
  if (tab.startsWith("L:") && !db.lists[tab.slice(2)]) tab = "to";
  if ((SPECIAL[tab] || tab.startsWith("L:") || tab === "own") && !isPro()) tab = "to";
  renderTabs(); counts();
  const grid = $("#listGrid"), sb = $("#statsBox"), tools = $("#listTools");
  tools.innerHTML = ""; sb.hidden = !SPECIAL[tab]; grid.hidden = !!SPECIAL[tab];
  if (SPECIAL[tab]) { sb.innerHTML = SPECIAL[tab][2](); if (tab === "wrapped") wireWrapped(); return; }
  const lock = isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`;
  let all, empty, rm = null, name;
  if (tab.startsWith("L:")) {
    const L = db.lists[tab.slice(2)]; rm = tab.slice(2); name = L.name;
    all = L.ids.map(id => db.games[id]).filter(Boolean);
    empty = "This list is empty. Open any game and press “Add to list”.";
    tools.innerHTML = `<div class="ltools"><span class="mut">${all.length} games</span><button class="btn ghost" id="shareList">${ICON.share}Share list</button><button class="btn ghost" id="renameList">Rename</button><button class="btn ghost danger" id="delList">Delete list</button></div>`;
    $("#renameList").onclick = () => openListModal(null, rm);
    $("#delList").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const ids = L.ids; delete db.lists[rm]; ids.forEach(id => setState(id, {})); store.set(DBKEY, db); tab = "to"; renderList(); toast("List deleted"); } else { b.dataset.sure = 1; b.textContent = "Click again to delete"; } };
  } else {
    name = BASE_TABS.find(t => t[0] === tab)[1];
    all = Object.values(db.games).filter(m => tab === "own" ? !!m.own : tab === "up" ? m.v === 1 : tab === "down" ? m.v === -1 : m.w === tab).sort((a, b) => b.at - a.at);
    if (onlyMine && isPro()) all = all.filter(m => (m.pp || []).some(p => myPlatforms().includes(p)));
    empty = onlyMine ? "None of these games are on your platforms." : { own: "Nothing in your collection yet. Open a title and press “Owned?” to add it with the platform you own it on.", to: "Nothing to play yet. Press the bookmark on any game to add it here.", on: "You're not playing anything yet. Press the controller button on a game.", seen: "No finished games yet. Press the trophy on a game to mark it.", drop: "No abandoned games. Mark one from its page when you give up on it.", up: "No liked games yet.", down: "No disliked games yet." }[tab];
    const backlog = tab === "to" && all.length ? all.reduce((a, m) => a + (m.pt || 0), 0) : 0;
    tools.innerHTML = all.length || onlyMine ? `<div class="ltools"><span class="mut">${all.length} games${backlog ? ` · about ${fmtNum(backlog)} hours of play` : ""}</span>${tab === "to" ? `<button class="chip" id="onlyMine" aria-pressed="${onlyMine}">Only on my platforms${lock}</button>` : ""}<button class="btn ghost" id="shareList">${ICON.share}Share list${lock}</button></div>` : "";
    const os = $("#onlyMine");
    if (os) os.onclick = () => { if (!isPro()) return openPro("My platforms is part of LevelHoney Pro."); if (!myPlatforms().length) { toast("Choose your platforms in ⚙ Settings first"); return; } onlyMine = !onlyMine; renderList(); };
  }
  const sh = $("#shareList"); if (sh) sh.onclick = () => shareListLink(name, all.map(m => m.id));
  grid.innerHTML = all.length ? all.map(m => card(m, rm)).join("") : `<div class="empty">${empty}</div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-rm]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const L = db.lists[b.dataset.list]; if (!L) return;
  L.ids = L.ids.filter(x => x !== b.dataset.rm); store.set(DBKEY, db); setState(b.dataset.rm, {}); toast(`Removed from ${L.name}`);
}, true);

/* custom lists modal (Pro) */
let lmMovie = null;
function openListModal(gameId, renameId) {
  lmMovie = gameId ? String(gameId) : null;
  const box = $("#listBox"), lists = Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at);
  if (renameId) {
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Rename list</h2><form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required value="${esc(db.lists[renameId].name)}" aria-label="List name"><button class="btn">Save</button></form>`;
    $("#lmForm").onsubmit = e => { e.preventDefault(); db.lists[renameId].name = $("#lmName").value.trim() || db.lists[renameId].name; store.set(DBKEY, db); $("#listModal").hidden = true; renderList(); };
  } else {
    const info = lmMovie ? (MOV.get(lmMovie) || db.games[lmMovie] || {}) : null;
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">${lmMovie ? "Add “" + esc(info.t || "game") + "” to a list" : "New list"}</h2>
      ${lmMovie ? (lists.length ? `<div class="lmlist">${lists.map(([k, l]) => `<label class="lmrow"><input type="checkbox" data-lk="${k}" ${l.ids.includes(lmMovie) ? "checked" : ""}><span>${esc(l.name)}</span><small>${l.ids.length}</small></label>`).join("")}</div>` : `<p class="mut">You have no lists yet. Make your first one:</p>`) : ""}
      <form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required placeholder="List name, e.g. Best couch co-op" aria-label="New list name"><button class="btn">${lmMovie ? "Create and add" : "Create list"}</button></form>`;
    $$("[data-lk]", box).forEach(c => c.onchange = () => {
      const L = db.lists[c.dataset.lk];
      L.ids = c.checked ? [...new Set([...L.ids, lmMovie])] : L.ids.filter(x => x !== lmMovie);
      store.set(DBKEY, db); setState(lmMovie, {}); toast(c.checked ? `Added to ${L.name}` : `Removed from ${L.name}`);
    });
    $("#lmForm").onsubmit = e => {
      e.preventDefault();
      const name = $("#lmName").value.trim(); if (!name) return;
      const k = "l" + Date.now().toString(36);
      db.lists[k] = { name, ids: lmMovie ? [lmMovie] : [], at: Date.now() };
      store.set(DBKEY, db);
      if (lmMovie) { setState(lmMovie, {}); toast(`Added to ${name}`); openListModal(lmMovie); }
      else { $("#listModal").hidden = true; tab = "L:" + k; renderList(); toast("List created"); }
    };
  }
  $("#listModal").hidden = false; setTimeout(() => $("#lmName")?.focus(), 30);
}

/* stats (Pro) */
// hours for a game: your own logged hours, or the average playtime for a finished game you didn't log
function hoursOf(m) {
  if (m.my?.hours) return { h: +m.my.hours, est: false };
  if (m.w === "seen" && m.pt) return { h: m.pt, est: true };
  return { h: 0, est: false };
}
const countBy = (arr, f) => { const c = {}; arr.forEach(m => [].concat(f(m) || []).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const bars = rows => { const max = Math.max(1, ...rows.map(r => r[1])); return rows.length ? rows.map(([k, v]) => `<div class="sbar"><span>${esc(k)}</span><div class="track"><i style="width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join("") : `<p class="mut">Mark games as playing or finished to see this.</p>`; };
const platOf = m => m.my?.plat ? [m.my.plat] : (m.pp || []).filter(p => myPlatforms().includes(p)).map(p => PP[p]?.[1]).slice(0, 1);
function statsHTML() {
  const all = Object.values(db.games), seen = all.filter(m => m.w === "seen"), played = all.filter(m => m.w === "seen" || m.w === "on" || m.w === "drop" || m.my?.hours);
  let hours = 0, est = 0;
  played.forEach(m => { const x = hoursOf(m); hours += x.h; if (x.est) est++; });
  const pcts = played.filter(m => m.my?.pct != null && m.my.pct !== "").map(m => +m.my.pct);
  const avgPct = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;
  const backlog = all.filter(m => m.w === "to"), backH = backlog.reduce((a, m) => a + (m.pt || 0), 0);
  const liked = all.filter(m => m.v === 1), favG = countBy(liked, m => m.g)[0];
  const ratings = played.filter(m => m.my?.rating).map(m => m.my.rating);
  return `<div class="stats">
    <div class="kpis">
      <div class="kpi"><b>${fmtNum(Math.round(hours))}<small>h</small></b><span>hours played${est ? ` (${est} estimated from average playtime)` : ""}</span></div>
      <div class="kpi"><b>${seen.length}<small> / ${all.filter(m => m.w === "on").length}</small></b><span>finished / playing now</span></div>
      <div class="kpi"><b>${backlog.length}</b><span>in your backlog${backH ? ` · about ${fmtNum(backH)}h` : ""}</span></div>
      <div class="kpi"><b>${avgPct == null ? "–" : avgPct + "<small>%</small>"}</b><span>average completion</span></div>
      <div class="kpi"><b>${all.filter(m => m.w === "drop").length}</b><span>abandoned</span></div>
      <div class="kpi"><b>${ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "–"}</b><span>your average rating</span></div>
      <div class="kpi"><b>${liked.length}<small> / ${all.filter(m => m.v === -1).length}</small></b><span>liked / disliked</span></div>
      <div class="kpi"><b class="sm">${favG ? esc(favG[0]) : "–"}</b><span>genre you like most</span></div>
    </div>
    <div class="two"><div><h3>Top genres you play</h3>${bars(countBy(played, m => m.g).slice(0, 8))}</div><div><h3>Your platforms</h3>${bars(countBy(played, platOf).slice(0, 8))}</div></div>
    <div class="two"><div><h3>Favourite developers</h3>${bars(countBy(played, m => m.dev).slice(0, 8))}</div><div><h3>Games by decade</h3>${bars(countBy(played, m => m.y ? m.y.slice(0, 3) + "0s" : "").slice(0, 8))}</div></div>
    <p class="small">Developers and genres are saved when you open a game page. Log your hours, completion and platform in each game's diary.</p>
  </div>`;
}
$("#csvBtn").onclick = () => exportCSV();
$("#csvLbl").onclick = e => { if (!isPro()) { e.preventDefault(); openPro("Importing your games is part of LevelHoney Pro."); } };
$("#csvFile").onchange = e => { const f = e.target.files[0]; if (f) importCSV(f); e.target.value = ""; };
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `levelhoney-lists-${todayStr()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$("#importFile").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data.games) throw 0;
    Object.assign(db.games, data.games);
    for (const [k, l] of Object.entries(data.lists || {})) db.lists[k] = db.lists[k] ? { ...db.lists[k], ids: [...new Set([...db.lists[k].ids, ...l.ids])] } : l;
    Object.assign(db.people, data.people || {}); Object.assign(db.fr, data.fr || {});
    store.set(DBKEY, db); counts(); renderList(); toast("Lists imported");
  } catch { toast("That file isn't a LevelHoney backup"); }
  e.target.value = "";
};

/* ---------- game page ---------- */
let curMovie = null; // the game open right now
const longDate = s => { if (!s) return ""; const [y, mo, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, mo - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
async function showMovie(id) {
  const pg = $("#moviePage");
  pg.innerHTML = `<div class="mhero"><div class="in"><div class="skel"></div><div><h1>Loading…</h1></div></div></div>`;
  window.scrollTo(0, 0);
  // everything starts at once; the page shows as soon as the main info arrives, the rest fills in
  const ex = { shots: soft(rawg(`/games/${id}/screenshots`, { page_size: 24 })), movies: soft(rawg(`/games/${id}/movies`)), series: soft(rawg(`/games/${id}/game-series`, { page_size: 40 })),
    adds: soft(rawg(`/games/${id}/additions`, { page_size: 20 })), parents: soft(rawg(`/games/${id}/parent-games`)), team: soft(rawg(`/games/${id}/development-team`, { page_size: 12 })) };
  let m;
  try { m = await rawg(`/games/${id}`); }
  catch (e) { pg.innerHTML = `<div class="sec">${errBox(e)}<p><a class="btn" href="#">Back to LevelHoney</a></p></div>`; return; }
  if (String(m.id) !== String(id) && /^\d+$/.test(String(m.id))) { history.replaceState(null, "", "#game/" + m.id); }
  curMovie = m; remember(m);
  if (db.games[m.id]) { Object.assign(db.games[m.id], MOV.get(String(m.id))); store.set(DBKEY, db); }
  document.title = `${m.name} (${year(m.released) || "TBA"}) · LevelHoney`;
  const pp = ppIds(m), plats = (m.platforms || []).map(x => x.platform.name);
  const devs = m.developers || [], pubs = m.publishers || [];
  const tags = (m.tags || []).filter(t => t.language === "eng").slice(0, 8);
  const desc = m.description_raw || stripHtml(m.description);
  const voteBtns = ["up", "down", "to", "on", "seen", "drop"].map(a => `<button class="btn ghost ${a}" data-act="${a}" data-id="${m.id}" aria-pressed="${pressed(String(m.id), a)}">${ICON[a]}${LABEL[a]}</button>`).join("");
  const cover = m.background_image_additional && m.background_image ? m.background_image : m.background_image || m.background_image_additional;

  pg.innerHTML = `
  <section class="mhero">${m.background_image_additional || m.background_image ? `<img class="bd" src="${esc(IMG(m.background_image_additional || m.background_image, 1280))}" alt="">` : ""}
    <div class="in">
      <div class="poster">${cover ? `<img src="${esc(IMG(cover, 640))}" alt="${esc(m.name)} cover art">` : `<div class="noimg">${esc(m.name)}</div>`}</div>
      <div>
        <a class="back" href="#">‹ Back to all games</a>
        <h1>${esc(m.name)}</h1>
        <div class="facts">${[m.tba ? "Coming: date to be announced" : m.released ? (m.released > todayStr() ? "Coming " : "") + longDate(m.released) : "", m.esrb_rating?.name ? "ESRB " + m.esrb_rating.name : "", m.playtime ? `About ${m.playtime}h to play` : "", m.name_original && m.name_original !== m.name ? "Original title: " + m.name_original : ""].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</div>
        <div class="tags">${(m.genres || []).map(g => `<a class="tag" href="#" data-genre-go="${esc(g.slug)}">${esc(g.name)}</a>`).join("")}${tags.slice(0, 4).map(t => `<span class="tag soft">${esc(t.name)}</span>`).join("")}</div>
        <div class="hplats">${ppPills(pp, 14)}</div>
        <div class="overview" id="ovw"><p>${esc(desc ? (desc.length > 600 ? desc.slice(0, 600).replace(/\s+\S*$/, "") + "…" : desc) : "No description yet.")}</p>${desc.length > 600 ? `<button class="linkbtn" id="ovMore">Read more</button>` : ""}</div>
        <div class="crew">${devs.length ? `<span>Developed by <b>${esc(devs.map(d => d.name).join(", "))}</b></span>` : ""}${pubs.length ? `<span>Published by <b>${esc(pubs.map(d => d.name).join(", "))}</b></span>` : ""}</div>
        <div class="myvote">${voteBtns}<button class="btn ghost" id="addList">${ICON.list}Add to list${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>${ownBtn(m.id, plats)}<button class="btn" id="shareBtn">${ICON.share}Share</button></div>
      </div>
    </div>
  </section>

  <section class="sec" id="myDiary"></section>

  ${dykSection(m)}

  <section class="sec"><h2>Ratings</h2><div class="scores">${scoreCards(m)}</div>
  ${(m.metacritic_platforms || []).length > 1 ? `<div class="mcplats">${m.metacritic_platforms.map(x => `<a class="chip sm" href="${esc(x.url || "#")}" target="_blank" rel="noopener">${esc(x.platform?.name || "")} <b>${x.metascore}</b></a>`).join("")}</div>` : ""}</section>

  <section class="sec two">
    <div><h2>Trailer</h2><div id="trailerBox">${trailerHTML(m, null, cover)}</div></div>
    <div class="watch"><h2>Where to buy</h2><div id="providers">${buyHTML(m, pp)}</div></div>
  </section>

  <div class="sec"><div class="adband" data-ad="movie"></div></div>

  <section class="sec" id="shotsSec"><h2>Screenshots</h2><div class="shots">${skeletons(4).replace(/<div><div class="skel"><\/div><\/div>/g, '<div class="shot skel"></div>')}</div></section>

  <div id="makersBox">${makersHTML(devs, pubs, [])}</div>

  <section class="sec" id="seriesSec" hidden></section>

  <section class="sec" id="soundtrack"><h2>Soundtrack</h2><div id="stBox">${soundtrackShell(m)}</div></section>

  <section class="sec"><h2>Reviews</h2>${reviews(m)}</section>

  <section class="sec" id="discuss" data-key="game:${m.id}" data-title="${esc(m.name)}"></section>

  <section class="sec" id="recsSec" hidden><h2>More like this</h2><div class="row" id="recsRow"></div></section>

  ${details(m, plats)}
  <div class="pad"></div>`;

  $("#shareBtn").onclick = () => share(m);
  $("#addList").onclick = () => isPro() ? openListModal(m.id) : openPro("Custom lists are part of LevelHoney Pro.");
  const om = $("#ovMore"); if (om) om.onclick = () => { $("#ovw").innerHTML = desc.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join(""); };
  fillAds();
  loadSoundtrack(m); renderDiaryBox(m);
  const live = () => curMovie === m && $("#moviePage").contains($("#trailerBox"));
  ex.movies.then(d => {
    const vids = d.results || []; if (!live() || !vids.length) return;
    const box = $("#trailerBox"); box.innerHTML = trailerHTML(m, vids, cover);
    const playVid = i => { const v = vids[i]; if (!v) return; $("#trailer").innerHTML = `<video src="${esc(v.data?.max || v.data?.["480"] || "")}" poster="${esc(v.preview || "")}" controls autoplay playsinline></video>`; stopAudio(); };
    box.onclick = e => { const b = e.target.closest("[data-vid]"); if (b) playVid(+b.dataset.vid); };
  });
  ex.shots.then(d => {
    if (!live()) return;
    const pics = (d.results || []).filter(s => !s.is_deleted).map(s => s.image);
    if (!pics.length && m.background_image_additional) pics.push(m.background_image_additional);
    const sec = $("#shotsSec"); if (!pics.length) { sec.hidden = true; return; }
    $(".shots", sec).innerHTML = pics.map((s, i) => `<button class="shot" data-shot="${i}" aria-label="Open screenshot ${i + 1}"><img src="${esc(IMG(s, 640))}" alt="" loading="lazy"></button>`).join("");
    $$(".shot", sec).forEach(b => b.onclick = () => openLightbox(pics, +b.dataset.shot));
  });
  ex.team.then(d => { if (live() && (d.results || []).length) $("#makersBox").innerHTML = makersHTML(devs, pubs, d.results); });
  Promise.all([ex.series, ex.adds, ex.parents]).then(([se, ad, pa]) => {
    if (!live()) return;
    m._series = se.results || []; m._adds = ad.results || []; m._parents = pa.results || [];
    renderSeries(m); loadRecs(m);
  });
}
function trailerHTML(m, vids, cover) {
  if (vids && vids.length) return `<div class="trailer" id="trailer"><button class="play" data-vid="0" aria-label="Play trailer"><img src="${esc(vids[0].preview)}" alt=""><span>▶</span></button></div>
      ${vids.length > 1 ? `<div class="vids">${vids.slice(0, 6).map((v, i) => `<button class="chip" data-vid="${i}">${esc((v.name || "Video " + (i + 1)).slice(0, 40))}</button>`).join("")}</div>` : ""}<p class="small"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.name + " trailer")}" target="_blank" rel="noopener">More trailers on YouTube</a></p>`;
  return `<div class="trailer" id="trailer">${m.clip?.clip ? `<video src="${esc(m.clip.clip)}" controls playsinline preload="none"></video>` : `<a class="ytsearch" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.name + " " + year(m.released) + " official trailer")}" target="_blank" rel="noopener">${cover ? `<img src="${esc(IMG(cover, 1280))}" alt="">` : ""}<span>▶</span><b>Watch the trailer on YouTube</b></a>`}</div>`;
}

/* trophies and score cards */
function scoreCards(m) {
  const card = (label, val, pct, href, note) => `<${href ? `a href="${esc(href)}" target="_blank" rel="noopener"` : "div"} class="sc"><small>${label}</small><b>${val}</b>${pct != null ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>` : ""}<small>${note || ""}</small></${href ? "a" : "div"}>`;
  const q = encodeURIComponent(m.name), steam = (m.stores || []).find(s => s.store?.slug === "steam");
  const out = [card("Players on RAWG", m.ratings_count ? m.rating.toFixed(2) + "/5" : "–", m.ratings_count ? m.rating * 20 : null, `https://rawg.io/games/${m.slug}`, fmtNum(m.ratings_count) + " ratings")];
  out.push(card("Metacritic", m.metacritic ? m.metacritic + "/100" : "View", m.metacritic || null, m.metacritic_url || `https://www.metacritic.com/search/${q}/?category=13`, m.metacritic ? (m.metacritic >= 75 ? "Generally favorable" : m.metacritic >= 50 ? "Mixed or average" : "Generally unfavorable") : "Metascore"));
  out.push(card("OpenCritic", "View", null, `https://opencritic.com/search?q=${q}`, "Critics' average"));
  out.push(card("Steam reviews", "View", null, steam?.url || `https://store.steampowered.com/search/?term=${q}`, steam ? "Player reviews on Steam" : "If it's on Steam"));
  out.push(card("HowLongToBeat", m.playtime ? m.playtime + "h" : "View", null, `https://howlongtobeat.com/?q=${q}`, m.playtime ? "Average playtime" : "Time to finish"));
  return out.join("");
}

/* where to buy: buttons open each store's own search for the game */
const REG = () => (cfg.STORE_REGION || "en-us").toLowerCase(), REGU = () => REG().replace(/-(\w+)$/, (_, c) => "-" + c.toUpperCase());
const STORES = {
  steam: ["Steam", q => `https://store.steampowered.com/search/?term=${q}`, "#1b2838"],
  "playstation-store": ["PlayStation Store", q => `https://store.playstation.com/${REG()}/search/${q}`, "#0070d1"],
  "xbox-store": ["Xbox Store", q => `https://www.xbox.com/${REG()}/search/results/games?q=${q}`, "#107c10"],
  nintendo: ["Nintendo eShop", q => REG() === "en-us" ? `https://www.nintendo.com/us/search/#q=${q}&cat=gme` : `https://www.nintendo.com/en-gb/Search/Search-299117.html?q=${q}`, "#e60012"],
  gog: ["GOG", q => `https://www.gog.com/en/games?query=${q}`, "#86328a"],
  "epic-games": ["Epic Games Store", q => `https://store.epicgames.com/${REGU()}/browse?q=${q}&sortBy=relevancy&sortDir=DESC`, "#2a2a2a"],
  xbox360: ["Xbox 360 Store", q => `https://www.xbox.com/${REG()}/search/results/games?q=${q}`, "#107c10"],
  "apple-appstore": ["App Store", q => `https://apps.apple.com/us/search?term=${q}`, "#0a84ff"],
  "google-play": ["Google Play", q => `https://play.google.com/store/search?q=${q}&c=apps`, "#01875f"],
  itch: ["itch.io", q => `https://itch.io/search?q=${q}`, "#fa5c5c"]
};
const MAIN_STORES = ["steam", "playstation-store", "xbox-store", "nintendo", "gog", "epic-games"];
function storeBtn(slug, title, small) {
  const s = STORES[slug]; if (!s) return "";
  return `<a class="prov${small ? " sm" : ""}" href="${esc(s[1](encodeURIComponent(title)))}" target="_blank" rel="noopener"><span class="sico" style="--sc:${s[2]}">${esc(s[0][0])}</span>${esc(s[0])}</a>`;
}
function buyHTML(m, pp) {
  const on = [...new Set((m.stores || []).map(s => s.store?.slug).filter(k => STORES[k]))];
  const others = MAIN_STORES.filter(k => !on.includes(k) && !(k === "xbox-store" && on.includes("xbox360")));
  const pc = pp.includes(1);
  return `${on.length ? `<h3>Sold on</h3><div class="provs">${on.map(k => storeBtn(k, m.name)).join("")}</div>` : `<div class="empty">No stores listed for this game yet. Try a search below.</div>`}
    <h3>Search other stores</h3><div class="provs">${others.map(k => storeBtn(k, m.name, true)).join("")}</div>
    ${pc ? `<p class="small">PC deals: <a href="https://isthereanydeal.com/search/?q=${encodeURIComponent(m.name)}" target="_blank" rel="noopener">compare prices on IsThereAnyDeal</a></p>` : ""}
    <p class="small">Buttons open each store's search for this game. Prices and availability change by country.</p>`;
}

/* developers, publishers and key people */
function makersHTML(devs, pubs, team) {
  const studio = (x, role, type) => `<button class="person studio" data-studio="${type}:${x.id}"><div class="ph">${x.image_background ? `<img src="${esc(IMG(x.image_background, 420))}" alt="" loading="lazy">` : `<span class="initial">${esc((x.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(x.name)}</b><small class="job">${role}</small>${x.games_count ? `<small>${fmtNum(x.games_count)} games</small>` : ""}</div></button>`;
  const seen = new Set(), list = [];
  devs.forEach(d => { seen.add("d" + d.id); list.push(studio(d, pubs.some(p => p.name === d.name) ? "Developer & publisher" : "Developer", "developers")); });
  pubs.forEach(p => { if (!devs.some(d => d.name === p.name)) list.push(studio(p, "Publisher", "publishers")); });
  const people = team.slice(0, 12).map(c => `<button class="person" data-studio="creators:${c.id}"><div class="ph">${c.image ? `<img src="${esc(IMG(c.image, 420))}" alt="" loading="lazy">` : `<span class="initial">${esc((c.name || "?")[0])}</span>`}</div><div class="t"><b>${esc(c.name)}</b><small class="job">${esc((c.positions || []).map(p => p.name).slice(0, 2).join(", "))}</small></div></button>`).join("");
  if (!list.length && !people) return "";
  return `<section class="sec"><h2>Developers &amp; publishers</h2><div class="cast">${list.join("")}</div>${people ? `<h3 class="subh">Key people</h3><div class="cast">${people}</div>` : ""}</section>`;
}

/* ---------- series / franchise (tracker is Pro) ---------- */
const played = id => { const s = st(String(id)); return s.w === "seen" || s.w === "on" || s.w === "drop"; };
function franchiseName(games) {
  const names = games.map(g => g.name || g.t || "");
  const words = names[0].split(/\s+/); let n = 0;
  const w = (x, i) => (x.split(/\s+/)[i] || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  while (n < words.length && w(names[0], n) && names.every(x => w(x, n) === w(names[0], n))) n++;
  const pre = words.slice(0, n).join(" ").replace(/[:\-–—,.]+$/, "").trim();
  return pre.length >= 3 ? pre : (curMovie?.name || names[0]);
}
function renderSeries(m) {
  const sec = $("#seriesSec"); if (!sec) return;
  const parts = [...(m._series || []), m].filter((x, i, a) => a.findIndex(y => y.id === x.id) === i)
    .sort((a, b) => (a.released || "9999").localeCompare(b.released || "9999"));
  const adds = m._adds || [], parents = m._parents || [];
  if (parts.length < 2 && !adds.length && !parents.length) { sec.hidden = true; return; }
  sec.hidden = false;
  let html = "";
  if (parts.length > 1) {
    parts.forEach(remember);
    const name = franchiseName(parts), done = parts.filter(x => st(String(x.id)).w === "seen").length;
    // remember the franchise so the Franchises tab can show it
    const key = "f" + Math.min(...parts.map(x => x.id));
    if (!db.fr) db.fr = {};
    db.fr[key] = { n: name, at: db.fr[key]?.at || Date.now(), games: parts.map(x => ({ id: x.id, t: x.name, p: x.background_image, y: year(x.released) })) };
    saveDb();
    const next = parts.find(x => !played(x.id) && x.released && x.released <= todayStr());
    html += `<h2>The ${esc(name)} series</h2>` + (isPro()
      ? `<div class="colprog"><div class="ptxt">You've finished <b>${done}</b> of ${parts.length} games${next ? ` · play next: <a href="#game/${next.id}">${esc(next.name)}</a>` : done === parts.length ? " · all done!" : ""}</div><div class="track"><i style="width:${done / parts.length * 100}%"></i></div></div>`
      : `<p class="small"><button class="linkbtn" data-open-pro>Track how far you are in the series with Pro</button></p>`)
      + `<div class="row franrow">${parts.map(x => card(x).replace('class="card"', `class="card${x.id === m.id ? " here" : ""}"`)).join("")}</div>`;
  }
  if (parents.length) html += `<h3 class="subh">This is an add-on for</h3><div class="row">${parents.map(x => card(x)).join("")}</div>`;
  if (adds.length) html += `<h3 class="subh">DLC, expansions &amp; editions</h3><div class="row">${adds.map(x => card(x)).join("")}</div>`;
  sec.innerHTML = html;
}
// Franchises tab (Pro)
function colsHTML() {
  const fr = Object.entries(db.fr || {}).filter(([, f]) => f.games.some(g => db.games[g.id]));
  if (!fr.length) return `<div class="empty">No franchises yet. Open a game that's part of a series (like Zelda or Final Fantasy) and add one of its games to your lists.</div>`;
  fr.sort((a, b) => b[1].games.filter(g => played(g.id)).length - a[1].games.filter(g => played(g.id)).length);
  return `<div class="cols">${fr.map(([k, f]) => {
    const done = f.games.filter(g => st(String(g.id)).w === "seen").length, next = f.games.find(g => !played(g.id) && g.y && +g.y <= THIS_YEAR);
    return `<div class="colrow"><div class="ch"><b>${esc(f.n)}</b><small>${done} of ${f.games.length} finished${next ? ` · next: <a href="#game/${next.id}">${esc(next.t)}</a>` : ""}</small></div><div class="track"><i style="width:${done / f.games.length * 100}%"></i></div>
      <div class="cposters">${f.games.map(g => `<a href="#game/${g.id}" class="${st(String(g.id)).w === "seen" ? "done" : played(g.id) ? "part" : ""}" title="${esc(g.t)} (${esc(g.y || "TBA")})">${g.p ? `<img src="${esc(IMG(g.p, 420))}" alt="" loading="lazy">` : `<span>${esc(g.t)}</span>`}</a>`).join("")}</div></div>`;
  }).join("")}</div>`;
}

/* more like this: RAWG's own "suggested" list needs a paid plan, so we build it.
   Fetch games sharing the game's most telling tags, then score every candidate by how many
   telling tags and genres it shares (rare tags like "metroidvania" count much more than "2D"). */
const NOISE_TAG = /steam|controller|achievement|cloud|trading|soundtrack|^singleplayer$|^multiplayer$|online|^co-op$|^vr$|remote-play|stats|leaderboard|in-app|free-to-play|early-access|ray-tracing|hdr|keyboard|tablet|workshop|captions|commentary|valve|moddable|editor|full-audio|cross-platform|split-screen|^pvp$|^pve$|mmo|great-|^2d$|^3d$|^fps$|^tps$|^classic$|^old-school$|^cute$|^funny$|^atmospheric$|exploration|story-rich|^fantasy$|^violent$|^gore$|^blood$|^nudity$|^mature$|^sexual|^female-protagonist$|^first-person$|^third-person$|^multiple-endings$|^replay-value$|^difficult$|^physics$|^singleplayer/;
const tagW = t => Math.log(500000 / Math.max(50, t.games_count || 500000));
const goodTags = tags => (tags || []).filter(t => t.language === "eng" && !NOISE_TAG.test(t.slug));
async function loadRecs(m) {
  const skip = new Set([m.id, ...(m._series || []).map(x => x.id), ...(m._adds || []).map(x => x.id), ...(m._parents || []).map(x => x.id)]);
  const mine = goodTags(m.tags), mineIds = new Map(mine.map(t => [t.id, t])), genres = new Set((m.genres || []).map(g => g.id));
  // seed queries: the 3 most telling tags that still have enough games, plus genres + best tag
  const seeds = mine.filter(t => t.games_count >= 150).sort((a, b) => a.games_count - b.games_count).slice(0, 3);
  const qs = seeds.map(t => ({ tags: t.id, ordering: "-added", page_size: 40, exclude_additions: true }));
  if (genres.size && seeds[0]) qs.push({ genres: [...genres].join(","), tags: seeds.slice(0, 2).map(t => t.id).join(","), ordering: "-rating", metacritic: "70,100", page_size: 40, exclude_additions: true });
  if (!qs.length && genres.size) qs.push({ genres: [...genres][0], ordering: "-added", page_size: 40, exclude_additions: true });
  try {
    const pools = await Promise.all(qs.map(q => soft(rawg("/games", q))));
    if (curMovie !== m || !$("#recsRow")) return;
    const seen = new Map();
    for (const d of pools) for (const g of d.results || []) if (!skip.has(g.id) && !seen.has(g.id) && !/\b(dlc|soundtrack|season pass|expansion)\b/i.test(g.name)) seen.set(g.id, g);
    const nm0 = m.name.toLowerCase().split(/[:\-–]/)[0].trim();
    const scored = [...seen.values()].map(g => {
      const shared = goodTags(g.tags).filter(t => mineIds.has(t.id));
      const gs = (g.genres || []).filter(x => genres.has(x.id)).length;
      let sc = shared.reduce((a, t) => a + tagW(t), 0) + gs * 1.5;
      if (genres.size) sc *= .45 + .55 * gs / genres.size;     // same kind of game matters as much as shared tags
      if (shared.length < 2) sc *= .4;                        // one shared tag is weak evidence
      if (g.name.toLowerCase().startsWith(nm0) && nm0.length > 3) sc *= .3; // same-name spin-offs already shown in the series
      sc += Math.log10((g.added || 0) + 10) * .6 + (g.metacritic ? (g.metacritic - 70) / 30 : 0); // prefer known, well-rated games on ties
      return [sc, g];
    }).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
    if (!scored.length) return;
    $("#recsRow").innerHTML = scored.map(x => card(x)).join(""); $("#recsSec").hidden = false;
  } catch {}
}

/* ---------- theme music (Pro) ---------- */
let themeFade = null;
function pickTheme(tracks) {
  const ok = tracks.filter(t => t.previewUrl);
  for (const re of [/main theme|title theme|main title|title screen|main menu/i, /\btheme\b/i, /opening|intro|prologue|overture|menu/i]) { const t = ok.find(x => re.test(x.trackName)); if (t) return t; }
  return ok[0];
}
function playTheme(m, tracks) {
  const t = pickTheme(tracks); if (!t || curMovie !== m) return;
  stopAudio();
  const a = new Audio(t.previewUrl); a.volume = 0; stAudio = a;
  a.play().then(() => {
    let v = 0; clearInterval(themeFade);
    themeFade = setInterval(() => { v = Math.min(.4, v + .02); a.volume = v; if (v >= .4) clearInterval(themeFade); }, 80);
    const b = $(`.tplay[data-prev="${CSS.escape(t.previewUrl)}"]`); if (b) { b.classList.add("on"); b.innerHTML = ICON.pause; }
    showThemeBar(t.trackName);
  }).catch(() => { showThemeBar(t.trackName, true); }); // browser blocked autoplay: show a play button instead
  a.onended = () => { hideThemeBar(); $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; }); };
  themeTrack = { m, tracks };
}
let themeTrack = null;
function showThemeBar(name, blocked) {
  let bar = $("#themeBar");
  if (!bar) { bar = document.createElement("div"); bar.id = "themeBar"; bar.className = "themebar"; document.body.appendChild(bar); }
  bar.innerHTML = `<span class="eq${blocked ? " off" : ""}" aria-hidden="true"><i></i><i></i><i></i></span><span class="tbn"><small>Theme music</small>${esc(name)}</span>${blocked ? `<button class="btn sm" id="tbPlay">${ICON.play}Play</button>` : ""}<button class="tbmute" id="tbMute" aria-label="Mute theme music" title="Mute theme music (remembered)"><svg class="i" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg></button>`;
  bar.hidden = false;
  $("#tbMute").onclick = () => { db.prefs.mute = true; saveDb(); stopAudio(); toast("Theme music muted. Turn it back on in ⚙ Settings."); };
  const pb = $("#tbPlay"); if (pb) pb.onclick = () => { if (themeTrack) playTheme(themeTrack.m, themeTrack.tracks); };
}
function hideThemeBar() { const b = $("#themeBar"); if (b) b.hidden = true; }
function stopAudio() {
  clearInterval(themeFade);
  if (stAudio) { stAudio.pause(); stAudio = null; }
  $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; });
  hideThemeBar();
}

/* ---------- soundtrack (iTunes Search API) ---------- */
let stAudio = null;
function stLinks(m) {
  const q = encodeURIComponent(`${m.name} soundtrack`);
  return `<div class="stlinks"><a class="chip" href="https://open.spotify.com/search/${q}" target="_blank" rel="noopener">Spotify</a><a class="chip" href="https://music.apple.com/search?term=${q}" target="_blank" rel="noopener">Apple Music</a><a class="chip" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">YouTube</a><a class="chip" href="https://vgmdb.net/search?q=${encodeURIComponent(m.name)}" target="_blank" rel="noopener">VGMdb</a><a class="chip" href="https://downloads.khinsider.com/search?search=${encodeURIComponent(m.name)}" target="_blank" rel="noopener">KHInsider</a></div>`;
}
const soundtrackShell = m => `<div id="stAlbum"><p class="mut">Looking for the soundtrack album…</p></div>${stLinks(m)}`;
async function loadSoundtrack(m) {
  const box = $("#stAlbum"); if (!box) return;
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  try {
    const sr = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(m.name + " soundtrack")}&entity=album&media=music&limit=25`).then(r => r.json());
    const t = norm(m.name.replace(/\s*\(\d{4}\)$/, "")), y = +year(m.released);
    const cands = (sr.results || []).filter(a => norm(a.collectionName).includes(t) && /soundtrack|score|music from|original|o\.s\.t|ost|video game/i.test(a.collectionName));
    cands.sort((a, b) => Math.abs(+year(a.releaseDate) - y) - Math.abs(+year(b.releaseDate) - y));
    const al = cands[0];
    if (curMovie !== m || !$("#stAlbum")) return;
    if (!al) { box.innerHTML = `<p class="mut">No soundtrack album found automatically. Try the links below.</p>`; return; }
    const lr = await fetch(`https://itunes.apple.com/lookup?id=${al.collectionId}&entity=song`).then(r => r.json());
    const tracks = (lr.results || []).filter(x => x.wrapperType === "track");
    if (curMovie !== m || !$("#stAlbum")) return;
    const mmss = ms => ms ? `${Math.floor(ms / 60000)}:${pad(Math.floor(ms / 1000) % 60)}` : "";
    box.innerHTML = `<div class="album"><img src="${esc((al.artworkUrl100 || "").replace("100x100", "400x400"))}" alt="" loading="lazy"><div class="ainfo"><h3>${esc(al.collectionName)}</h3><p class="mut">${esc(al.artistName)} · ${esc(year(al.releaseDate))} · ${al.trackCount} tracks</p><a class="btn ghost" href="${esc(al.collectionViewUrl)}" target="_blank" rel="noopener">Open album</a></div>
      <ol class="tracks">${tracks.slice(0, 40).map(tr => `<li><button class="tplay" ${tr.previewUrl ? `data-prev="${esc(tr.previewUrl)}"` : "disabled"} aria-label="Play preview of ${esc(tr.trackName)}">${ICON.play}</button><span class="tn">${esc(tr.trackName)}<small>${esc(tr.artistName)}</small></span><span class="tt">${mmss(tr.trackTimeMillis)}</span></li>`).join("")}</ol></div>
      <p class="small">30-second previews from Apple Music.</p>`;
    if (isPro() && !db.prefs.mute) playTheme(m, tracks);
    box.onclick = e => {
      const b = e.target.closest("[data-prev]"); if (!b) return;
      const playing = b.classList.contains("on");
      hideThemeBar();
      if (stAudio) { stAudio.pause(); stAudio = null; }
      $$(".tplay.on").forEach(x => { x.classList.remove("on"); x.innerHTML = ICON.play; });
      if (playing) return;
      stAudio = new Audio(b.dataset.prev); stAudio.play().catch(() => {});
      b.classList.add("on"); b.innerHTML = ICON.pause;
      stAudio.onended = () => { b.classList.remove("on"); b.innerHTML = ICON.play; };
    };
  } catch { if ($("#stAlbum")) $("#stAlbum").innerHTML = `<p class="mut">Couldn't load the soundtrack right now. Try the links below.</p>`; }
}

/* ---------- reviews: what players say, plus critics' and players' review sites ---------- */
const RT = { exceptional: "Exceptional", recommended: "Recommended", meh: "Meh", skip: "Skip" };
function reviews(m) {
  const rs = (m.ratings || []).slice().sort((a, b) => b.id - a.id), total = m.ratings_count || 0, q = encodeURIComponent(m.name);
  const steam = (m.stores || []).find(s => s.store?.slug === "steam");
  const links = [[`https://opencritic.com/search?q=${q}`, "Critic reviews on OpenCritic"], [m.metacritic_url || `https://www.metacritic.com/search/${q}/?category=13`, "Critic reviews on Metacritic"],
    [steam?.url || `https://store.steampowered.com/search/?term=${q}`, "Player reviews on Steam"], [`https://rawg.io/games/${m.slug}/reviews`, "Player reviews on RAWG"], [m.reddit_url, m.reddit_name ? `Discussion on ${m.reddit_name}` : "Discussion on Reddit"]].filter(x => x[0]);
  return `<div class="revwrap">${total ? `<div class="rvbars"><h3>What ${fmtNum(total)} players say</h3>${rs.map(r => `<div class="sbar rv ${esc(r.title)}"><span>${esc(RT[r.title] || r.title)}</span><div class="track"><i style="width:${r.percent}%"></i></div><b>${Math.round(r.percent)}%</b></div>`).join("")}</div>` : `<div class="empty">No player ratings yet.</div>`}
    <div class="revlinks"><h3>Read the reviews</h3>${links.map(([u, t]) => `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join("")}</div></div>`;
}

/* ---------- details (bottom of the page) ---------- */
function details(m, plats) {
  const row = (k, v) => v ? `<div class="dl"><dt>${k}</dt><dd>${v}</dd></div>` : "";
  const join = a => a.filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("");
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const pr = (m.platforms || []).map(p => `<span>${esc(p.platform.name)}${p.released_at && p.released_at !== m.released ? ` <small class="mut">(${esc(year(p.released_at))})</small>` : ""}</span>`).join("");
  const pc = (m.platforms || []).find(p => p.platform.slug === "pc")?.requirements || (m.platforms || []).find(p => p.requirements?.minimum)?.requirements;
  const req = s => s ? `<pre class="req">${esc(stripHtml(s).replace(/^(Minimum|Recommended):\s*/i, ""))}</pre>` : "";
  const abs = m.added_by_status || {};
  const left = [
    row("Release date", m.tba ? "To be announced" : esc(longDate(m.released))),
    row("Platforms", pr),
    row("Developers", join((m.developers || []).map(d => d.name))),
    row("Publishers", join((m.publishers || []).map(d => d.name))),
    row("Genres", join((m.genres || []).map(g => g.name))),
    row("Age rating", m.esrb_rating ? `ESRB ${esc(m.esrb_rating.name)}` : ""),
    row("Official site", m.website ? `<a href="${esc(m.website)}" target="_blank" rel="noopener">${esc(host(m.website))} ↗</a>` : ""),
    row("Also known as", join((m.alternative_names || []).slice(0, 4))),
    row("Tags", join((m.tags || []).filter(t => t.language === "eng").slice(0, 14).map(t => t.name))),
    row("RAWG page", `<a href="https://rawg.io/games/${esc(m.slug)}" target="_blank" rel="noopener">rawg.io/games/${esc(m.slug)} ↗</a>`)
  ].join("");
  const play = [
    row("Average playtime", m.playtime ? `${m.playtime} hours` : ""),
    row("Achievements", m.achievements_count ? `<a href="https://rawg.io/games/${esc(m.slug)}/achievements" target="_blank" rel="noopener">${fmtNum(m.achievements_count)} ↗</a>` : ""),
    row("DLC & editions", m.additions_count ? String(m.additions_count) : ""),
    row("Games in the series", m.game_series_count ? String(m.game_series_count + 1) : ""),
    row("Players on RAWG", m.added ? `${fmtNum(m.added)} have it · ${fmtNum(abs.playing)} playing · ${fmtNum(abs.beaten)} finished · ${fmtNum(abs.toplay)} want to play · ${fmtNum(abs.dropped)} dropped` : "")
  ].join("");
  const tech = [row("Minimum (PC)", req(pc?.minimum)), row("Recommended (PC)", req(pc?.recommended))].join("");
  return `<section class="sec two details">
    <div><h2>Details</h2><dl>${left}</dl></div>
    <div><h2>Playing it</h2><dl>${play}</dl>
      ${tech ? `<h2 style="margin-top:28px">System requirements</h2><dl>${tech}</dl>` : ""}</div>
  </section>`;
}

async function share(m) {
  const url = location.href, title = `${m.name} (${year(m.released) || "TBA"}) on LevelHoney`;
  try {
    if (navigator.share) { await navigator.share({ title, text: title, url }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied"); }
  catch { prompt("Copy this link:", url); }
}

/* ---------- developer / publisher / person window ---------- */
const STYPE = { developers: ["Developer", "developers"], publishers: ["Publisher", "publishers"], creators: ["Game creator", "creators"] };
let curPerson = null;
async function showPerson(code) {
  const [type, id] = code.split(":"); if (!STYPE[type]) return;
  const modal = $("#personModal"), box = $("#personBox");
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><p>Loading…</p>`;
  modal.hidden = false;
  try {
    const [p, top, soon] = await Promise.all([rawg(`/${type}/${id}`), rawg("/games", { [STYPE[type][1]]: id, ordering: "-added", page_size: 20 }), soft(rawg("/games", { [STYPE[type][1]]: id, dates: `${todayStr()},${THIS_YEAR + 6}-12-31`, ordering: "released", page_size: 6 }))]);
    p._type = type; p._code = code; curPerson = p;
    const games = top.results || [];
    const desc = stripHtml(p.description);
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
      <div class="pbio"><div class="ph wide">${p.image_background || p.image ? `<img src="${esc(IMG(p.image || p.image_background, 640))}" alt="">` : `<span class="initial">${esc(p.name[0])}</span>`}</div>
      <div><h2>${esc(p.name)}</h2><div class="facts"><span>${STYPE[type][0]}</span>${p.games_count ? `<span>${fmtNum(p.games_count)} games</span>` : ""}${(p.positions || []).length ? `<span>${esc(p.positions.map(x => x.name).join(", "))}</span>` : ""}</div>
      <p class="biotext">${esc(desc ? (desc.length > 900 ? desc.slice(0, 900).replace(/\s+\S*$/, "") + "…" : desc) : "No description on RAWG yet.")}</p>
      <a class="small" style="color:var(--y)" href="https://rawg.io/${type}/${esc(p.slug)}" target="_blank" rel="noopener">Full page on RAWG</a></div></div>
      ${personExtras(p, soon.results || [])}
      ${games.length ? `<div class="known"><h3>Best known for</h3><div class="row">${games.map(x => card(x)).join("")}</div></div>` : ""}`;
  } catch (e) { box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>${errBox(e)}`; }
  $(".x", box).focus();
}
// how many of a studio's games you've played, from the developers/publishers saved with your games
function studioProgress(name, type, total) {
  const field = type === "publishers" ? "pub" : "dev";
  const mine = Object.values(db.games).filter(g => (g[field] || []).includes(name));
  return { n: mine.filter(g => played(g.id)).length, fin: mine.filter(g => g.w === "seen").length, total: total || 0 };
}
function followBtn(p) {
  const on = !!db.people[p._code];
  return `<button class="btn ${on ? "" : "ghost"}" data-follow="${esc(p._code)}">${on ? ICON.check + "Following" : "+ Follow"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>`;
}
function personExtras(p, soon) {
  const pr = p._type !== "creators" ? studioProgress(p.name, p._type, p.games_count) : null;
  const upcoming = soon.filter(g => g.released && g.released >= todayStr() || g.tba).slice(0, 6);
  return `<div class="pextra"><span id="followWrap">${followBtn(p)}</span>${isPro() && pr ? `<div class="prog"><div class="ptxt">You've played <b>${pr.n}</b> of their games${pr.fin ? ` and finished ${pr.fin}` : ""}</div><div class="track"><i style="width:${pr.total ? Math.min(100, pr.n / Math.min(pr.total, 50) * 100) : 0}%"></i></div></div>` : ""}</div>
    ${isPro() && upcoming.length ? `<div class="upc"><h3>Coming soon</h3>${upcoming.map(c => `<a class="upr" href="#game/${c.id}"><b>${esc(c.name)}</b><span>${c.released ? esc(longDate(c.released)) : "Date not announced"}</span></a>`).join("")}</div>` : ""}`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-follow]"); if (!b) return;
  if (!isPro()) return openPro("Following developers is part of LevelHoney Pro.");
  const code = b.dataset.follow;
  if (db.people[code]) { delete db.people[code]; toast("Unfollowed"); }
  else if (curPerson && curPerson._code === code) { db.people[code] = { name: curPerson.name, img: curPerson.image || curPerson.image_background, type: curPerson._type, n: curPerson.games_count, at: Date.now() }; toast(`Following ${curPerson.name}`); }
  saveDb();
  const w = $("#followWrap"); if (w && curPerson) w.innerHTML = followBtn(curPerson);
  if (!$("#home").hidden) renderList();
});
function peopleHTML() {
  const ps = Object.entries(db.people).sort((a, b) => b[1].at - a[1].at);
  if (!ps.length) return `<div class="empty">You don't follow anyone yet. Open a developer or publisher on a game page and press Follow.</div>`;
  setTimeout(fillPeopleNext, 0);
  return `<div class="pgrid">${ps.map(([code, p]) => { const pr = p.type !== "creators" ? studioProgress(p.name, p.type, p.n) : null; return `<button class="pcard" data-studio="${esc(code)}"><span class="pimg wide">${p.img ? `<img src="${esc(IMG(p.img, 420))}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</span><span class="pinfo"><b>${esc(p.name)}</b><small>${esc(STYPE[p.type]?.[0] || "")}${p.n ? ` · ${fmtNum(p.n)} games` : ""}</small>${pr ? `<small>You've played ${pr.n}${pr.fin ? `, finished ${pr.fin}` : ""}</small>` : ""}<small class="pnext" data-pn="${esc(code)}"></small></span></button>`; }).join("")}</div>`;
}
function fillPeopleNext() {
  for (const [code, p] of Object.entries(db.people)) {
    const [type, id] = code.split(":"); if (!STYPE[type]) continue;
    enqueue(() => rawg("/games", { [STYPE[type][1]]: id, dates: `${todayStr()},${THIS_YEAR + 6}-12-31`, ordering: "released", page_size: 1 })).then(d => {
      const g = d.results?.[0], el = $(`[data-pn="${CSS.escape(code)}"]`);
      if (el && g) el.textContent = `Next: ${g.name} (${g.released ? longDate(g.released) : "TBA"})`;
    }).catch(() => {});
  }
}
document.addEventListener("click", e => {
  const p = e.target.closest("[data-studio]"); if (p) showPerson(p.dataset.studio);
  const g = e.target.closest("[data-genre-go]");
  if (g) { e.preventDefault(); $("#fGenre").value = g.dataset.genreGo; $("#q").value = ""; fDecade.value = ""; fDecade.onchange(); go("browse"); }
  if (e.target.closest("[data-close]") || e.target.classList.contains("modal")) closeModals();
  if (e.target.closest("#personBox .card")) closeModals();
});
function closeModals() { $$(".modal").forEach(m => { m.hidden = true; }); }

/* ---------- screenshots lightbox ---------- */
let lbList = [], lbI = 0;
function openLightbox(list, i) { lbList = list; lbI = i; $("#lightbox").hidden = false; lbShow(); }
function lbShow() { $("#lbImg").src = IMG(lbList[lbI], 1280); $("#lbCount").textContent = `${lbI + 1} / ${lbList.length}`; }
const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); };
$("#lbPrev").onclick = e => { e.stopPropagation(); lbStep(-1); };
$("#lbNext").onclick = e => { e.stopPropagation(); lbStep(1); };
document.addEventListener("keydown", e => {
  if (!$("#lightbox").hidden) { if (e.key === "ArrowRight") lbStep(1); if (e.key === "ArrowLeft") lbStep(-1); }
  if (e.key === "Escape") closeModals();
});

/* ---------- ads ---------- */
const ADS = Object.assign({ CLIENT: "", SLOTS: {} }, cfg.ADS || {});
let adsScript = false;
function houseAd() {
  return `<div class="house"><svg class="mark" aria-hidden="true"><use href="#handheld"/></svg><div><b>Enjoy LevelHoney without ads</b><span>Pro: ${esc(PRO.PRICE_MONTHLY)}/month, or ${esc(PRO.PRICE_YEARLY)}/year with 2 months free</span></div><button class="btn" data-open-pro>Go Pro</button></div>`;
}
function fillAd(el) {
  if (isPro()) { el.innerHTML = ""; el.hidden = true; return; }
  el.hidden = false; el.dataset.filled = "1";
  const slot = (ADS.SLOTS || {})[el.dataset.ad];
  if (ADS.CLIENT && slot) {
    if (!adsScript) { adsScript = true; const sc = document.createElement("script"); sc.async = true; sc.crossOrigin = "anonymous"; sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ADS.CLIENT); document.head.appendChild(sc); }
    el.innerHTML = `<span class="adlabel">Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADS.CLIENT)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
  } else el.innerHTML = houseAd();
}
function fillAds(all) { $$(all ? "[data-ad]" : "[data-ad]:not([data-filled])").forEach(fillAd); }

/* ---------- LevelHoney Pro (Polar license keys) ---------- */
const PRO = Object.assign({ PRICE_MONTHLY: "$1.99", PRICE_YEARLY: "$19.90", PRICE_LIFETIME: "$39.99", MONTHLY_URL: "", YEARLY_URL: "", LIFETIME_URL: "", STORE_ID: "", PRODUCT_IDS: [], POLAR_ORG: "", POLAR_BENEFIT: "" }, cfg.PRO || {});
let lic = store.get(LKEY, null);
function isPro() { return !!(lic && lic.ok); }
// owner mode: switched on and off by the owner's sign-in (js/account.js)
// Polar license keys (polar.sh): checked from the browser with the public customer-portal API.
// The key must belong to this site's benefit, so a key from a sister site doesn't unlock this one.
async function polarCall(ep, body) {
  let r;
  try { r = await fetch("https://api.polar.sh/v1/customer-portal/license-keys/" + ep, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "Polar-Version": "2026-10" }, body: JSON.stringify(Object.assign({ organization_id: PRO.POLAR_ORG }, body)) }); }
  catch { const e = new Error("Couldn't reach the license server. Check your connection and try again."); e.net = true; throw e; }
  if (r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(typeof j.detail === "string" ? j.detail : "HTTP " + r.status); e.status = r.status; throw e; }
  return j;
}
const keyLive = k => k && (k.status || "granted") === "granted" && !(k.expires_at && new Date(k.expires_at) < new Date());
async function activatePro(key) {
  key = String(key || "").trim();
  if (!key) throw new Error("Paste your license key first.");
  let v;
  try { v = await polarCall("validate", { key, benefit_id: PRO.POLAR_BENEFIT || undefined }); }
  catch (e) { if (e.net) throw e; throw new Error(e.status === 404 ? "That key wasn't found for LevelHoney Pro. Check that you copied the whole key, and that it's the LevelHoney one." : "That key wasn't accepted (" + e.message + ")."); }
  if (!keyLive(v)) throw new Error("That key is no longer active. If it was a subscription, it may have ended.");
  let a = null;
  if (v.limit_activations) {
    try { a = await polarCall("activate", { key, label: "LevelHoney web " + todayStr() }); }
    catch (e) { if (e.net) throw e; throw new Error(e.status === 403 ? "This key is already used on its maximum number of devices. Free one in your Polar customer portal (link in your receipt email), then try again." : "Couldn't activate that key (" + e.message + ")."); }
  }
  lic = { key, instance: a?.id || "", ok: true, status: v.status, plan: "LevelHoney Pro", email: v.customer?.email || "", expires: v.expires_at || "", checked: Date.now(), prov: "polar" };
  store.set(LKEY, lic); applyPro();
}
async function revalidatePro(force) {
  if (lic && lic.owner) return; // owner: Pro without a key
  if (!lic || (!force && Date.now() - lic.checked < 3 * 864e5)) return;
  try {
    const v = await polarCall("validate", { key: lic.key, activation_id: lic.instance || undefined, benefit_id: PRO.POLAR_BENEFIT || undefined });
    const live = keyLive(v);
    if (!live && lic.ok) toast("Your Pro has ended");
    lic.ok = live; lic.status = v.status; lic.expires = v.expires_at || "";
  } catch (e) {
    if (e.net) return; // offline: keep current state, try again next visit
    if (e.status === 404) { if (lic.ok) toast("Your Pro has ended"); lic.ok = false; }
  }
  lic.checked = Date.now(); store.set(LKEY, lic); applyPro();
}
async function removePro() {
  if (lic?.instance && lic.key) { try { await polarCall("deactivate", { key: lic.key, activation_id: lic.instance }); } catch {} }
  lic = null; store.set(LKEY, null); applyPro(); renderProModal(); toast("Pro removed from this browser");
}
addEventListener("honey:owner", e => {
  if (e.detail && !(lic && lic.ok && !lic.owner)) { lic = { owner: true, ok: true, plan: "Owner", checked: Date.now() }; store.set(LKEY, lic); applyPro(); }
  else if (!e.detail && lic && lic.owner) { lic = null; store.set(LKEY, null); applyPro(); }
});
function applyPro() {
  const p = isPro();
  document.body.classList.toggle("is-pro", p);
  const nb = $("#navPro"); nb.innerHTML = p ? `${ICON.check}PRO` : "Go Pro"; nb.classList.toggle("on", p);
  fillAds(true); applyPrefs();
  if ($("#moreFilters")) renderAdv();
  if (!$("#home").hidden) renderList();
  const al = $("#addList"); if (al) al.innerHTML = `${ICON.list}Add to list${p ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
}
const FEATURES = [
  ["Owned collection", "Mark what you own and where: Steam, PlayStation, a physical copy and more."],
  ["No ads, anywhere", "A clean LevelHoney on every page."],
  ["Your own lists, shareable", "Make lists like “Best couch co-op” and send them to friends with a link."],
  ["Diary and your own ratings", "Rate games 1 to 10, log when you finished them, replays and private notes."],
  ["Hours played and completion %", "Log your hours, how much you've completed and which platform you played on."],
  ["Stats and LevelHoney Wrapped", "Your year in games: hours, finished games, favourites, as an image to share."],
  ["My platforms", "Mark the consoles and PCs you own. Highlight and filter games you can play."],
  ["Advanced filters", "Store, game mode, length, combine or hide genres, hide what you've finished."],
  ["Smart spin", "A random pick from your To-play list, your platforms or short games."],
  ["Follow developers", "Follow studios and publishers, see what you've played and what's coming next."],
  ["Franchise tracker", "How far you are in every series, and what to play next."],
  ["Import and export", "Bring your games from any CSV (HowLongToBeat, Backloggd, Grouvee and more). Export to Excel."],
  ["Theme music", "Each game's main theme plays softly when you open it. One tap to mute."],
  ["Themes", "Colour themes, pure black mode and a compact grid."],
  ["Support an indie developer", "Every subscription keeps LevelHoney growing."]
];
function renderProModal(reason) {
  const box = $("#proBox"), p = isPro();
  const plan = (name, price, per, url, note, best) => `<div class="plan${best ? " best" : ""}${per === "once" ? " life" : ""}">${best ? `<span class="ribbon">2 months free</span>` : ""}${per === "once" ? `<span class="ribbon dark">Best value</span>` : ""}<h3>${name}</h3><div class="price">${esc(price)}<small>/${per}</small></div><p class="mut">${note}</p>${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Choose ${name.toLowerCase()}</a>` : `<button class="btn" disabled>Available soon</button>`}</div>`;
  const perMonth = (parseFloat(String(PRO.PRICE_YEARLY).replace(/[^\d.]/g, "")) / 12).toFixed(2);
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
    <div class="prohead"><svg class="mark big" aria-hidden="true"><use href="#handheld"/></svg><div><h2 id="proTitle">LevelHoney <b>Pro</b></h2>${reason ? `<p class="mut">${esc(reason)}</p>` : `<p class="mut">Level up. No ads.</p>`}</div></div>
    ${p ? `<div class="prook">${ICON.check}<div><b>You're Pro. Thank you!</b><span>${lic.owner ? "Owner mode on this browser" : `${esc(lic.plan || "LevelHoney Pro")}${lic.email ? " · " + esc(lic.email) : ""} · key ending ${esc(String(lic.key).slice(-4))}`}</span></div></div>` : ""}
    <ul class="feats">${FEATURES.map(([t, d]) => `<li>${ICON.check}<div><b>${t}</b><span>${d}</span></div></li>`).join("")}<li class="soon"><span class="soontag">Coming later</span><div><b>Sync across devices and release alerts</b><span>Get told when a game you want comes out, or when a developer you follow announces a new one.</span></div></li></ul>
    ${p ? `<div class="proacts"><button class="btn ghost" id="proCheck">Check subscription</button><button class="btn ghost danger" id="proRemove">Remove Pro from this browser</button></div>` : `
    <div class="plans">${plan("Monthly", PRO.PRICE_MONTHLY, "month", PRO.MONTHLY_URL, "Cancel any time.", false)}${plan("Yearly", PRO.PRICE_YEARLY, "year", PRO.YEARLY_URL, `About $${perMonth} a month.`, true)}${PRO.PRICE_LIFETIME ? plan("Lifetime", PRO.PRICE_LIFETIME, "once", PRO.LIFETIME_URL, "Pay once, Pro forever.", false) : ""}</div>
    <form class="keyform" id="keyForm"><label for="proKey">Already bought Pro? Paste the license key from your receipt email:</label><div class="lmform"><input id="proKey" required placeholder="LEVEL-XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX" autocomplete="off" spellcheck="false"><button class="btn" id="keyBtn">Activate</button></div><p class="err" id="keyErr" hidden></p></form>
    <p class="small">Payments are handled securely by Polar, who also take care of VAT. Prices in USD (EUR in Europe). LevelHoney Pro is separate from Flickhoney Pro and BingeHoney Pro.</p>`}`;
  const kf = $("#keyForm");
  if (kf) kf.onsubmit = async e => {
    e.preventDefault(); const btn = $("#keyBtn"), err = $("#keyErr");
    btn.disabled = true; btn.textContent = "Checking…"; err.hidden = true;
    try { await activatePro($("#proKey").value.trim()); renderProModal(); toast("Welcome to LevelHoney Pro!"); }
    catch (x) { err.textContent = x.message; err.hidden = false; btn.disabled = false; btn.textContent = "Activate"; }
  };
  const pc = $("#proCheck"); if (pc) pc.onclick = async () => { pc.textContent = "Checking…"; await revalidatePro(true); renderProModal(); toast(isPro() ? "Subscription is active" : "Subscription not active"); };
  const pr = $("#proRemove"); if (pr) pr.onclick = () => { if (pr.dataset.sure) removePro(); else { pr.dataset.sure = 1; pr.textContent = "Click again to remove"; } };
}
function openPro(reason) { window.honeyTrack?.("pro_open"); renderProModal(typeof reason === "string" ? reason : ""); $("#proModal").hidden = false; }
document.addEventListener("click", e => { if (e.target.closest("[data-open-pro]")) { e.preventDefault(); openPro(); } });

/* ==========================================================
   Pro features: prefs/themes, platforms, filters, diary, follow,
   franchises, wrapped, shareable lists, import/export
   ========================================================== */
const saveDb = () => store.set(DBKEY, db);
if (!db.prefs) db.prefs = { platforms: [], theme: "honey", oled: false, compact: false };
if (!db.prefs.platforms) db.prefs.platforms = [];
if (!db.people) db.people = {};
if (!db.fr) db.fr = {};

/* small request queue so we don't flood RAWG */
const queue = []; let qActive = 0;
function enqueue(fn) { return new Promise((res, rej) => { queue.push([fn, res, rej]); pump(); }); }
function pump() { while (qActive < 4 && queue.length) { const [fn, res, rej] = queue.shift(); qActive++; fn().then(res, rej).finally(() => { qActive--; pump(); }); } }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

/* ---------- themes ---------- */
const THEMES = { honey: ["#ffd60a", "#ffb703", "#3a3205"], orange: ["#ff9f1c", "#f08400", "#3b2505"], mint: ["#3ddc97", "#2bb47c", "#0f3326"], cyan: ["#33c3ff", "#1ea2dd", "#0b2c3b"], rose: ["#ff6b9a", "#e84f80", "#3b1222"], violet: ["#b388ff", "#9a66ff", "#251a3b"] };
function applyPrefs() {
  const p = isPro() ? db.prefs : { theme: "honey", oled: false, compact: false };
  const t = THEMES[p.theme] || THEMES.honey, r = document.documentElement.style;
  r.setProperty("--y", t[0]); r.setProperty("--y2", t[1]); r.setProperty("--ydim", t[2]);
  document.body.classList.toggle("oled", !!p.oled);
  document.body.classList.toggle("compact", !!p.compact);
}

/* ---------- my platforms ---------- */
const myPlatforms = () => isPro() && db.prefs ? (db.prefs.platforms || []) : [];

/* ---------- advanced filters ---------- */
const adv = { inc: [], exc: [], store: "", mode: "", len: "", mine: false, hideSeen: false, hideDown: false };
const MODES = [["", "Any game mode"], ["singleplayer", "Single player"], ["multiplayer", "Multiplayer"], ["co-op", "Co-op"], ["local-co-op", "Couch co-op"], ["online-co-op", "Online co-op"], ["pvp", "PvP"], ["vr", "VR"]];
const LENGTHS = [["", "Any length"], ["0-10", "Short, under 10 hours"], ["10-30", "10 to 30 hours"], ["30-999", "Long, over 30 hours"]];
const STORE_IDS = [["", "Any store"], ["1", "Steam"], ["3", "PlayStation Store"], ["2", "Xbox Store"], ["6", "Nintendo eShop"], ["5", "GOG"], ["11", "Epic Games Store"], ["4", "App Store"], ["8", "Google Play"], ["9", "itch.io"]];
const advCount = () => adv.inc.length + adv.exc.length + ["store", "mode", "len", "mine", "hideSeen", "hideDown"].filter(k => adv[k]).length;
function renderAdv() {
  const n = advCount();
  $("#moreFilters").innerHTML = `More filters${n && isPro() ? ` <b>${n}</b>` : ""}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
  const pnl = $("#advPanel"); if (pnl.hidden) return;
  const chips = (arr, key) => GENRES.map(g => `<button type="button" class="chip sm" data-adv="${key}" data-g="${esc(g.slug)}" aria-pressed="${arr.includes(g.slug)}">${esc(g.name)}</button>`).join("");
  const sel = (id, list, v) => `<select id="${id}">${list.map(([k, l]) => `<option value="${k}" ${v === k ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  pnl.innerHTML = `<div class="advgrid">
    <div><h3>Must have all of these genres</h3><div class="chips">${chips(adv.inc, "inc")}</div></div>
    <div><h3>Hide these genres</h3><div class="chips">${chips(adv.exc, "exc")}</div></div></div>
    <div class="advrow">
      <label>Store${sel("aStore", STORE_IDS, adv.store)}</label>
      <label>Game mode${sel("aMode", MODES, adv.mode)}</label>
      <label>Length${sel("aLen", LENGTHS, adv.len)}</label>
      <label class="tog"><input type="checkbox" id="aMine" ${adv.mine ? "checked" : ""}> Only on my platforms${myPlatforms().length ? "" : " (choose them in ⚙ Settings)"}</label>
      <label class="tog"><input type="checkbox" id="aSeen" ${adv.hideSeen ? "checked" : ""}> Hide games I've finished or abandoned</label>
      <label class="tog"><input type="checkbox" id="aDown" ${adv.hideDown ? "checked" : ""}> Hide games I disliked</label>
      <button type="button" class="btn ghost" id="aReset">Reset</button>
    </div>
    <p class="small">Length uses each game's average playtime and filters the games on screen.</p>`;
}
$("#moreFilters").onclick = () => {
  if (!isPro()) return openPro("Advanced filters are part of LevelHoney Pro.");
  const p = $("#advPanel"); p.hidden = !p.hidden; $("#moreFilters").setAttribute("aria-pressed", !p.hidden); renderAdv();
};
$("#advPanel").onclick = e => {
  const b = e.target.closest("[data-adv]");
  if (b) {
    const g = b.dataset.g, key = b.dataset.adv, other = key === "inc" ? "exc" : "inc";
    adv[key] = adv[key].includes(g) ? adv[key].filter(x => x !== g) : [...adv[key], g];
    adv[other] = adv[other].filter(x => x !== g);
    renderAdv(); browse(true); return;
  }
  if (e.target.id === "aReset") { Object.assign(adv, { inc: [], exc: [], store: "", mode: "", len: "", mine: false, hideSeen: false, hideDown: false }); renderAdv(); browse(true); }
};
$("#advPanel").onchange = e => {
  const t = e.target;
  if (t.id === "aStore") adv.store = t.value; if (t.id === "aMode") adv.mode = t.value; if (t.id === "aLen") adv.len = t.value;
  if (t.id === "aMine") adv.mine = t.checked; if (t.id === "aSeen") adv.hideSeen = t.checked; if (t.id === "aDown") adv.hideDown = t.checked;
  renderAdv(); browse(true);
};
function applyAdv(p, f) {
  if (!isPro()) return;
  if (!f.g && adv.inc.length) p.genres = adv.inc[0];
  if (adv.store) p.stores = adv.store;
  if (adv.mode) p.tags = adv.mode;
  if (adv.mine && myPlatforms().length && !f.pl) p.parent_platforms = myPlatforms().join(",");
}
function advClient(list) {
  if (!isPro()) return list;
  return list.filter(m => {
    const s = st(String(m.id)), g = (m.genres || []).map(x => x.slug);
    if (adv.hideSeen && (s.w === "seen" || s.w === "drop")) return false;
    if (adv.hideDown && s.v === -1) return false;
    if (adv.inc.some(x => !g.includes(x)) || adv.exc.some(x => g.includes(x))) return false;
    if (adv.len) { const [a, b] = adv.len.split("-").map(Number); if (!m.playtime || m.playtime < a || m.playtime >= b) return false; }
    return true;
  });
}

/* ---------- diary, hours and completion (game page) ---------- */
function renderDiaryBox(m) {
  const box = $("#myDiary"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Your diary</b><span class="mut">Rate it 1 to 10, log hours played, completion and the day you finished it, and keep private notes.</span></div><button class="btn ghost" data-open-pro>${ICON.lock} Unlock with Pro</button></div>`; return; }
  const id = String(m.id), my = st(id).my || {}, plats = (m.platforms || []).map(x => x.platform.name);
  box.innerHTML = `<div class="diary"><div class="dhead"><h3>Your diary</h3><span class="mut">${my.rating ? `You rated it <b>${my.rating}/10</b>` : "Not rated yet"}</span></div>
    <div class="stars" role="group" aria-label="Your rating">${Array.from({ length: 10 }, (_, i) => `<button class="st${my.rating > i ? " on" : ""}" data-rate="${i + 1}" aria-label="${i + 1} out of 10" title="${i + 1}/10">${ICON.star}</button>`).join("")}${my.rating ? `<button class="linkbtn clr" data-rate="0">Clear</button>` : ""}</div>
    <div class="drow">
      <label>Hours played <input type="number" id="dHours" min="0" max="99999" step="0.5" inputmode="decimal" value="${esc(my.hours ?? "")}" placeholder="${m.playtime ? "avg " + m.playtime : "0"}"></label>
      <label class="pctl">Completed <span class="pctv"><input type="range" id="dPct" min="0" max="100" step="5" value="${esc(my.pct ?? 0)}"><b id="dPctV">${my.pct ?? 0}%</b></span></label>
      ${plats.length ? `<label>Played on <select id="dPlat"><option value="">–</option>${plats.map(p => `<option ${my.plat === p ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></label>` : ""}
    </div>
    <div class="drow"><label>Finished on <input type="date" id="dDate" value="${esc(my.date || "")}" max="${todayStr()}"></label><button class="btn ghost sm" id="dToday">Today</button>
      <div class="rew"><span>Replayed</span><button class="btn ghost sm" data-rew="-1" aria-label="One less">−</button><b>${my.replay || 0}</b><button class="btn ghost sm" data-rew="1" aria-label="One more">+</button></div></div>
    <textarea id="dNotes" rows="3" maxlength="2000" placeholder="Private notes: favourite moment, who you played it with, tips…">${esc(my.notes || "")}</textarea></div>`;
  const save = (patch, mark) => { const extra = { my: Object.assign({}, st(id).my || {}, patch) }; const w = st(id).w; if (mark === "seen" ? w !== "seen" : mark === "on" && (!w || w === "to")) extra.w = mark; setState(id, extra); };
  box.onclick = e => {
    const r = e.target.closest("[data-rate]");
    if (r) { const v = +r.dataset.rate; save({ rating: v || undefined }); renderDiaryBox(m); toast(v ? `Rated ${v}/10` : "Rating cleared"); }
    const w = e.target.closest("[data-rew]");
    if (w) { save({ replay: Math.max(0, ((st(id).my || {}).replay || 0) + +w.dataset.rew) }); renderDiaryBox(m); }
  };
  $("#dToday").onclick = () => { save({ date: todayStr(), pct: Math.max(+(st(id).my?.pct || 0), 100) }, "seen"); renderDiaryBox(m); toast("Logged as finished today"); };
  $("#dDate").onchange = e => save({ date: e.target.value || undefined }, e.target.value ? "seen" : "");
  let ht; $("#dHours").oninput = e => { clearTimeout(ht); ht = setTimeout(() => { const v = parseFloat(e.target.value); save({ hours: v > 0 ? Math.round(v * 10) / 10 : undefined }, v > 0 ? "on" : ""); }, 500); };
  $("#dPct").oninput = e => { $("#dPctV").textContent = e.target.value + "%"; };
  $("#dPct").onchange = e => { const v = +e.target.value; save({ pct: v || undefined }, v ? "on" : ""); if (v === 100 && st(id).w !== "seen") toast("100%! Mark it as finished with the trophy button"); };
  const dp = $("#dPlat"); if (dp) dp.onchange = e => save({ plat: e.target.value || undefined });
  let nt; $("#dNotes").oninput = e => { clearTimeout(nt); nt = setTimeout(() => save({ notes: e.target.value }), 500); };
}
function diaryHTML() {
  const rows = Object.values(db.games).filter(m => m.my && (m.my.date || m.my.rating || m.my.notes || m.my.hours)).map(m => ({ m, date: m.my.date || "" }));
  if (!rows.length) return `<div class="empty">Your diary is empty. Rate a game, log your hours or the day you finished it on its page.</div>`;
  rows.sort((a, b) => b.date.localeCompare(a.date) || b.m.at - a.m.at);
  let lastM = "";
  return `<div class="diarylist">${rows.slice(0, 400).map(({ m, date }) => {
    const mon = date ? new Date(date + "T12:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "No date";
    const head = mon !== lastM ? `<h3 class="dmon">${mon}</h3>` : ""; lastM = mon;
    const bits = [m.w === "seen" ? "Finished" : FLAG[m.w] || "", m.my.hours ? `${m.my.hours}h played` : "", m.my.pct ? `${m.my.pct}% done` : "", m.my.plat || ""].filter(Boolean).join(" · ");
    return head + `<a class="dentry" href="#game/${m.id}"><span class="dday">${date ? +date.slice(8) : "–"}</span>${m.p ? `<img src="${esc(IMG(m.p, 420))}" alt="" loading="lazy">` : `<span class="dimg"></span>`}<span class="dt"><b>${esc(m.t)}</b> <small>${esc(m.y || "")}</small><span class="dn">${esc(bits)}${m.my.notes ? " · " + esc(m.my.notes.slice(0, 160)) : ""}</span></span>${m.my.replay ? `<span class="rwb" title="Replays">↻ ${m.my.replay}</span>` : ""}${m.my.rating ? `<span class="myr">${ICON.star} ${m.my.rating}</span>` : ""}</a>`;
  }).join("")}</div>`;
}

/* ---------- LevelHoney Wrapped ---------- */
const doneYear = m => (m.my?.date || (m.w === "seen" && m.at ? new Date(m.at).toISOString() : "")).slice(0, 4);
const touchYear = m => (m.my?.date || (m.at ? new Date(m.at).toISOString() : "")).slice(0, 4);
let wrapYear = String(THIS_YEAR);
function wrapData(y) {
  const fin = Object.values(db.games).filter(m => m.w === "seen" && doneYear(m) === y);
  const playedY = Object.values(db.games).filter(m => (m.w === "on" || m.w === "drop" || m.my?.hours) && m.w !== "seen" && touchYear(m) === y);
  const games = [...fin, ...playedY];
  const hours = games.reduce((a, m) => a + hoursOf(m).h, 0);
  const top = [...games].sort((a, b) => ((b.my?.rating || 0) - (a.my?.rating || 0)) || ((b.v || 0) - (a.v || 0)) || (hoursOf(b).h - hoursOf(a).h)).slice(0, 5);
  const longest = [...games].sort((a, b) => hoursOf(b).h - hoursOf(a).h)[0];
  return { y, n: games.length, fin: fin.length, hours: Math.round(hours), genres: countBy(games, m => m.g).slice(0, 3), dev: countBy(games, m => m.dev)[0], plat: countBy(games, platOf)[0], top, longest: longest && hoursOf(longest).h ? longest : null };
}
function wrappedHTML() {
  const years = [...new Set([String(THIS_YEAR), ...Object.values(db.games).map(m => m.w === "seen" ? doneYear(m) : touchYear(m)).filter(Boolean)])].sort().reverse();
  const w = wrapData(wrapYear);
  return `<div class="wraptools"><label>Year <select id="wrapYear">${years.map(y => `<option ${y === wrapYear ? "selected" : ""}>${y}</option>`).join("")}</select></label><button class="btn" id="wrapDl">Download image</button><button class="btn ghost" id="wrapShare">${ICON.share}Share</button></div>
  <div class="wrapcard"><div class="wtop"><svg class="mark big" aria-hidden="true"><use href="#handheld"/></svg><div><div class="wy">${esc(w.y)}</div><div class="wsub">My year in games</div></div></div>
    ${w.n ? `<div class="kpis"><div class="kpi"><b>${fmtNum(w.hours)}<small>h</small></b><span>hours played</span></div><div class="kpi"><b>${w.fin}</b><span>games finished</span></div><div class="kpi"><b>${w.n}</b><span>games played</span></div></div>
    <div class="wfacts">${w.longest ? `<p>Most played: <b>${esc(w.longest.t)}</b> (${Math.round(hoursOf(w.longest).h)}h)</p>` : ""}${w.genres.length ? `<p>Top genres: <b>${w.genres.map(g => esc(g[0])).join(", ")}</b></p>` : ""}${w.dev && w.dev[1] > 1 ? `<p>Favourite developer: <b>${esc(w.dev[0])}</b> (${w.dev[1]} games)</p>` : ""}${w.plat ? `<p>Main platform: <b>${esc(w.plat[0])}</b></p>` : ""}</div>
    <h3>My top ${Math.min(5, w.top.length)}</h3><div class="wposters">${w.top.map((m, i) => `<a href="#game/${m.id}"><span class="wn">${i + 1}</span>${m.p ? `<img src="${esc(IMG(m.p, 640))}" alt="">` : `<span class="noimg">${esc(m.t)}</span>`}<small>${esc(m.t)}</small></a>`).join("")}</div>`
    : `<p class="mut">No games played in ${esc(w.y)} yet. Mark games as finished or playing, and log your hours in each game's diary.</p>`}
    <p class="small">Developer stats count games whose page you opened. Hours use your diary, or the average playtime for finished games.</p></div>`;
}
function wireWrapped() {
  const ys = $("#wrapYear"); if (!ys) return;
  ys.onchange = () => { wrapYear = ys.value; renderList(); };
  $("#wrapDl").onclick = async () => { const b = await wrapBlob(); if (b) download(b, `levelhoney-wrapped-${wrapYear}.png`); };
  $("#wrapShare").onclick = async () => {
    const b = await wrapBlob(); if (!b) return;
    const f = new File([b], `levelhoney-wrapped-${wrapYear}.png`, { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: `My ${wrapYear} in games`, text: "My year in games on LevelHoney" }); return; } } catch (e) { if (e.name === "AbortError") return; }
    download(b, f.name); toast("Image downloaded. Share it from your files.");
  };
}
function loadImg(src) { return new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; const t = setTimeout(() => res(null), 6000); i.onload = () => { clearTimeout(t); res(i); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = src; }); }
// the LevelHoney handheld (same shapes as assets/logo.svg)
function drawLogo(x, ox, oy, s) {
  const hexP = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = (-90 + 60 * i) * Math.PI / 180; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
  const rr = (a, b, c, d, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d); };
  x.save(); x.translate(ox, oy); x.scale(s, s);
  x.fillStyle = "#FDC20F"; rr(0, 0, 770, 1003, 140); x.fill();
  x.fillStyle = "#0a0a0a"; rr(70, 100, 630, 465, 72); x.fill();
  x.lineJoin = "round"; x.lineWidth = 12;
  x.fillStyle = x.strokeStyle = "#FDC20F"; [[384, 246], [290, 406], [480, 406]].forEach(([cx, cy]) => { hexP(cx, cy, 89); x.fill(); x.stroke(); });
  x.fillStyle = x.strokeStyle = "#0a0a0a"; [[493, 788], [641, 723]].forEach(([cx, cy]) => { hexP(cx, cy, 61); x.fill(); x.stroke(); });
  rr(72, 715, 260, 90, 20); x.fill(); rr(157, 630, 90, 260, 20); x.fill();
  x.restore();
}
async function wrapBlob() {
  toast("Making your image…");
  try { await document.fonts.load("80px Anton"); } catch {}
  const w = wrapData(wrapYear);
  const make = async posters => {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), Y = getComputedStyle(document.documentElement).getPropertyValue("--y").trim() || "#ffd60a";
    const hex = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    const rr = (a, b, c, d, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d); };
    x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,214,10,.06)"; x.lineWidth = 3;
    for (let r = 0; r < 18; r++) for (let c = 0; c < 17; c++) { hex(c * 69, r * 80 + (c % 2 ? 40 : 0), 46); x.stroke(); }
    drawLogo(x, 64, 62, .1);
    x.textBaseline = "middle"; x.font = "60px Anton, Impact, sans-serif"; x.fillStyle = "#fff"; x.fillText("LEVEL", 156, 114); x.fillStyle = Y; x.fillText("HONEY", 156 + x.measureText("LEVEL").width, 114);
    x.textBaseline = "alphabetic"; x.fillStyle = Y; x.font = "170px Anton, Impact, sans-serif"; x.fillText(w.y, 64, 360);
    x.fillStyle = "#fff"; x.font = "64px Anton, Impact, sans-serif"; x.fillText("MY YEAR IN GAMES", 66, 445);
    [[fmtNum(w.hours) + "h", "hours played"], [String(w.fin), w.fin === 1 ? "game finished" : "games finished"], [String(w.n), w.n === 1 ? "game played" : "games played"]].forEach(([big, lab], i) => {
      const bx = 64 + i * 324, by = 490; x.fillStyle = "#181818"; rr(bx, by, 300, 170, 22); x.fill();
      x.fillStyle = Y; x.font = "86px Anton, Impact, sans-serif"; x.fillText(big, bx + 26, by + 104);
      x.fillStyle = "#b9b4a8"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText(lab, bx + 26, by + 146);
    });
    let ty = 730; x.font = "600 34px Inter, Arial, sans-serif";
    const line = (lab, val) => { if (!val) return; x.fillStyle = "#b9b4a8"; x.fillText(lab, 66, ty); x.fillStyle = "#fff"; x.fillText(val.length > 34 ? val.slice(0, 33) + "…" : val, 66 + x.measureText(lab).width + 12, ty); ty += 56; };
    line("Most played:", w.longest ? `${w.longest.t} (${Math.round(hoursOf(w.longest).h)}h)` : ""); line("Top genres:", w.genres.map(g => g[0]).join(", ")); line("Favourite developer:", w.dev?.[1] > 1 ? w.dev[0] : ""); line("Main platform:", w.plat ? w.plat[0] : "");
    const py = 940, pw = 180, ph = 270;
    w.top.forEach((m, i) => {
      const px = 64 + i * 196; x.fillStyle = "#1d1d1d"; rr(px, py, pw, ph, 14); x.fill();
      const im = posters[i];
      if (im) { // crop the wide game art to a tall tile
        const s = Math.max(pw / im.width, ph / im.height), sw = pw / s, sh = ph / s;
        x.save(); rr(px, py, pw, ph, 14); x.clip(); x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, px, py, pw, ph); x.restore();
      } else { x.fillStyle = Y; x.font = "26px Anton, Impact, sans-serif"; x.fillText((m.t || "").slice(0, 12), px + 12, py + 140); }
      x.fillStyle = Y; x.beginPath(); x.arc(px + 26, py + 26, 22, 0, 7); x.fill(); x.fillStyle = "#000"; x.font = "28px Anton, Impact, sans-serif"; x.textAlign = "center"; x.fillText(i + 1, px + 26, py + 37); x.textAlign = "left";
    });
    x.fillStyle = "#8f8a7e"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText(location.host || "levelhoney.com", 64, 1290);
    return new Promise(res => { try { cv.toBlob(b => res(b), "image/png"); } catch { res(null); } });
  };
  const posters = await Promise.all(w.top.map(m => m.p ? loadImg(IMG(m.p, 640)) : null));
  return (await make(posters)) || (await make([])); // falls back to no pictures if images can't be used
}

/* ---------- shareable lists ---------- */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
async function shareListLink(name, ids) {
  if (!isPro()) return openPro("Sharing lists is part of LevelHoney Pro.");
  if (!ids.length) return toast("This list is empty");
  const url = location.origin + location.pathname + "#list/" + b64e(JSON.stringify({ n: name, i: ids.slice(0, 120).map(Number) }));
  try { if (navigator.share) { await navigator.share({ title: `${name} · LevelHoney`, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("List link copied"); } catch { prompt("Copy this link:", url); }
}
async function showSharedList(code) {
  const pg = $("#moviePage"); let data;
  try { data = JSON.parse(b64d(code)); } catch { pg.innerHTML = `<div class="sec"><div class="empty">This list link is broken.</div><p><a class="btn" href="#">Back to LevelHoney</a></p></div>`; return; }
  const ids = (data.i || []).filter(n => Number.isInteger(n)).slice(0, 120), name = String(data.n || "Shared list").slice(0, 60);
  document.title = `${name} · LevelHoney`; window.scrollTo(0, 0);
  pg.innerHTML = `<section class="sec sharedhead"><a class="back" href="#">‹ Back to LevelHoney</a><p class="mut">A game list shared on LevelHoney</p><h1 class="lh">${esc(name)}</h1><p class="mut">${ids.length} games</p><div class="myvote"><button class="btn" id="saveShared">${ICON.list}Save to my lists${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button></div></section><section class="sec"><div class="grid" id="sharedGrid">${skeletons(Math.min(ids.length, 12))}</div></section><div class="pad"></div>`;
  const games = (await Promise.all(ids.map(id => enqueue(() => rawg(`/games/${id}`)).catch(() => null)))).filter(Boolean);
  const g = $("#sharedGrid"); if (!g) return;
  g.innerHTML = games.map(m => card(m)).join("") || `<div class="empty">No games found.</div>`;
  $("#saveShared").onclick = () => {
    if (!isPro()) return openPro("Saving lists is part of LevelHoney Pro.");
    const k = "l" + Date.now().toString(36);
    db.lists[k] = { name, ids: games.map(m => String(m.id)), at: Date.now() };
    games.forEach(m => { const id = String(m.id); db.games[id] = Object.assign({ id }, db.games[id] || {}, MOV.get(id), { at: db.games[id]?.at || Date.now() }); });
    saveDb(); counts(); toast(`Saved “${name}” to your lists`);
  };
}

/* ---------- CSV export / import ---------- */
function exportCSV() {
  if (!isPro()) return openPro("Export to Excel is part of LevelHoney Pro.");
  const listsOf = id => Object.values(db.lists).filter(l => l.ids.includes(String(id))).map(l => l.name).join("; ");
  const rows = [["RAWG ID", "Title", "Released", "Status", "Liked", "My rating", "Hours played", "Completed %", "Platform", "Finished on", "Replays", "Notes", "Lists", "Genres", "Developers", "Publishers", "Platforms", "Metascore", "Average playtime (h)", "Link"]];
  Object.values(db.games).forEach(m => rows.push([m.id, m.t, m.y, FLAG[m.w] || "", m.v === 1 ? "Liked" : m.v === -1 ? "Disliked" : "", m.my?.rating || "", m.my?.hours || "", m.my?.pct ?? "", m.my?.plat || "", m.my?.date || "", m.my?.replay || "", m.my?.notes || "", listsOf(m.id), (m.g || []).join("; "), (m.dev || []).join("; "), (m.pub || []).join("; "), (m.pp || []).map(p => PP[p]?.[1]).filter(Boolean).join("; "), m.mc || "", m.pt || "", `https://rawg.io/games/${m.s || m.id}`]));
  const csv = "﻿" + rows.map(r => r.map(v => { v = String(v ?? ""); return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(",")).join("\r\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `levelhoney-${todayStr()}.csv`);
}
function parseCSV(t) {
  const rows = []; let row = [], f = "", q = false;
  const sep = (t.split("\n")[0].match(/;/g) || []).length > (t.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
// status words used by HowLongToBeat, Backloggd, Grouvee, Steam lists and our own export
function statusOf(s) {
  s = String(s || "").toLowerCase();
  if (/abandon|dropped|retired|shelved/.test(s)) return "drop";
  if (/finish|beat|complete|done|played|mastered/.test(s)) return "seen";
  if (/playing|current|in progress|continu|endless/.test(s)) return "on";
  if (/backlog|wish|want|to play|plan|owned/.test(s)) return "to";
  return "";
}
async function importCSV(file) {
  let rows;
  try { rows = parseCSV((await file.text()).replace(/^﻿/, "")); } catch { return toast("Couldn't read that file"); }
  const head = (rows.shift() || []).map(h => h.trim()), low = head.map(h => h.toLowerCase());
  const col = (...names) => { for (const n of names) { const i = low.indexOf(n.toLowerCase()); if (i >= 0) return i; } return -1; };
  const iT = col("Title", "Name", "Game", "Game Title", "game_name"), iY = col("Released", "Year", "Release Date", "release_date"), iId = col("RAWG ID");
  const iS = col("Status", "Shelves", "Progress", "Shelf", "List", "Playing Status"), iR = col("My rating", "Rating", "Your Rating", "Review Score", "Score"), iH = col("Hours played", "Hours", "Playtime", "Time Played", "Progress Hours"), iD = col("Finished on", "Completion Date", "Date Finished", "Finished", "Date"), iP = col("Platform", "Played on");
  const box = $("#listBox"); $("#listModal").hidden = false;
  if (iT < 0 && iId < 0) { box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import</h2><p class="mut">This file doesn't look like a list of games. Use any CSV with a “Title” or “Name” column (and optionally Status, Rating, Hours, Platform). Exports from HowLongToBeat, Backloggd, Grouvee and LevelHoney work.</p>`; return; }
  rows = rows.slice(0, 3000);
  const withStatus = iS >= 0 ? rows.filter(r => statusOf(r[iS])).length : 0;
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import your games</h2><p>Found <b>${rows.length}</b> games in <b>${esc(file.name)}</b>.${withStatus ? ` ${withStatus} have a status we understand and keep it.` : ""} Add ${withStatus ? "the others" : "them"} as:</p><div class="proacts"><button class="btn" data-imp="seen">${ICON.seen}Finished</button><button class="btn ghost" data-imp="on">${ICON.on}Playing</button><button class="btn ghost" data-imp="to">${ICON.to}To play</button></div><p class="small">Ratings, hours, platform and dates are copied into your diary. Ratings out of 5 or 100 are converted to 10.</p>`;
  box.onclick = async e => {
    const b = e.target.closest("[data-imp]"); if (!b) return; box.onclick = null;
    const as = b.dataset.imp; let done = 0, ok = 0; const miss = [];
    box.innerHTML = `<h2 class="mh">Importing…</h2><div class="track big"><i id="impBar" style="width:0"></i></div><p class="mut" id="impTxt">Matching 0 of ${rows.length}</p>`;
    const val = (r, i) => (i >= 0 ? (r[i] || "").trim() : "");
    await Promise.all(rows.map(r => enqueue(async () => {
      let m = null; const title = val(r, iT), yr = (val(r, iY).match(/\d{4}/) || [""])[0];
      try {
        if (/^\d+$/.test(val(r, iId))) m = await rawg(`/games/${val(r, iId)}`);
        if (!m && title) {
          const d = await rawg("/games", { search: title, search_precise: true, page_size: 5 });
          const n = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");
          m = d.results.find(x => n(x.name) === n(title) && (!yr || year(x.released) === yr)) || d.results.find(x => n(x.name) === n(title)) || d.results[0] || null;
        }
      } catch {}
      if (m) {
        remember(m); const id = String(m.id), cur = db.games[id] || {};
        let rating = parseFloat(val(r, iR).replace(",", ".")) || 0;
        if (rating > 10) rating = rating / 10; else if (rating > 0 && rating <= 5 && /5|star/i.test(head[iR] || "") ) rating = rating * 2;
        rating = Math.max(0, Math.min(10, Math.round(rating)));
        const hrs = parseFloat((val(r, iH).match(/[\d.]+/) || [""])[0]) || 0, date = val(r, iD).slice(0, 10), plat = val(r, iP);
        const w = statusOf(val(r, iS)) || as;
        const patch = { w: w === "to" && cur.w && cur.w !== "to" ? cur.w : w };
        const my = Object.assign({}, cur.my || {}, rating ? { rating } : {}, hrs ? { hours: hrs } : {}, /^\d{4}-\d\d-\d\d$/.test(date) && w === "seen" ? { date } : {}, plat ? { plat } : {});
        if (Object.keys(my).length) patch.my = my;
        db.games[id] = Object.assign({ id }, cur, MOV.get(id), patch, { at: Date.now() }); ok++;
      } else miss.push(title + (yr ? ` (${yr})` : ""));
      done++;
      const bar = $("#impBar"); if (bar) { bar.style.width = done / rows.length * 100 + "%"; $("#impTxt").textContent = `Matching ${done} of ${rows.length}`; }
    })));
    saveDb(); counts(); renderList();
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import finished</h2><p>Added <b>${ok}</b> games${withStatus ? "" : ` to <b>${FLAG[as]}</b>`}.</p>${miss.length ? `<details><summary>${miss.length} couldn't be matched</summary><p class="small">${miss.slice(0, 200).map(esc).join("<br>")}</p></details>` : ""}`;
  };
}

/* ---------- Pro settings (inside ⚙ Settings) ---------- */
function renderProSettings() {
  const box = $("#proSettings"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Pro settings</b><span class="mut">Pick the platforms you own, colour themes, pure black mode and a compact grid.</span></div><button type="button" class="btn ghost" data-open-pro>${ICON.lock} Pro</button></div>`; return; }
  box.innerHTML = `<h3 class="psh">My platforms</h3><div class="svcgrid platgrid">${PP_ORDER.map(i => `<button type="button" class="svcb${db.prefs.platforms.includes(i) ? " on" : ""}" data-plat="${i}"><b class="pab">${PP[i][0]}</b><span>${esc(PP[i][1])}</span></button>`).join("")}</div>
    <h3 class="psh">Theme colour</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="sw${db.prefs.theme === k ? " on" : ""}" data-theme="${k}" style="--c:${t[0]}" aria-label="${k} theme" title="${k}"></button>`).join("")}</div>
    <label class="tog"><input type="checkbox" id="pOled" ${db.prefs.oled ? "checked" : ""}> Pure black background (saves battery on OLED phones)</label>
    <label class="tog"><input type="checkbox" id="pCompact" ${db.prefs.compact ? "checked" : ""}> Compact grid (more games, no titles)</label>
    <label class="tog"><input type="checkbox" id="pMusic" ${db.prefs.mute ? "" : "checked"}> Play theme music on game pages</label>`;
  box.onclick = e => {
    const t = e.target.closest("[data-theme]");
    if (t) { db.prefs.theme = t.dataset.theme; saveDb(); applyPrefs(); $$(".sw", box).forEach(s => s.classList.toggle("on", s === t)); }
    const s = e.target.closest("[data-plat]");
    if (s) { const id = +s.dataset.plat, l = db.prefs.platforms, i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); s.classList.toggle("on", i < 0); saveDb(); $$(".pps i[title]").forEach(el => el.classList.toggle("mine", myPlatforms().map(p => PP[p][1]).includes(el.title))); }
  };
  $("#pOled").onchange = e => { db.prefs.oled = e.target.checked; saveDb(); applyPrefs(); };
  $("#pCompact").onchange = e => { db.prefs.compact = e.target.checked; saveDb(); applyPrefs(); };
  $("#pMusic").onchange = e => { db.prefs.mute = !e.target.checked; saveDb(); if (db.prefs.mute) stopAudio(); };
}

/* ---------- mouse drag scrolling for every row ---------- */
(() => {
  let el = null, x0 = 0, s0 = 0, dx = 0, moved = false;
  const SEL = ".rail,.row,.cast,.shots";
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = e.target.closest(SEL); if (!t || t.scrollWidth <= t.clientWidth + 2) return;
    el = t; x0 = e.clientX; s0 = t.scrollLeft; moved = false;
  });
  document.addEventListener("pointermove", e => {
    if (!el) return;
    dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add("dragging"); }
    if (moved) { el.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  const end = () => {
    if (!el) return; const t = el; el = null;
    if (!moved) return;
    t.classList.remove("dragging");
    if (t.id === "heroRail") {
      const w = t.clientWidth, n = t.children.length, i = Math.round(s0 / w) + (dx < -60 ? 1 : dx > 60 ? -1 : 0);
      t.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * w, behavior: "smooth" });
    }
    setTimeout(() => { moved = false; }, 0);
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  window.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest(SEL)) e.preventDefault(); });
})();

/* ---------- settings ---------- */
function openSettings() {
  $("#setErr").hidden = true; $("#settingsModal").hidden = false;
  renderProSettings();
}
$("#openSettings").onclick = () => openSettings(false);
$("#settingsForm").onsubmit = e => { e.preventDefault(); $("#settingsModal").hidden = true; };

/* ---------- routing ---------- */
let homeScroll = 0, pendingScroll = null;
function go(sec) {
  if (location.hash.startsWith("#game/") || location.hash.startsWith("#list/")) { pendingScroll = sec; location.hash = ""; }
  else $("#" + sec).scrollIntoView({ behavior: "smooth" });
}
$$("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
function route() {
  const h = location.hash, mm = h.match(/^#games?\/([\w-]+)/), ml = h.match(/^#list\/([\w-]+)/);
  closeModals();
  if (mm || ml) {
    stopAudio();
    if (!$("#home").hidden) homeScroll = scrollY;
    $("#home").hidden = true; $("#moviePage").hidden = false;
    if (mm) showMovie(mm[1]); else showSharedList(ml[1]);
  } else {
    const wasMovie = !$("#moviePage").hidden;
    stopAudio();
    $("#moviePage").hidden = true; $("#moviePage").innerHTML = ""; $("#home").hidden = false;
    document.title = "LevelHoney"; curMovie = null; renderList();
    if (pendingScroll) { const s = pendingScroll; pendingScroll = null; requestAnimationFrame(() => $("#" + s).scrollIntoView()); }
    else if (wasMovie) requestAnimationFrame(() => scrollTo(0, homeScroll));
  }
}
addEventListener("hashchange", route);

/* ---------- start ---------- */
const GENRE_LIST = [["action", "Action"], ["adventure", "Adventure"], ["arcade", "Arcade"], ["board-games", "Board Games"], ["card", "Card"], ["casual", "Casual"], ["educational", "Educational"], ["family", "Family"], ["fighting", "Fighting"], ["indie", "Indie"], ["massively-multiplayer", "Massively Multiplayer"], ["platformer", "Platformer"], ["puzzle", "Puzzle"], ["racing", "Racing"], ["role-playing-games-rpg", "RPG"], ["shooter", "Shooter"], ["simulation", "Simulation"], ["sports", "Sports"], ["strategy", "Strategy"]];
let started = false;

/* ==========================================================
   Owned collection (Pro), On this day, Did you know
   ========================================================== */
ICON.own = '<svg class="i" viewBox="0 0 24 24"><path d="M21 7.5 12 3 3 7.5v9L12 21l9-4.5zM12 5.2l5.9 2.9L12 11 6.1 8.1zM5 9.7l6 3v6l-6-3zm8 9v-6l6-3v6z"/></svg>';
const OWN_FORMATS = [];
const OWN_STORES = ["Physical copy", "Digital", "Steam", "Epic Games Store", "GOG", "PlayStation Store", "Xbox / Microsoft Store", "Nintendo eShop", "EA app", "Ubisoft Connect", "Battle.net", "itch.io", "Other"];
const ownOf = id => st(String(id)).own || null;
const ownLabel = o => o ? [...(o.p || []), ...(o.s || [])].join(", ") : "";
function ownBtn(id, plats) {
  const o = ownOf(id);
  return `<button class="btn ghost own" data-own="${id}" data-plats="${esc((plats || []).join("|"))}" aria-pressed="${!!o}" title="${esc(o ? "Owned: " + ownLabel(o) : "Mark as owned")}">${ICON.own}${o ? "Owned" : "Owned?"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>`;
}
function syncOwn(id) {
  $$(`[data-own="${id}"]`).forEach(b => { const o = ownOf(id); b.setAttribute("aria-pressed", !!o); b.title = o ? "Owned: " + ownLabel(o) : "Mark as owned"; b.innerHTML = `${ICON.own}${o ? "Owned" : "Owned?"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`; });
  $$(`.card[data-mid="${id}"] .ownf`).forEach(f => f.remove());
  if (ownOf(id)) $$(`.card[data-mid="${id}"] .poster`).forEach(p => p.insertAdjacentHTML("beforeend", `<span class="ownf" title="${esc(ownLabel(ownOf(id)))}">${ICON.own}</span>`));
}
function openOwn(id, plats) {
  if (!isPro()) return openPro("Your owned collection is part of LevelHoney Pro.");
  let m = $("#ownModal");
  if (!m) { document.body.insertAdjacentHTML("beforeend", `<div class="modal" id="ownModal" role="dialog" aria-modal="true" aria-label="Owned" hidden><div class="mbox ownbox" id="ownBox"></div></div>`); m = $("#ownModal"); }
  const o = ownOf(id) || { p: [], s: [] }, info = MOV.get(String(id)) || st(String(id));
  const formats = [...new Set([...((plats || []).filter(Boolean).length ? plats.filter(Boolean) : ["PC", "PlayStation 5", "Xbox Series S/X", "Nintendo Switch"]), ...(o.p || [])])];
  const stores = [...new Set([...OWN_STORES, ...(o.s || [])])];
  const chips = (arr, sel, k) => arr.map(x => `<button type="button" class="chip" data-ok="${k}" data-v="${esc(x)}" aria-pressed="${sel.includes(x)}">${esc(x)}</button>`).join("");
  $("#ownBox").innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
    <h2>${ICON.own} I own ${esc(info.t || info.title || info.name || "this")}</h2>
    <p class="mut">Where do you own it? Pick everything that applies.</p>
    <h3 class="ownh">Platform</h3><div class="chips">${chips(formats, o.p || [], "p")}</div>
    <h3 class="ownh">Format and store</h3><div class="chips">${chips(stores, o.s || [], "s")}</div>
    <label class="ownh" for="ownNote">Note (edition, box set, who borrowed it…)</label>
    <input id="ownNote" maxlength="120" value="${esc(o.n || "")}" placeholder="e.g. Steelbook, signed copy">
    <div class="acts ownacts">${ownOf(id) ? `<button class="btn ghost danger" id="ownDel">Not owned any more</button>` : ""}<button class="btn" id="ownSave">Save</button></div>`;
  $("#ownBox").onclick = e => { const c = e.target.closest("[data-ok]"); if (c) c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"); };
  $("#ownSave").onclick = () => {
    const pick = k => $$(`#ownBox [data-ok="${k}"][aria-pressed="true"]`).map(c => c.dataset.v);
    const own = { p: pick("p"), s: pick("s"), n: $("#ownNote").value.trim(), at: Date.now() };
    if (!own.n) delete own.n;
    setState(id, { own }); syncOwn(String(id)); m.hidden = true; window.honeyTrack?.("own_saved", { where: ownLabel(own).slice(0, 90) });
    toast(own.p.length || own.s.length ? "Owned on " + ownLabel(own) : "Marked as owned");
  };
  const d = $("#ownDel"); if (d) d.onclick = () => { setState(id, { own: undefined }); syncOwn(String(id)); m.hidden = true; toast("Removed from your collection"); };
  m.hidden = false;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-own]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); openOwn(b.dataset.own, (b.dataset.plats || "").split("|").filter(Boolean));
}, true);
let ownFilter = "";
function ownTools() {
  if (tab !== "own") { ownFilter = ""; return; }
  const all = Object.values(db.games).filter(m => m.own), cnt = {};
  all.forEach(m => [...(m.own.p || []), ...(m.own.s || [])].forEach(x => cnt[x] = (cnt[x] || 0) + 1));
  const tags = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  if (ownFilter && !cnt[ownFilter]) ownFilter = "";
  const tools = $("#listTools");
  if (tags.length) tools.insertAdjacentHTML("beforeend", `<div class="chips ownfilter"><button class="chip" data-of="" aria-pressed="${!ownFilter}">All <b>${all.length}</b></button>${tags.map(([k, n]) => `<button class="chip" data-of="${esc(k)}" aria-pressed="${ownFilter === k}">${esc(k)} <b>${n}</b></button>`).join("")}</div>`);
  const apply = () => $$("#listGrid .card[data-mid]").forEach(c => { const o = ownOf(c.dataset.mid); c.hidden = !!ownFilter && !(o && [...(o.p || []), ...(o.s || [])].includes(ownFilter)); });
  $$(".ownfilter [data-of]").forEach(b => b.onclick = () => { ownFilter = b.dataset.of; $$(".ownfilter [data-of]").forEach(x => x.setAttribute("aria-pressed", x === b)); apply(); });
  apply();
}
{ const _rl = renderList; renderList = function () { _rl(); ownTools(); $$("#listGrid .card[data-mid]").forEach(c => { if (ownOf(c.dataset.mid) && !c.querySelector(".ownf")) c.querySelector(".poster")?.insertAdjacentHTML("beforeend", `<span class="ownf" title="${esc(ownLabel(ownOf(c.dataset.mid)))}">${ICON.own}</span>`); }); }; }

/* ---------- On this day ---------- */
const otdKey = () => { const d = new Date(); return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const otdDate = x => x.release_date || x.first_air_date || x.released || "";
const yearsAgo = x => THIS_YEAR - +otdDate(x).slice(0, 4);
const ago = n => n === 1 ? "1 year ago" : `${n} years ago`;
const MONTHLY_RENDER = items => {
  $("#mRow").innerHTML = items.slice(0, 20).map((e, i) => card(e.item).replace('<div class="poster">', `<div class="poster"><span class="rankno${i ? "" : " r1"}">${i + 1}</span>`)
    .replace('<span class="yr">', `<span class="yr">${e.best === 1 ? "Was #1" : "Best #" + e.best} · `)).join("");
};
/* ---------- Top of the month (data/charts, built daily by tools/charts.mjs) ---------- */
const monthName = m => new Date(m + "-15T12:00:00Z").toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" });
async function loadMonthly(pick) {
  const sec = $("#monthly"); if (!sec) return;
  try {
    const idx = await fetch("data/charts/index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null);
    const months = (idx?.months || []).slice(0, 6); if (!months.length) return;
    const m = pick || months[0], c = await fetch(`data/charts/${m}.json`, { cache: "no-cache" }).then(r => r.json());
    const items = c.items || []; if (!items.length) return;
    const live = m === months[0] && m === new Date().toISOString().slice(0, 7);
    $("#mMonths").innerHTML = months.map(x => `<button class="mchip" data-month="${x}" aria-pressed="${x === m}">${x === months[0] && live ? "This month" : esc(monthName(x).split(" ")[0])}</button>`).join("");
    $("#mTitle").textContent = `Top of ${monthName(m)}`;
    $("#mLead").textContent = live ? `The most popular right now, added up over ${c.days.length === 1 ? "today so far" : `the ${c.days.length} days of the month so far`}. Updated every day.` : `The most popular over the whole month (${c.days.length} days).`;
    MONTHLY_RENDER(items, live);
    sec.hidden = false;
  } catch (e) { console.warn("monthly", e); }
}
document.addEventListener("click", e => { const b = e.target.closest?.("[data-month]"); if (b) loadMonthly(b.dataset.month); });

async function loadOTD() {
  const sec = $("#otd"); if (!sec) return;
  try {
    const r = await fetch("data/otd.json", { cache: "no-cache" }); if (!r.ok) return;
    const items = ((await r.json()).days || {})[otdKey()] || [];
    if (!items.length) return;
    const top = items[0], nm0 = top.title || top.name;
    $("#otdLead").innerHTML = `<b>${esc(nm0)}</b> was released today, ${ago(yearsAgo(top))}. ${items.length > 1 ? "Also on this date:" : ""}`;
    $("#otdRow").innerHTML = items.map(x => card(x).replace('<span class="yr">', `<span class="yr"><b class="ago">${ago(yearsAgo(x))}</b> · `)).join("");
    sec.hidden = false;
    loadHomeDYK(top);
  } catch (e) { console.warn("otd", e); }
}

/* ---------- Did you know ---------- */
const plural = (n, w) => `${fmtNum(n)} ${w}${n === 1 ? "" : "s"}`;
const bigMoney = n => n >= 1e9 ? `$${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)} billion` : n >= 1e6 ? `$${Math.round(n / 1e6)} million` : `$${fmtNum(n)}`;
function dykSection(m) {
  const f = dykFacts(m).slice(0, 4);
  return f.length ? `<section class="sec dyk"><h2>Did you know?</h2><ul>${f.map(x => `<li>${x}</li>`).join("")}</ul></section>` : "";
}
async function loadHomeDYK(top) {
  const box = $("#homeDyk"); if (!box) return;
  const ck = "levelhoney.dyk." + otdKey();
  try {
    let fact = sessionStorage.getItem(ck);
    if (!fact) {
      const facts = dykFacts(await (id => rawg(`/games/${id}`))(top.id));
      if (!facts.length) return;
      fact = facts[rnd(Math.min(facts.length, 3))];
      try { sessionStorage.setItem(ck, fact); } catch {}
    }
    box.innerHTML = `<span class="dykq">Did you know?</span> <a href="#game/${top.id}">${esc(top.title || top.name)}</a>: ${fact}`;
    box.hidden = false;
  } catch (e) { console.warn("dyk", e); }
}

function dykFacts(m) {
  if (!m) return [];
  const f = [], s = m.added_by_status || {};
  if (m.playtime) f.push(`Players spend about <b>${plural(m.playtime, "hour")}</b> on it on average.`);
  const started = (s.beaten || 0) + (s.dropped || 0) + (s.playing || 0);
  if (started >= 200) f.push(`Of the RAWG players who started it, <b>${Math.round((s.beaten || 0) / started * 100)}%</b> finished it and ${Math.round((s.dropped || 0) / started * 100)}% gave up.`);
  if (m.metacritic >= 90) f.push(`With a Metascore of <b>${m.metacritic}</b>, it's one of the best-reviewed games ever.`);
  else if (m.metacritic) f.push(`Critics gave it a Metascore of <b>${m.metacritic}</b>.`);
  if (m.achievements_count >= 20) f.push(`It has <b>${fmtNum(m.achievements_count)} achievements</b> to unlock.`);
  const np = (m.platforms || []).length;
  if (np >= 4) f.push(`It came out on <b>${np} platforms</b>, including ${esc(m.platforms.slice(0, 3).map(p => p.platform.name).join(", "))}.`);
  else if (np === 1) f.push(`It's a <b>${esc(m.platforms[0].platform.name)}</b> exclusive.`);
  if (m.added >= 1000) f.push(`<b>${fmtNum(m.added)}</b> RAWG players have it in their library.`);
  const yrs = m.released && m.released <= todayStr() ? THIS_YEAR - +m.released.slice(0, 4) : 0;
  if (yrs >= 15) f.push(`It came out <b>${yrs} years ago</b>, in ${m.released.slice(0, 4)}.`);
  if ((m.developers || []).length >= 2) f.push(`<b>${m.developers.length} studios</b> worked on it, led by ${esc(m.developers[0].name)}.`);
  return f;
}

async function start() {
  applyPro(); revalidatePro(); fillAds();
  // RAWG's genre list rarely changes: show it right away, update counts when the real list arrives
  if (!GENRES.length) GENRES = GENRE_LIST.map(([slug, name]) => ({ slug, name, games_count: 0 }));
  const showGenres = () => { const v = $("#fGenre").value; $("#fGenre").innerHTML = `<option value="">All</option>` + GENRES.map(g => `<option value="${esc(g.slug)}">${esc(g.name)}</option>`).join(""); $("#fGenre").value = v; loadGenreChips(); renderAdv(); };
  showGenres();
  loadHero(); spin(); loadOTD(); loadMonthly(); loadMood(); browse(true);
  if (!started) { started = true; route(); }
  rawg("/genres", { page_size: 40 }).then(d => { GENRES = d.results.sort((a, b) => a.name.localeCompare(b.name)); showGenres(); })
    .catch(e => console.warn("RAWG", e));
}
start();
})();

// back from a Polar checkout: show where the key is
if (/[?&]pro=thanks/.test(location.search)) {
  try { history.replaceState(null, "", location.pathname + location.hash); } catch {}
  setTimeout(() => { if (isPro()) toast("Thanks for going Pro!"); else openPro("Thank you! Your license key is in the Polar receipt email (and your Polar customer portal). Paste it below to switch Pro on."); }, 900);
}
