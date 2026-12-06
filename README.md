# LevelHoney

Video game wiki, sister site of [Flickhoney](https://flickhoney.com) (movies) and
[BingeHoney](https://bingehoney.com) (TV series): every game with ratings (RAWG players, Metacritic
per platform, OpenCritic, Steam, HowLongToBeat), trailers, screenshots, developers and publishers, soundtrack with
previews, player reviews, series and DLC, where to buy, and lists (To play / Playing / Finished / Abandoned).
A Nickar Electronic Games '82 project. Same design and code structure as Flickhoney and BingeHoney.

Plain HTML/CSS/JS: `index.html`, `css/style.css`, `js/app.js`, `js/config.js`, `worker/license-proxy.js`.
All settings are in `js/config.js`. User data stays in the browser (`levelhoney.db.v1`, `levelhoney.pro.v1`).

## Game data: RAWG
LevelHoney uses the [RAWG API](https://rawg.io/apidocs) (TMDB has no games).
1. Sign up at rawg.io, then open rawg.io/apidocs and press **Get API key**.
2. Paste it in `RAWG_KEY` in `js/config.js` (or in the site's ⚙ Settings, saved in that browser only).

RAWG's terms ask for a link back to RAWG on every page that shows its data (it's in the footer). Free use has
limits; check their current terms and plans before the site gets big or when ads/Pro go live.

## What's different from Flickhoney / BingeHoney
- **Wide game art** instead of tall posters, with platform tags (PC, PS, XB, NS…) on every card.
- Filters: genre, decade → year, **platform**, minimum Metascore, order (popular, critics, players, newest, oldest, A–Z).
- **Where to buy**: buttons for the stores the game is sold on, plus "search other stores". Every button opens that
  store's own search for the game: Steam, PlayStation Store, Xbox, Nintendo eShop, GOG, Epic (and App Store,
  Google Play, itch.io). `STORE_REGION` in config sets the store language/region. PC games get an IsThereAnyDeal link.
- Game pages: ratings, trailer (RAWG videos, or YouTube), where to buy, screenshots, developers & publishers
  (click for their page), key people, the game's series and DLC, soundtrack, player reviews and review links,
  more like this, and details + PC system requirements at the bottom.
- Lists: **To play / Playing / Finished / Abandoned**, Liked, Disliked.

## Pro ($1.99/month, $19.90/year, $39.99 lifetime) with Lemon Squeezy
No ads, custom + shareable lists, diary with your rating, **hours played**, **completion %**, platform played on,
replays and notes, stats, LevelHoney Wrapped image, **my platforms** (highlight + filter), advanced filters
(store, game mode, length, genres, hide finished), smart spin, **follow developers & publishers**, **franchise
tracker**, CSV import/export, themes, theme music with mute.

LevelHoney Pro is its **own product**, separate from Flickhoney Pro and BingeHoney Pro.
1. In Lemon Squeezy, new product "LevelHoney Pro", type Subscription, variants Monthly $1.99 and Yearly $19.90,
   **License keys** on (activation limit e.g. 5).
2. Lifetime: product "LevelHoney Pro Lifetime", Single payment, $39.99, license keys on, no expiry.
3. In `js/config.js` put the three checkout links in `PRO.MONTHLY_URL`, `PRO.YEARLY_URL`, `PRO.LIFETIME_URL`,
   your store ID in `PRO.STORE_ID`, and **both LevelHoney product IDs** in `PRO.PRODUCT_IDS`.
   That stops Flickhoney and BingeHoney keys from working here.

If activating a key shows "Couldn't reach the license server", deploy `worker/license-proxy.js` on Cloudflare
(free; it already allows the LevelHoney, BingeHoney and Flickhoney domains) and set `PRO.LICENSE_API` to its URL.

**Owner mode** (Pro on your own browser, no key): open the site, press F12 → Console, and run
`localStorage.setItem("levelhoney.pro.v1", JSON.stringify({key:"OWNER",ok:true,owner:true,plan:"Owner",checked:Date.now()})); location.reload();`

## Import
Any CSV with a `Title` or `Name` column works (HowLongToBeat, Backloggd, Grouvee, LevelHoney's own export).
Optional columns that are understood: Status / Shelves / Progress, Rating, Hours / Playtime, Platform, Finished date.

## Hosting (GitHub Pages)
1. Repo **Settings > Pages**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Custom domain (later): add a `CNAME` file with the domain (e.g. `games.nickar82.com` or `levelhoney.com`),
   and at Porkbun add a CNAME record pointing that name to `nickar82.github.io`.

## Ads (Google AdSense)
Same as Flickhoney: put your `ca-pub-...` ID in `ADS.CLIENT`, create ad units `home`, `grid`, `movie` (game page),
`footer`, add `ads.txt`, and turn on the EU consent message. Until `ADS.CLIENT` is set, the ad spaces show a
"Go Pro" banner. Pro members see no ads.

## Credits
Game data and images: RAWG. Soundtrack previews: Apple iTunes Search API. Store names belong to their owners.

## Sign in (Google and social) with sync
Visitors can sign in to keep their LevelHoney lists, diary, ratings, settings and Pro on every browser and device.
LevelHoney uses its **own** Firebase project, so its accounts are independent of the other sites. Free Spark plan is enough.
The code is `js/account.js` (the same file on every site); the settings are `HONEY_SITE` in `js/config.js`.
Until `AUTH.FIREBASE.apiKey` is filled, the Sign in button doesn't show.

1. console.firebase.google.com → **Add project** (e.g. "LevelHoney"), Analytics off.
2. **Build → Authentication → Get started → Sign-in method**: turn on **Google** (public name "LevelHoney", your support email).
   Others (Facebook, Microsoft, Apple, GitHub, X) need an app at that company first; Firebase shows the steps for each.
3. **Authentication → Settings → Authorized domains**: add `levelhoney.com`, `www.levelhoney.com` and `nickar82.github.io`.
4. **Build → Firestore Database → Create database** (production mode, a European location), then **Rules**: paste
   `firestore.rules` from this repo and **Publish**.
5. **Project settings → Your apps → Web (</>)** → register "LevelHoney web" → copy `apiKey`, `authDomain`, `projectId`, `appId`
   into `AUTH.FIREBASE` in `js/config.js`. (These values are meant to be public; the rules keep each person's data private.)
6. Add more providers to `AUTH.PROVIDERS` after switching them on in step 2.

How sync works: one private document per person (`users/<their id>`) holds this site's saved lists and Pro. When two devices
changed things, the changes are merged item by item. Signing out keeps the copy in that browser. "Delete account" removes
the account and the synced copy.

## SEO (Google)
- Home page: title, description, share picture (`assets/og.jpg`), structured data, `robots.txt` and `sitemap.xml`.
- `tools/seo-build.mjs` builds one real page per popular title (about 1,000) under `/game/`,
  each with its own title, description, picture and structured data, which then opens the normal app on that title.
- `.github/workflows/seo.yml` runs it every Monday (or: repo → Actions → "SEO pages" → Run workflow) and updates `sitemap.xml`.
- Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.
