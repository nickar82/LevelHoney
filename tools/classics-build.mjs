// Builds the browser-playable bundles (.jsdos = zip + DOSBox config) for LevelHoney Classics.
// Only games whose owners allow free distribution: shareware episodes and freeware releases.
// Files are downloaded unmodified; only a DOSBox config is added so they start in the browser.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const IA = "https://archive.org/download/";
const ia = (item, file) => IA + item + "/" + file.split("/").map(encodeURIComponent).join("/");
const GAMES = [
  { id: "doom", src: ia("DoomsharewareEpisode", "DoomV1.9sw1995idSoftwareInc.action.zip"), exe: "DOOM.EXE", cycles: "max" },
  { id: "wolf3d", src: ia("w3d-box", "w3d_box.zip"), exe: "WOLF3D.EXE", cycles: "max" },
  { id: "keen1", src: ia("keen1-sw", "keen1.zip"), exe: "KEEN1.EXE", cycles: "auto" },
  { id: "biomenace", src: ia("bmfreew", "bmfreew.zip"), exe: "BMENACE1.EXE", cycles: "auto", menu: ["BMENACE1.EXE", "BMENACE2.EXE", "BMENACE3.EXE"] },
  { id: "duke2", src: ia("duke-nukem2-sw", "duke2.zip"), exe: "NUKEM2.EXE", cycles: "auto" },
  { id: "crystal", src: ia("Crystal-cave-sw1", "crystal.zip"), exe: "CC1.EXE", cycles: "auto" },
  { id: "bash", src: ia("monster-bash1-sw", "bash.zip"), exe: "BASH1.EXE", cycles: "auto" },
  { id: "stryker", src: ia("MajorStryker", "MajorStrykerV1.3sw1993apogeeSoftwareLtd.action.zip"), exe: "STRYKER.EXE", cycles: "auto" },
  { id: "raptor", src: ia("Raptor-sw1", "raptor.zip"), exe: "RAP.EXE", cycles: "max" },
  { id: "blake", src: ia("Bs-aog-sw1", "bstone.zip"), exe: "BS_AOG.EXE", cycles: "max" },
  { id: "duke3d", src: ia("3dduke13SW", "emulator.zip"), exe: "DUKE3D.EXE", cycles: "max" },
  { id: "jill", src: ia("jill1-sw", "jill.zip"), exe: "JILL1.EXE", cycles: "auto" },
  { id: "pinball", src: ia("Epic-pinball-sw1", "pinball.zip"), exe: "PINBALL.EXE", cycles: "max" },
  { id: "xargon", src: ia("xargon1-sw", "xargon.zip"), exe: "XARGON.EXE", cycles: "auto" },
  { id: "kens", src: ia("msdos_KENSLABY_shareware", "KENSLABY.zip"), exe: "KEN.EXE", cycles: "auto" },
  { id: "tyrian", src: ia("TyrianV2.1SW1996EpicMegaGamesInc.Action", "Tyrian v2.0 [SW] (1996)(Epic MegaGames, Inc.) [Action].zip"), exe: "TYRIAN.EXE", cycles: "max" },
  { id: "heretic", src: ia("hereticsw", "hereticsw.zip"), exe: "HERETIC.EXE", cycles: "max" },
  { id: "scorch", src: ia("msdos_SCORCH15_shareware", "SCORCH15.zip"), exe: "SCORCH.EXE", cycles: "auto" },
  { id: "skyroads", src: ia("SkyRoads", "skyroads.zip"), exe: "SKYROADS.EXE", cycles: "auto" },
  { id: "harry", src: ia("Halloween-harry-sw1", "harry.zip"), exe: "HH1.EXE", cycles: "max" },
  { id: "catacomb", src: ia("TheCatacombAbyss", "CatacombAbyssTheV1.12sw1992softdiskPublishingaction.zip"), exe: "START.EXE", cycles: "auto" },
  { id: "stargunner", src: ia("msdos_STARGUNNER_shareware", "STARGUNNER.zip"), exe: "STARGUN.EXE", cycles: "max" },
  { id: "jazzxmas", src: ia("msdos_jjxmas95_shareware", "msdos_jjxmas95_shareware.zip"), exe: "JAZZ.EXE", cycles: "max" },
  { id: "hocus", src: ia("hocus-pocus_202009", "Hocus Pocus.zip"), exe: "HOCUS.EXE", cycles: "max" },
];
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);

const OUT = "classics/bundles";
fs.mkdirSync(OUT, { recursive: true });
const sh = c => execSync(c, { stdio: "pipe" }).toString();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const report = [];

for (const g of GAMES.filter(g => !ONLY.length || ONLY.includes(g.id))) {
  const tmp = fs.mkdtempSync("/tmp/cl-");
  try {
    sh(`curl -fsSL --retry 3 -o ${tmp}/src.zip "${g.src}"`);
    sh(`unzip -qq -o ${tmp}/src.zip -d ${tmp}/x`);
    // Some archives hold an inner zip with the game
    for (const f of walk(`${tmp}/x`)) if (/\.zip$/i.test(f) && !walk(`${tmp}/x`).some(p => path.basename(p).toUpperCase() === g.exe)) sh(`unzip -qq -o "${f}" -d "${path.dirname(f)}"`);
    const exe = walk(`${tmp}/x`).find(p => path.basename(p).toUpperCase() === g.exe);
    if (!exe) throw new Error(`${g.exe} not found. Files: ` + walk(`${tmp}/x`).map(p => path.relative(`${tmp}/x`, p)).slice(0, 40).join(", "));
    const root = path.dirname(exe);
    fs.mkdirSync(`${root}/.jsdos`, { recursive: true });
    let start = path.basename(exe);
    if (g.menu) {
      const names = fs.readdirSync(root);
      const real = g.menu.map(m => names.find(n => n.toUpperCase() === m)).filter(Boolean);
      fs.writeFileSync(`${root}/PLAY.BAT`, ["@echo off", "cls", "echo.", ...real.map((m, i) => `echo   ${i + 1} = Episode ${i + 1}`), "echo.",
        `choice /c:${real.map((_, i) => i + 1).join("")} Choose an episode`, ...real.map((_, i) => real.length - i).map(n => `if errorlevel ${n} goto e${n}`),
        ...real.flatMap((m, i) => [`:e${i + 1}`, m, "goto end"]), ":end", ""].join("\r\n"));
      start = "PLAY.BAT";
    }
    fs.writeFileSync(`${root}/.jsdos/dosbox.conf`, [
      "[sdl]", "autolock=false", "", "[dosbox]", "machine=svga_s3", "memsize=16", "",
      "[cpu]", "core=auto", "cputype=auto", `cycles=${g.cycles}`, "",
      "[sblaster]", "sbtype=sb16", "", "[autoexec]", "echo off", "mount c .", "c:", start, ""].join("\n"));
    const dest = path.resolve(`${OUT}/${g.id}.jsdos`);
    fs.rmSync(dest, { force: true });
    sh(`cd "${root}" && zip -qr -X "${dest}" .`);
    report.push(`OK ${g.id}: ${(fs.statSync(dest).size / 1e6).toFixed(2)} MB, starts ${start}, files: ${fs.readdirSync(root).join(" ")}`);
  } catch (e) {
    report.push(`FAIL ${g.id}: ${e.message.slice(0, 600)}`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
console.log(report.join("\n"));
fs.writeFileSync(`${OUT}/build-report.txt`, report.join("\n") + "\n");
if (report.every(r => r.startsWith("FAIL"))) process.exit(1);
