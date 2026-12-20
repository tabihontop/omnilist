# OmniList - haladási napló

> Szabályok: legfeljebb 500 sor. A "Jelenlegi állapot" és a "Következő lépések"
> mindig naprakész; a Naplóban a legújabb bejegyzés van felül. Ha a fájl 450 sor
> fölé ér, a legrégebbi napokat 1-2 soros összefoglalóvá tömörítjük.
> Publikus fájl (a repóval együtt): titok és személyes adat nem kerülhet bele.

## Jelenlegi állapot (2026-12-20)
- **App:** működő prototípus, GitHub Pages-en él (`main`). Hirdetés felvétele,
  publikálás (eBay API az asztali verzióban, a többi piactér kézi átadással),
  eladás és levétel követése, profit, felértékelés, Buy/Maybe/Pass, mentés/CSV, PWA.
- **eBay:** a kód kész (felértékelés + publikálás), de nincs még kulcs: a `.env`
  mezői üresek, ezért az app demó módban fut.
- **Claude-környezet:** `CLAUDE.md`, 5 agent (`.claude/agents`), 19 skill
  (`.claude/skills`), playwright-cli globálisan telepítve.
- **Tesztek:** nincs tesztkönyvtár; ellenőrzés `node --check`, Node vm-próbák és
  playwright-cli böngészős próbák.

## Következő lépések / nyitott pontok
- [ ] eBay-kulcsok beírása a `.env`-be, majd élő felértékelés és sandbox-publikálás próbája.
- [ ] `README.md` frissítése (`.env`, `npm start`, `scripts/`, agentek).
- [ ] Döntés: kell-e automatizált tesztkészlet (unit + böngészős).

## Napló

### 2026-12-20
- Kódátnézés. Javítva: ha egy termék eladott lett, miközben a publikálása még
  futott, a publikálás eredménye felülírta a "Take down!" jelzést (és az
  eladás visszavonása után "Pending" maradt). Halott kód és nem használt CSS törölve.
- `serve.ps1` most a `.env`-ből is olvassa az eBay-kulcsokat (`.env.example` minta).
- `.gitignore` bővítve (titkok, exportált mentések/CSV-k, bundle-ök, naplók).
- `npm start` (`scripts/serve.mjs`) - statikus szerver eBay nélkül, teszteléshez.
- Telepítve: playwright-cli (globálisan); projektszinten impeccable, superpowers
  skillek, REA skill (MCP nélkül), skill-creator. Visszafejtési tiltólista a
  globális CLAUDE.md-ben (eBay, Depop/Etsy, Vinted, Facebook/Meta, Sellpy).
- Létrehozva az 5 agent (architect és reviewer: Opus; designer, researcher,
  reverse-engineer: Sonnet), a `CLAUDE.md` és ez a napló.
- VS Code oldalsáv egyszerűsítve (`.vscode/settings.json`, csak helyben).
- GitHubra feltöltve: `e4d413b`, `5c6d6df`, `207cd14`.
