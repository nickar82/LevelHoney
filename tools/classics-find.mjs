// One-off: find shareware / freeware game files on Internet Archive for LevelHoney Classics.
const T = process.argv.slice(2).length ? process.argv.slice(2) : (process.env.TITLES || "").split("|");
for (const t of T.filter(Boolean)) {
  console.log("\n### " + t);
  for (const coll of ["softwarelibrary_msdos_shareware", "softwarelibrary_msdos_games", ""]) {
    const q = `title:(${t})` + (coll ? ` AND collection:${coll}` : " AND mediatype:software");
    const u = "https://archive.org/advancedsearch.php?" + new URLSearchParams({ q, "fl[]": "identifier", rows: "6", output: "json" });
    let ids = [];
    try { ids = (await (await fetch(u)).json()).response.docs.map(d => d.identifier); } catch (e) { console.log("search err", e.message); }
    for (const id of ids) {
      try {
        const m = await (await fetch("https://archive.org/metadata/" + id)).json();
        if (m.metadata?.["access-restricted-item"] === "true") continue;
        const zips = (m.files || []).filter(f => /\.zip$/i.test(f.name)).map(f => `${f.name} [${f.size}]`).slice(0, 5);
        if (!zips.length) continue;
        console.log(`- [${coll || "any"}] ${id} | ${m.metadata?.title} | start=${m.metadata?.emulator_start || ""} | lic=${m.metadata?.licenseurl || m.metadata?.license || ""} | ${zips.join(" ; ")}`);
      } catch (e) {}
    }
  }
}
