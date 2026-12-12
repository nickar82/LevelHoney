// Builds the browser-playable bundles (.jsdos = zip + DOSBox config) for LevelHoney Classics.
// Only games whose owners allow free distribution: shareware episodes and freeware releases.
// Files are downloaded unmodified; only a DOSBox config is added so they start in the browser.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const IA = "https://archive.org/download/";
const GAMES = [
  { id: "doom", src: IA + "DoomsharewareEpisode/DoomV1.9sw1995idSoftwareInc.action.zip", exe: "DOOM.EXE", cycles: "max" },
  { id: "wolf3d", src: IA + "w3d-box/w3d_box.zip", exe: "WOLF3D.EXE", cycles: "max" },
  { id: "keen1", src: IA + "keen1-sw/keen1.zip", exe: "KEEN1.EXE", cycles: "auto" },
  { id: "biomenace", src: IA + "bmfreew/bmfreew.zip", exe: "BMENACE1.EXE", cycles: "auto", menu: ["BMENACE1.EXE", "BMENACE2.EXE", "BMENACE3.EXE"] },
];

const OUT = "classics/bundles";
fs.mkdirSync(OUT, { recursive: true });
const sh = c => execSync(c, { stdio: "pipe" }).toString();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const report = [];

for (const g of GAMES) {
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
