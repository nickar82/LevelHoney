// LevelHoney Classics: only games their owners made free to share.
// play: a bundle in classics/bundles/ (shareware episodes and freeware, distributed unmodified)
// get: where the owner (or the project the owner approved) offers the free download
window.CLASSICS = [
  {
    id: "doom", title: "DOOM", year: 1993, dev: "id Software", genre: "Shooter",
    play: "doom", rawg: "doom-2",
    license: "Shareware episode",
    licenseNote: "Episode 1, Knee-Deep in the Dead, was released as shareware and id Software confirmed that the shareware version is freely distributable.",
    blurb: "The shooter that changed everything. Fight your way out of a Mars base overrun by demons.",
    keys: "Arrows move · Ctrl fire · Space open · Shift run · 1-7 weapons",
    buy: "https://store.steampowered.com/app/2280/DOOM__1993/"
  },
  {
    id: "wolf3d", title: "Wolfenstein 3D", year: 1992, dev: "id Software", genre: "Shooter",
    play: "wolf3d", rawg: "wolfenstein-3d",
    license: "Shareware episode",
    licenseNote: "Episode 1, Escape from Wolfenstein, was the free shareware episode published by Apogee to be copied and shared.",
    blurb: "The grandfather of first-person shooters. Escape from Castle Wolfenstein.",
    keys: "Arrows move · Ctrl fire · Space open · Alt strafe · 1-4 weapons",
    buy: "https://www.gog.com/en/game/wolfenstein_3d_and_spear_of_destiny"
  },
  {
    id: "keen1", title: "Commander Keen: Marooned on Mars", year: 1990, dev: "id Software", genre: "Platformer",
    play: "keen1", rawg: "commander-keen-marooned-on-mars",
    license: "Shareware episode",
    licenseNote: "Episode 1 of Invasion of the Vorticons was released by Apogee as shareware for free distribution. Try before you buy!",
    blurb: "Billy Blaze, 8-year-old genius, must find the four stolen parts of his ship on Mars.",
    keys: "Arrows move · Ctrl jump · Alt pogo · Ctrl+Alt fire",
    buy: "https://store.steampowered.com/app/9180/Commander_Keen/"
  },
  {
    id: "biomenace", title: "Bio Menace", year: 1993, dev: "Apogee Software", genre: "Platformer",
    play: "biomenace", rawg: "bio-menace",
    license: "Freeware (full game)",
    licenseNote: "Apogee / 3D Realms released the full registered game, all three episodes, as freeware on 23 December 2005.",
    blurb: "CIA agent Snake Logan blasts through mutant-filled Metro City. All three episodes, free.",
    keys: "Arrows move · Ctrl and Alt jump and fire · F1 in-game help",
    buy: "https://store.steampowered.com/app/358090/Bio_Menace/"
  },
  {
    id: "bass", title: "Beneath a Steel Sky", year: 1994, dev: "Revolution Software", genre: "Adventure",
    rawg: "beneath-a-steel-sky",
    license: "Freeware (full game)",
    licenseNote: "Revolution Software released it as freeware in 2003. Play it with ScummVM.",
    blurb: "A cyberpunk point-and-click classic, with art by Watchmen's Dave Gibbons.",
    get: "https://www.scummvm.org/games/", getLabel: "Free on ScummVM.org"
  },
  {
    id: "fotaq", title: "Flight of the Amazon Queen", year: 1995, dev: "Interactive Binary Illusions", genre: "Adventure",
    rawg: "flight-of-the-amazon-queen",
    license: "Freeware (full game)",
    licenseNote: "Its creators made the full game free to download and share. Play it with ScummVM.",
    blurb: "Pilot Joe King crash-lands in the Amazon jungle. Funny, colourful, very 90s.",
    get: "https://www.scummvm.org/games/", getLabel: "Free on ScummVM.org"
  },
  {
    id: "lure", title: "Lure of the Temptress", year: 1992, dev: "Revolution Software", genre: "Adventure",
    rawg: "lure-of-the-temptress",
    license: "Freeware (full game)",
    licenseNote: "Revolution Software's first game, released as freeware. Play it with ScummVM.",
    blurb: "A fantasy adventure where townspeople live their own lives around you.",
    get: "https://www.scummvm.org/games/", getLabel: "Free on ScummVM.org"
  },
  {
    id: "dreamweb", title: "DreamWeb", year: 1994, dev: "Creative Reality", genre: "Adventure",
    rawg: "dreamweb",
    license: "Freeware (full game)",
    licenseNote: "Released as freeware by its creators. Play it with ScummVM. Mature content.",
    blurb: "A dark, top-down cyberpunk thriller. For adults only.",
    get: "https://www.scummvm.org/games/", getLabel: "Free on ScummVM.org"
  },
  {
    id: "arena", title: "The Elder Scrolls: Arena", year: 1994, dev: "Bethesda Softworks", genre: "RPG",
    rawg: "the-elder-scrolls-arena",
    license: "Free from Bethesda",
    licenseNote: "Bethesda made Arena free in 2004 for the series' 10th anniversary.",
    blurb: "Where Tamriel began. The very first Elder Scrolls.",
    get: "https://www.gog.com/en/game/the_elder_scrolls_arena", getLabel: "Free on GOG"
  },
  {
    id: "daggerfall", title: "The Elder Scrolls II: Daggerfall", year: 1996, dev: "Bethesda Softworks", genre: "RPG",
    rawg: "the-elder-scrolls-chapter-two-daggerfall",
    license: "Free from Bethesda",
    licenseNote: "Bethesda made Daggerfall free in 2009 for the series' 15th anniversary.",
    blurb: "A world the size of Great Britain. Still one of the biggest RPGs ever.",
    get: "https://www.gog.com/en/game/the_elder_scrolls_chapter_ii_daggerfall", getLabel: "Free on GOG"
  },
  {
    id: "cnc", title: "Command & Conquer", year: 1995, dev: "Westwood Studios", genre: "Strategy",
    rawg: "command-conquer-old",
    license: "Freeware (EA, 2007)",
    licenseNote: "EA made the original Command & Conquer freeware in 2007. CnCNet offers it patched for modern Windows.",
    blurb: "GDI against Nod in the RTS that defined the genre.",
    get: "https://cncnet.org/download", getLabel: "Free on CnCNet"
  },
  {
    id: "redalert", title: "Command & Conquer: Red Alert", year: 1996, dev: "Westwood Studios", genre: "Strategy",
    rawg: "command-conquer-red-alert",
    license: "Freeware (EA, 2008)",
    licenseNote: "EA made Red Alert freeware in 2008. CnCNet offers it patched for modern Windows.",
    blurb: "Allies against Soviets in an alternate history. Tesla coils included.",
    get: "https://cncnet.org/download", getLabel: "Free on CnCNet"
  },
  {
    id: "tibsun", title: "Command & Conquer: Tiberian Sun", year: 1999, dev: "Westwood Studios", genre: "Strategy",
    rawg: "command-conquer-tiberian-sun",
    license: "Freeware (EA, 2010)",
    licenseNote: "EA made Tiberian Sun and Firestorm freeware in 2010. CnCNet offers it patched for modern Windows.",
    blurb: "The Tiberium war goes futuristic, with the Firestorm expansion.",
    get: "https://cncnet.org/download", getLabel: "Free on CnCNet"
  }
];
