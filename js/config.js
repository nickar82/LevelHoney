// LevelHoney settings (video game sister site of Flickhoney and BingeHoney).
// You can paste your key here, OR leave it empty and enter it in the
// site's Settings window (it is then saved in your browser only).
//
// RAWG key (free): https://rawg.io/apidocs  (sign up, then "Get API key")
//
// NOTE: when the site is public on the internet, anyone can read a key put
// in this file. That is normal for a free RAWG key (it is limited to this
// site's use), but you can move the calls to a small server later.

window.LEVELHONEY_CONFIG = {
  RAWG_KEY: "5f5954362479493d8f1c6641c469fede",
  FLICKHONEY_URL: "https://flickhoney.com",   // "Movies" link
  BINGEHONEY_URL: "https://bingehoney.com",   // "Series" link
  STORE_REGION: "en-us", // language/region used in store search links (PlayStation, Xbox, Epic), e.g. "en-gb"

  // ---- Ads (Google AdSense) ----
  // Leave CLIENT empty until your AdSense account is approved. Until then the
  // ad spaces show a small "Go Pro" banner instead. Pro members never see ads.
  ADS: {
    CLIENT: "ca-pub-9998734808633197",            // e.g. "ca-pub-1234567890123456"
    SLOTS: {               // ad unit IDs from AdSense > Ads > By ad unit
      home: "2935668299",            // wide banner under Discover
      grid: "7310027575",            // in-feed ad between games
      movie: "7992553851",           // on each game page
      footer: "1040132693"           // above the footer
    }
  },

  // ---- LevelHoney Pro (Polar, polar.sh/dashboard/nickar82) ----
  PRO: {
    PRICE_MONTHLY: "$1.99",
    PRICE_YEARLY: "$19.90",          // 10 x 1.99 = 2 months free
    PRICE_LIFETIME: "$39.99",        // one payment, Pro forever (set "" to hide this plan)
    MONTHLY_URL: "https://buy.polar.sh/polar_cl_LXxZCvJF4xvRqpWG209AXO6JLe8Rx1FqRax0r0LBmRJ",   // Polar checkout link, monthly plan
    YEARLY_URL: "https://buy.polar.sh/polar_cl_8PCXkArYhl0btBMZrpAt37jy0CpurGlxqFb1L3XoV4E",    // Polar checkout link, yearly plan
    LIFETIME_URL: "https://buy.polar.sh/polar_cl_TToghYUxMtlPz7J4zmz15i1zj4Bp8zj3XIayZ2EDIxE",  // Polar checkout link, lifetime (one payment)
    // Where license keys are checked. Leave as is; if browsers block it,
    // deploy worker/license-proxy.js on Cloudflare and put its URL here.
    POLAR_ORG: "9bf6cf5f-1a7b-48a4-8483-a93c405ffc34",   // Polar organization ID
    POLAR_BENEFIT: "fb87c565-6636-4a60-b889-363351df7bf4"   // this site's "LevelHoney Pro key" benefit
  }
};

// ---- Sign in + sync across devices (Firebase, free plan is enough) ----
// LevelHoney has its OWN Firebase project, so its accounts are separate from the other sites.
// Leave apiKey empty and the Sign in button stays hidden. Setup steps: README → "Sign in".
window.HONEY_SITE = {
  OWNERS: ["3b2be53a9e6e30ea2503122f492b3c54ef5cd0a1285cd491bd7096efbeb0d52f"],   // site owner: Pro on every device once signed in (SHA-256 of "google.com:<Google account ID>")
  GA_ID: "G-21NQ83E84C",                             // Google Analytics 4 measurement ID (G-XXXXXXXXXX); empty = off. Only loads after the visitor accepts.
  ID: "levelhoney",
  NAME: "LevelHoney",
  DB_KEY: "levelhoney.db.v1",            // what gets synced: lists, diary, ratings, settings
  LIC_KEY: "levelhoney.pro.v1",          // and Pro
  AUTH: {
    FIREBASE: {                      // Firebase console → Project settings → Your apps → Web app → config
      apiKey: "AIzaSyBG77B8v4zUnmUjJYxsygozwB2ZV02jKpI",
      authDomain: "levelhoney.firebaseapp.com",
      projectId: "levelhoney",
      appId: "1:181020587571:web:ef9e7656ea57001c1a9546"
    },
    PROVIDERS: ["google"]           // add "facebook", "microsoft", "apple", "github", "twitter" once switched on in Firebase
  },
  // Weekly newsletter (Brevo) for signed-in people who tick the box in their account window.
  // FORM_URL: Brevo → Contacts → Forms → this site's form → Share → the form's action URL (…sibforms.com/serve/…)
  // LIST_ID: the number of this site's Brevo list. Sending runs from .github/workflows/newsletter.yml (needs the BREVO_KEY secret).
  NEWS: {
    FORM_URL: "https://36685711.sibforms.com/serve/MUIFAEenC0uzYl0By2btbTbiD3E_v7T7G4XHfSJob0Fb96rO8ln_UXgI-nkpY9ROAFx8hqQgodDhW5phmPvvaRgALFLux4gD64wGXcnmcYxNyB9b0XRleCtffoWeC1A15wH2Fj9LouW5VapO5r-nfOPjYt_35mxQPaMa1aWSKB2QG2ngFP3awZQn77VPOEqqHXQdfxAOh6oQw_jWzQ",
    LIST_ID: 5,
    SENDER_EMAIL: "news@levelhoney.com",
    SENDER_NAME: "LevelHoney",
    LABEL: "Email me the weekly LevelHoney newsletter"
  }
};
