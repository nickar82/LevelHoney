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
  RAWG_KEY: "",
  FLICKHONEY_URL: "https://films.nickar82.com",            // "Movies" link (change to https://flickhoney.com later)
  BINGEHONEY_URL: "https://nickar82.github.io/bingehoney", // "Series" link (change to https://bingehoney.com later)
  STORE_REGION: "en-us", // language/region used in store search links (PlayStation, Xbox, Epic), e.g. "en-gb"

  // ---- Ads (Google AdSense) ----
  // Leave CLIENT empty until your AdSense account is approved. Until then the
  // ad spaces show a small "Go Pro" banner instead. Pro members never see ads.
  ADS: {
    CLIENT: "",            // e.g. "ca-pub-1234567890123456"
    SLOTS: {               // ad unit IDs from AdSense > Ads > By ad unit
      home: "",            // wide banner under Discover
      grid: "",            // in-feed ad between games
      movie: "",           // on each game page
      footer: ""           // above the footer
    }
  },

  // ---- LevelHoney Pro (Lemon Squeezy) ----
  PRO: {
    PRICE_MONTHLY: "$1.99",
    PRICE_YEARLY: "$19.90",          // 10 x 1.99 = 2 months free
    PRICE_LIFETIME: "$39.99",        // one payment, Pro forever (set "" to hide this plan)
    MONTHLY_URL: "",                 // Lemon Squeezy checkout link for the monthly plan
    YEARLY_URL: "",                  // Lemon Squeezy checkout link for the yearly plan
    LIFETIME_URL: "",                // Lemon Squeezy checkout link for the lifetime (single payment) product
    STORE_ID: "",                    // your Lemon Squeezy store ID (number), stops keys from other stores
    PRODUCT_IDS: [],                 // the LevelHoney Pro product IDs, e.g. [111111, 222222]
    // Where license keys are checked. Leave as is; if browsers block it,
    // deploy worker/license-proxy.js on Cloudflare and put its URL here.
    LICENSE_API: "https://api.lemonsqueezy.com/v1/licenses"
  }
};
