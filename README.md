# OmniList — Cross-Listing & Appraisal (prototype)

List a product **once** and push it to **eBay, Depop, Vinted, Facebook Marketplace &
Sellpy** at the same time. Switch between multiple seller **accounts**, and
**scan/appraise** an item to estimate its value from those marketplaces + Google before
you list.

This is a **working front-end prototype**: the whole flow runs offline with *demo
connectors* and *simulated* appraisal data. The architecture has clean seams so you
can drop in real APIs later (see **Going live** below).

---

## Run it

### Option A — recommended (camera works)
The scanner uses your camera via `getUserMedia`, which browsers only allow on a
**secure origin** (`https://` or `http://localhost`). The included server gives you that.

1. Double-click **`start.bat`**, **or** right-click **`serve.ps1`** → *Run with PowerShell*.
2. Your browser opens at `http://localhost:8080/`.
3. Close the window (or `Ctrl+C`) to stop.

No Node/Python needed — it's a tiny server built on PowerShell (already on Windows).

**eBay keys (optional):** copy `.env.example` to `.env`, fill in `EBAY_CLIENT_ID` and
`EBAY_CLIENT_SECRET`, and restart the server. `.env` is git-ignored and never served to
the browser. See **[EBAY_SETUP.md](EBAY_SETUP.md)**.

With Node 20+ you can also run `npm start`: a static server without the eBay backend.

### Option B — quick peek (no camera)
Double-click **`index.html`**. Everything works **except** the live camera in *Appraise*
(use the **Upload photo** button there instead).

---

## What you can do

| Feature | Where | Notes |
|---|---|---|
| **Cross-post one listing to all marketplaces** | New Listing → *Publish to selected* | eBay via API in the desktop version (start.bat + your eBay keys, see EBAY_SETUP.md); on the website eBay is a one-tap handoff like Vinted/Depop/Facebook/Sellpy. Nothing is shown as *Live* until it really is. |
| **Price changes on live listings** | Card / Details → *Update price ↗* | Changing a price never re-posts a live listing; each live marketplace gets an *Update price* reminder (eBay can update automatically in the desktop version). |
| **See what you'd keep before you list** | New Listing → *Your take* | Net after each marketplace's fee, and profit if you enter a cost. |
| **Mark sold → take down everywhere else** | Card → *✓ Sold*, or Details | Records the sale; every other live listing goes on a red *Take these down* list with an Open ↗ link and a Done button. *Undo sale* restores everything. |
| **Profit tracking** | Dashboard stats, Details, *Sales & profit* CSV | Sold price − fees − shipping − cost. Fees are per region (EU/UK) and editable. |
| **Search, filter, sort, bulk actions** | Dashboard → *Your listings* | Filters: Active, Drafts, Ready to post, Take down, Stale, Sold. *☑ Select* for bulk mark sold, % price change, re-push, delete. |
| **Stale-listing nudges** | Dashboard (amber panel) | Items unsold for 30+ days (configurable): −10% price, relist, or snooze. |
| **Buy / Maybe / Pass call** | Appraise → enter *Shop price* | Live eBay data only (desktop version with eBay keys). Profit on your *connected* marketplaces after fees, a 1–100 resale score and the rule it used. Without live data the screen is clearly labelled demo and gives no call. The eBay site follows your region (EU → ebay.de, UK → ebay.co.uk). |
| **Switch seller accounts** | Top-right account chip | Each profile has its own connections + listings. |
| **Install as an app + offline** | Settings → *Install as an app* | Add to home screen; works offline after the first visit (service worker). |
| **Backup, restore, CSV export** | Settings → *Your data* | JSON backup/restore (photos included), inventory CSV, sales & profit CSV, load demo, clear all. |

Your data is saved in the browser's **localStorage** only — download a backup from
**Settings** now and then. New visitors start empty; *Settings → Load demo data* shows
a filled-in example.

### Fees
Fee defaults (Settings → *Marketplace fees*) assume a **private (non-business) seller**
and come from third-party fee guides checked Oct 2026, with a source link per row.
Fees change and vary by country — check each marketplace's own fee page and edit them.

---

## The honest part: which integrations can be *real*

| Marketplace | Official posting API? | How real cross-posting would work |
|---|---|---|
| **eBay** | ✅ Yes | eBay **Sell API** (Inventory + Offer). Register an eBay developer app, do OAuth, then call `/sell/inventory/v1`. This can be fully legitimate. |
| **Depop** | ❌ No | No public listing API (Etsy-owned). Live posting needs **browser automation**, which **violates Depop's ToS** and risks bans. |
| **Vinted** | ❌ No | No public listing API. Same automation caveat as Depop. |

The same is true for most resale apps (Poshmark, Mercari, OfferUp, Facebook
Marketplace). Tools like Vendoo/List Perfectly automate the browser for these — use
that approach knowingly and at your own risk.

---

## Going live (where to plug real code)

The prototype is structured so each external dependency is isolated:

- **`js/connectors.js` → `publish(market, product, connection)`**
  - eBay → ✅ **wired for real.** Publishes via the Sell/Inventory API through the backend
    (`/api/ebay/publish`) once your seller account is connected. See **[EBAY_SETUP.md](EBAY_SETUP.md)** (Phase 2).
  - Vinted, Depop, Facebook Marketplace & Sellpy → **ToS-safe handoff** (no automation): OmniList prepares a ready-to-post listing (copy-ready fields + downloadable photos) and opens their sell page so you post it yourself in one tap. (Sellpy is consignment — it opens Sellpy so you can send your items in.)
- **`js/appraisal.js` → `tryLiveEbay(input)`** — ✅ **eBay is wired for real.**
  When your eBay keys are in `.env`, the eBay source uses live **Browse API** comps via
  the local backend (`serve.ps1` → `/api/ebay/search`). See **[EBAY_SETUP.md](EBAY_SETUP.md)**.
  Still simulated (swap in real data the same way):
  - Google Shopping → Custom Search / a SERP provider.
  - Depop/Vinted "active" comps → search-page scraping (ToS caveats).
  - eBay *sold* prices (vs active) → Marketplace Insights API (limited access).
- **Photo → item identification** (in `js/views.js`, the *Appraise* screen):
  Send the captured image to a **vision model** (e.g., the Claude API) to auto-fill
  the brand/title/category instead of typing them.

> Anything that holds API secrets or scrapes should live in a **backend**, not this
> client. Treat this front-end as the UI layer of that system.

---

## File structure

```
omnilist/
├─ index.html          # entry point (loads the scripts below in order)
├─ manifest.webmanifest, sw.js, icons/   # installable app + offline cache
├─ assets/styles.css   # design system / all styling
├─ js/
│  ├─ ui.js            # DOM helpers, formatting, toasts, modals, image resize
│  ├─ store.js         # state + localStorage, sales/take-downs, settings, demo data
│  ├─ fees.js          # EU/UK fee tables + net/profit math
│  ├─ connectors.js    # marketplace registry + publish/handoff  ← API seam
│  ├─ backend.js       # client for the local eBay backend
│  ├─ appraisal.js     # value estimates + Buy/Maybe/Pass       ← data seam
│  ├─ views.js         # New Listing, Appraise, Marketplaces, Accounts + shared parts
│  ├─ inventory.js     # Dashboard: stats, take-downs, stale, filters, bulk actions
│  ├─ settings.js      # Settings: region, fees, install, backup/export
│  └─ app.js           # shell, hash router, account switcher, PWA, bootstrap
├─ serve.ps1           # zero-dependency local server + eBay API backend
├─ start.bat           # double-click launcher
├─ .env.example        # template for .env (your eBay keys, git-ignored)
├─ EBAY_SETUP.md       # how to get and add eBay keys
├─ package.json, scripts/serve.mjs   # npm start: static server, no eBay
└─ README.md
```

No build step, no dependencies, no framework — plain HTML/CSS/JS.

---

## Limitations (it's a prototype)

- Appraisal comps are **estimates** (live eBay asking prices only when running locally with keys).
- OmniList can't detect sales on other sites or remove listings for you — you mark the
  sale, and it tells you exactly what to take down where.
- Demo-data links are illustrative and won't resolve.
- Data lives only in this browser (localStorage); clearing site data resets it.
- Image identification from photos is a manual step until a vision API is wired in.
