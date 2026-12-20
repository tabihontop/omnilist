# OmniList - projektleírás és szabályok a Claude-nak

Ezt a fájlt a Claude Code minden munkamenet elején beolvassa. A projekt állandó
tudnivalóit, döntéseit és szabályait tartalmazza. Ha valami itt elavul, javítsd.
A teljes projektre vonatkozik, az oldalsávban rejtett fájlokra, skillekre és
agentekre is. A repóval együtt publikus: titok és személyes adat ne kerüljön bele.

## Kommunikáció
- A felhasználóval magyarul, közérthetően beszélj; a kódban, kommentekben,
  commit-üzenetekben és a felületen angol szöveg marad (ahogy eddig).
- Rövid, lényegre törő válaszok; fájlhivatkozás markdown linkkel: [fájl](út#Lsor).

## Mi ez a projekt
Az OmniList egy viszonteladói webapp (EU/UK fókusz): egy terméket egyszer kell
felvinni, és onnan meghirdethető az eBay-en, Depopon, Vintedben, Facebook
Marketplace-en és a Sellpyn; követi az eladást, a levételeket és a profitot, és
vásárlás előtt felértékeli a tárgyat (Buy / Maybe / Pass javaslat).
- **eBay:** hivatalos API-n publikál (csak az asztali verzióban, kulcsokkal).
- **A többi piactér:** kézi átadás - az app előkészíti a hirdetést, a felhasználó
  teszi fel. Nincs automatizálás, nincs privát API: ez szándékos, a piacterek
  szabályai miatt. Ezt az alapelvet soha ne kerüld meg.
- **Semmit nem mutatunk élőnek, ami nem az.** Demó adat mindig demóként jelölve.
- Élő oldal: GitHub Pages a `main` ágból (`tabihontop/omnilist`, publikus repó).

## Szerkezet
```
index.html            belépési pont; a js/ fájlokat SORRENDBEN tölti be
js/ui.js              DOM-segéd (el), formázás, toast, modal, képkicsinyítés
js/store.js           állapot + localStorage, eladás/levétel, demó, mentés-visszaállítás
js/fees.js            EU/UK díjtáblák, nettó és profit számítása
js/connectors.js      piactér-lista, publikálás, kézi átadás  <- API-varrat
js/backend.js         kliens a helyi eBay-backendhez (/api/*)
js/appraisal.js       felértékelés (élő eBay vagy demó) + Buy/Maybe/Pass
js/views.js           Új hirdetés, Felértékelés, Piacterek, Fiókok + közös részek
js/inventory.js       Dashboard: statisztika, levételek, elfekvő tételek, tömeges műveletek
js/settings.js        Beállítások: régió, díjak, telepítés, mentés/CSV
js/app.js             keret, hash-router (#/...), fiókváltó, PWA
assets/styles.css     a teljes megjelenés (sötét téma, CSS-változók)
sw.js, manifest.webmanifest, icons/   telepíthető app + offline
serve.ps1, start.bat  helyi szerver + eBay API-backend (Windows PowerShell 5.1)
scripts/serve.mjs     csak statikus Node-szerver (eBay nélkül), teszteléshez
.env / .env.example   eBay-kulcsok helye / üres minta
EBAY_SETUP.md         eBay beállítási útmutató; README.md általános leírás
```
- Nincs build-lépés, nincs keretrendszer, nincs függőség. Minden modul a
  `window.App` objektumra kapcsolódik (`App.ui`, `App.store`, `App.views`...).
- A VS Code oldalsávja sok fájlt elrejt (`.vscode/settings.json`, `files.exclude`):
  ettől még léteznek, olvasd és módosítsd őket nyugodtan.

## Futtatás
- **Teljes app eBay-jel:** `start.bat` (vagy `serve.ps1`). Az első szabad portra
  áll: 8080, 8081, 8090, 3000, 5500. `-NoOpen` kapcsolóval nem nyit böngészőt.
- **Csak az app, eBay nélkül:** `npm start` vagy `node scripts/serve.mjs --port <port>`.
- `index.html` közvetlen megnyitása is működik, de kamera és eBay nélkül.
- Amit elindítasz (szerver, böngésző), a végén állítsd le, a saját folyamat-
  azonosítója alapján. A `serve.ps1` HttpListenert használ: a portot a "System"
  folyamat birtokolja, ezért a futó `powershell.exe`-t kell leállítani.

## Adatok és állapot
- Minden adat a böngésző localStorage-ában: kulcs `omnilist.state.v1`, `version: 2`.
  Szerkezet a `js/store.js` fejlécében.
- Hirdetés-állapotok: draft, pending, ready, live, error, skipped, sold,
  needs_delist, delisted. Eladás után a többi élő hirdetés `needs_delist` lesz -
  ezt semmilyen aszinkron folyamat (pl. késve végző publikálás) nem írhatja felül.
- Betöltéskor és visszaállításkor minden rekord a `normalize()`/`sanitize()`-on
  megy át. Új mezőnél ezt is frissítsd, különben a mentésből visszaállított adat
  elveszítheti.
- Ha a shell fájllistája változik (`sw.js` SHELL), emeld a `CACHE` verziót.

## eBay-backend és titkok
- Kulcsok: `.env` (`EBAY_ENVIRONMENT`, `EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`,
  `EBAY_RUNAME`, `EBAY_MARKETPLACE_ID`) - a kitöltött érték felülírja az
  `ebay.config.json`-t. A seller token: `ebay.tokens.json`.
- **Ezeket soha ne írd ki, ne másold, ne commitold, ne küldd sehova.** Ha
  ellenőrizni kell, csak a mezőneveket és azt nézd, ki vannak-e töltve.
- A felhasználó a `.env` üres helyeit később tölti ki: ne töröld, ne írd át.
- `serve.ps1`: **tisztán ASCII** maradjon (PS 5.1 a rendszer kódlapján olvassa),
  nem szolgálhat ki dot-fájlt, `.json`-t, `.md`-t; az `/api/*` csak azonos
  originről hívható. Ezeket a védelmeket ne gyengítsd.

## Munkaszabályok
- **Kinézetet és működést csak akkor változtass, ha a feladat ezt kéri.**
  Hibajavításnál és takarításnál a felület maradjon ugyanaz.
- **Ne törölj fájlt kérdés nélkül**, főleg ne a felhasználó helyi fájljait
  (`.env`, jegyzetek, `.claude/`). Ha valami fölöslegesnek tűnik, előbb kérdezz.
- Kövesd a meglévő mintákat: `App.ui.el()`, `App.store` API, toast/modal,
  `guard()` a dupla kattintás ellen, `safeUrl()` minden külső linkre.
- Felhasználói szöveg csak `textContent`-ként kerüljön a DOM-ba (nincs innerHTML).
- Pénz: `fees.round2`, `money`/`moneyAuto`; a díjak csak a régió pénznemében
  számolhatók (EU = EUR, UK = GBP), eltérő pénznemnél nincs díj/Buy-Pass.

## Ellenőrzés (mielőtt késznek mondasz valamit)
1. Szintaxis: `node --check js/<fájl>.js` (és `sw.js`, `scripts/serve.mjs`).
2. Logika böngésző nélkül: a `js/` fájlok Node `vm`-ben futtathatók egy minimális
   `window`/`document`/`localStorage` utánzattal (ui, store, fees, connectors,
   backend, appraisal, views sorrendben).
3. Böngészőben: `node scripts/serve.mjs --port <port>`, majd `playwright-cli`
   (globálisan telepítve) - betöltés, kattintás, űrlapok, mobil méret.
4. PowerShell-változásnál indítsd el a `serve.ps1 -NoOpen`-t, és kérdezd le a
   `/api/status`-t; ellenőrizd, hogy a `/.env` 404-et ad.
Ha valamit nem tudtál ellenőrizni, mondd ki. Tesztkönyvtár jelenleg nincs.

## Git és GitHub
- Commit és push csak kérésre. A repó publikus.
- A commit szerzője mindig: `tabihontop <299311455+tabihontop@users.noreply.github.com>`
  (a repó helyi git-configja ezt tartalmazza). A személyes e-mail-cím soha nem
  kerülhet commitba, fájlba vagy külső szolgáltatáshoz.
- Commit előtt: `git status`, `git diff --cached`, és keresd át a staged diffet
  titkokra (kulcs, token, jelszó, e-mail, helyi útvonal).
- A `.gitignore` kizárja: `.env*` (kivéve `.env.example`), `ebay.config*.json`
  (kivéve az example-t), `ebay.tokens*.json`, kulcs-/tanúsítványfájlok,
  az appból exportált mentések és CSV-k, `*.bundle`, `ADATVEDELMI-JAVITAS.md`,
  `.claude/settings.local.json`, `CLAUDE.local.md`, `.vscode/`, `.idea/`, naplók,
  `node_modules/`. A `CLAUDE.md` és a `.claude/` (agentek, skillek) publikus. Új titok- vagy
  személyesadat-típusnál bővítsd.

## Visszafejtés
A felhasználó globális `~/.claude/CLAUDE.md`-je szabályozza: az eBay, a Depop/
Etsy, a Vinted, a Facebook/Meta és a Sellpy semmilyen módon nem fejthető vissza;
más appoknál csak a működés megértése a cél, kódot/dizájnt nem másolunk, védelmet
nem kerülünk meg. Ez minden eszközre vonatkozik, nem csak a REA-ra.

## Skillek (`.claude/skills/`, csak ebben a projektben)
impeccable (UI), playwright-cli (böngésző; hivatkozás a globális példányra),
reverse-engineer-anything (REA, MCP nélkül, `npx rea-agents`), skill-creator, és
a superpowers skilljei (brainstorming, writing-plans, executing-plans,
subagent-driven-development, systematic-debugging, test-driven-development,
verification-before-completion stb.) - a munkamenet-eleji hook nélkül.
Kézzel másolt példányok (licencük a mappájukban): nem frissülnek maguktól.
A playwright-cli hivatkozás nincs a gitben; másik gépen globálisan kell telepíteni.

## Agentek (`.claude/agents/`)
| Agent | Modell | Feladat |
|---|---|---|
| `architect` | Opus | backend, adatmodell, szerver, logika, több lépéses fejlesztés |
| `designer` | Sonnet | frontend, UI, megjelenés, használhatóság |
| `reviewer` | Opus | független átnézés hosszabb munka után, commit előtt |
| `researcher` | Sonnet | webes kutatás forrásokkal |
| `reverse-engineer` | Sonnet | más appok működésének elemzése (a fenti platformok kizárva) |

- Minden agent csak a saját fájljában felsorolt skilleket tölti be, és csak
  amikor kell. A fő munkamenetnél marad: using-superpowers, writing-skills,
  skill-creator, diagnosing-superpowers.
- Hosszabb munka (architect/designer) után, commit előtt futtasd a reviewert.

### Az agentek folyamatos fejlesztése
Minden agentfuttatás után:
1. Olvasd el a jelentés **Javasolt tanulság** részét.
2. Ha fontos és újra hasznosítható (nem egyszeri részlet), írd be röviden,
   dátummal az agent fájljának **Tanulságok** részébe; ha egy korábbit pontosít
   vagy cáfol, azt frissítsd, ne halmozd.
3. Ha a futás azt mutatta, hogy az agent leírása, skilllistája vagy munkamódja
   hiányos vagy félrevezető, javítsd a fájlban.
4. A felhasználónak egy mondatban jelezd, melyik agent fájlja változott és miért.
Soha ne lazítsd az agentek korlátait (különösen a `reverse-engineer` "Kötelező
korlátok" részét), és ne adj nekik új eszközt vagy engedélyt kifejezett kérés
nélkül.

## Haladási napló (`progress.md`)
- Minden érdemi munka után frissítsd: a "Jelenlegi állapot" és a "Következő
  lépések" legyen naprakész, a Naplóba (legújabb felül, dátum szerint) röviden
  írd be, mi történt, mi változott, milyen döntés született.
- **Soha nem lehet 500 sor fölött.** 450 sor fölött a legrégebbi napokat 1-2
  soros összefoglalóvá tömörítsd; a lényeges döntések maradjanak meg.
- Publikus: titok, kulcs, személyes adat nem kerülhet bele.

## Ismert nyitott pontok
- A `README.md` fájllistája nem említi a `.env`-et, a `package.json`-t és a
  `scripts/`-et, és a kulcsoknál még csak az `ebay.config.json`-t írja.
