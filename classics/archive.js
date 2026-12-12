// LevelHoney Classics: Retro archive. Information only (no downloads), from RAWG, like the rest of LevelHoney.
(() => {
  const KEY = (window.LEVELHONEY_CONFIG || {}).RAWG_KEY;
  const $ = s => document.querySelector(s);
  if (!KEY || !$("#arch")) return;
  const API = (path, q) => fetch(`https://api.rawg.io/api/${path}?` + new URLSearchParams({ key: KEY, ...q })).then(r => r.ok ? r.json() : Promise.reject(r.status));
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const DECADES = { "1970s": "1970-01-01,1979-12-31", "1980s": "1980-01-01,1989-12-31", "1990s": "1990-01-01,1999-12-31", "2000-2005": "2000-01-01,2005-12-31", "all": "1970-01-01,2005-12-31" };
  // Old platforms we show, by their RAWG names (ids are looked up once)
  const PLAT_NAMES = ["PC", "Commodore / Amiga", "Classic Macintosh", "Apple II", "Atari 2600", "Atari 7800", "Atari ST", "NES", "SNES", "Nintendo 64", "Game Boy", "Game Boy Color", "Game Boy Advance", "SEGA Master System", "Genesis", "SEGA Saturn", "Dreamcast", "Game Gear", "SEGA CD", "PlayStation", "PlayStation 2", "Neo Geo", "3DO", "Jaguar", "Atari Lynx"];
  const GENRES = [["", "All genres"], ["action", "Action"], ["adventure", "Adventure"], ["arcade", "Arcade"], ["platformer", "Platformer"], ["shooter", "Shooter"], ["role-playing-games-rpg", "RPG"], ["strategy", "Strategy"], ["puzzle", "Puzzle"], ["racing", "Racing"], ["sports", "Sports"], ["fighting", "Fighting"], ["simulation", "Simulation"]];
  const st = { dec: "1990s", plat: "", genre: "", order: "-added", page: 1, next: false, busy: false };

  $("#archGenre").innerHTML = GENRES.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  API("platforms", { page_size: 60 }).then(d => {
    const byName = Object.fromEntries(d.results.map(p => [p.name, p.id]));
    $("#archPlat").innerHTML = `<option value="">All platforms</option>` + PLAT_NAMES.filter(n => byName[n]).map(n => `<option value="${byName[n]}">${n === "PC" ? "PC / DOS" : n}</option>`).join("");
  }).catch(() => {});

  function query(page) {
    const q = { dates: DECADES[st.dec], ordering: st.order, page_size: 24, page };
    if (st.plat) q.platforms = st.plat;
    if (st.genre) q.genres = st.genre;
    return q;
  }
  const card = g => `<a class="ar-card" href="../#game/${esc(g.slug)}">
      <span class="ar-img"${g.background_image ? ` style="background-image:url('${esc(g.background_image.replace("/media/games/", "/media/crop/600/400/games/"))}')"` : ""}></span>
      <span class="ar-t">${esc(g.name)}</span>
      <span class="ar-m">${esc((g.released || "").slice(0, 4))}${g.rating ? ` · ★ ${g.rating.toFixed(1)}` : ""}${g.parent_platforms ? " · " + esc(g.parent_platforms.map(p => p.platform.name).slice(0, 3).join(", ")) : ""}</span>
    </a>`;

  async function load(reset) {
    if (st.busy) return; st.busy = true;
    if (reset) { st.page = 1; $("#arch").innerHTML = ""; }
    $("#archMore").hidden = true; $("#archNote").textContent = "Loading…";
    try {
      const d = await API("games", query(st.page));
      $("#arch").insertAdjacentHTML("beforeend", d.results.map(card).join(""));
      st.next = !!d.next; $("#archMore").hidden = !st.next;
      $("#archNote").textContent = d.count ? `${d.count.toLocaleString("en")} games` : "No games found. Try another filter.";
    } catch (e) { $("#archNote").textContent = "Couldn't load games. Please try again."; }
    st.busy = false;
  }

  document.querySelectorAll("[data-dec]").forEach(b => b.onclick = () => {
    document.querySelectorAll("[data-dec]").forEach(x => x.classList.toggle("on", x === b));
    st.dec = b.dataset.dec; load(true);
  });
  $("#archPlat").onchange = e => { st.plat = e.target.value; load(true); };
  $("#archGenre").onchange = e => { st.genre = e.target.value; load(true); };
  $("#archOrder").onchange = e => { st.order = e.target.value; load(true); };
  $("#archMore").onclick = () => { st.page++; load(false); };
  $("#archRandom").onclick = async () => {
    const b = $("#archRandom"); b.disabled = true; b.textContent = "🎲 Picking…";
    try {
      const first = await API("games", { ...query(1), page_size: 1 });
      const n = Math.min(first.count || 0, 2000);
      if (n) {
        const i = Math.floor(Math.random() * n);
        const d = await API("games", { ...query(Math.floor(i / 40) + 1), page_size: 40 });
        const g = d.results[i % 40] || d.results[0];
        if (g) { location.href = "../#game/" + g.slug; return; }
      }
    } catch (e) {}
    b.disabled = false; b.textContent = "🎲 Random game";
  };
  load(true);
})();
