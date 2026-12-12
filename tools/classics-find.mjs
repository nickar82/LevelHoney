// One-off helper: lists Internet Archive items for the classic games, to pick download sources.
const qs = [
  'title:("Wolfenstein 3D") AND mediatype:software',
  'title:("Commander Keen") AND title:(Marooned OR Vorticons) AND mediatype:software',
  'title:("Bio Menace") AND mediatype:software',
];
for (const q of qs) {
  const u = "https://archive.org/advancedsearch.php?" + new URLSearchParams({ q, "fl[]": "identifier", rows: "25", output: "json" });
  const ids = (await (await fetch(u)).json()).response.docs.map(d => d.identifier);
  console.log("\n### " + q);
  for (const id of ids) {
    try {
      const m = await (await fetch("https://archive.org/metadata/" + id)).json();
      const zips = (m.files || []).filter(f => /\.zip$/i.test(f.name)).map(f => `${f.name} (${f.size})`).slice(0, 6);
      console.log(`- ${id} | ${m.metadata?.title} | restricted=${m.metadata?.["access-restricted-item"] || "no"} | start=${m.metadata?.emulator_start || ""} | ${zips.join(", ")}`);
    } catch (e) { console.log("- " + id + " ERR " + e.message); }
  }
}
for (const u of ["https://legacy.3drealms.com/wolf3d", "https://legacy.3drealms.com/keen1", "https://legacy.3drealms.com/biomenace"]) {
  try { const t = await (await fetch(u)).text(); console.log("\n### links on " + u + "\n" + [...t.matchAll(/href="([^"]+\.(zip|exe))"/gi)].map(m => m[1]).join("\n")); } catch (e) { console.log(u, e.message); }
}
