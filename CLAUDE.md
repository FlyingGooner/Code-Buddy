# Code buddy

Mobil-först PWA som lär ut SharePoint och SPFx (on‑prem mot Online, gulp mot Heft, TypeScript): lektioner, repetition och prov. Spec: `docs/SPEC.md` (läs bara berört avsnitt). Arbetsflöde, säkerhet och artifact: `../CLAUDE.md` (FlyingGooner). Standard: `../STANDARD.md`. Stil: `../STIL.md`. Struktur som Power buddy, byggd från den 2026-12-23.

## Projektets regler
- Publicering: GitHub Pages byggs från `main`. Ändringar committas och pushas direkt till `main`, med höjd version.
- Grenar: arbeta lokalt direkt på `main`. Skapa eller pusha aldrig `ccr-`-grenar eller andra arbetsgrenar, även om sessionen föreslår det.
- Svar till användaren efter en ändring: skriv alltid den nya versionen sist (t.ex. "Version: 0.1.1").
- Helt lokalt: inga nätverksanrop, ingen extern data, inga nycklar (`connect-src 'none'`). Nyheter via GitHub Action kräver först ett nytt U-undantag som användaren godkänt (se SPEC "Senare").
- Data bara i `localStorage`, nyckel `cb.data` (prefix `cb.`); cache-prefix `cb-`. Undantag U5 (krypterad backup-fil). `sessionStorage` bara för startskyddets flagga `cb.bootfix`.
- Inga beroenden, inget byggsteg; ES-moduler `app.js` (router, Bakåt, klick, övning/prov), `ui.js` (delat tillstånd `S`, `el()`), `store.js` (datamodell, `validate()`, repetition, prov, export/import), `gen.js` (genererade frågor, testas i `tools/tests/gen.node.mjs`; nytt TypeScript-exempel → kontrollera mot tsc), `nav.js` (lager: quiz över lesson), `views/` (`learn.js`, `quiz.js`, `practice.js`, `exam.js`, `settings.js`, `data.js`). `backup.js`, `version.js`, `i18n.js`, `i18n-en.js`, `data/course.js` är vanliga skript. `CONFIG` överst i `app.js`. Rendering med `textContent`/`el()`, aldrig HTML. Aldrig blank skärm vid fel.
- Kursen: `data/course.js` på svenska med facktermer på engelska, ritas med `data-no-tr`. Ändra aldrig id på befintliga frågor. Versionsfakta ska gå att belägga i Microsofts dokumentation (SPEC "Källor").
- Språk: källtexten svenska; ny text i UI → `i18n-en.js`. Valt språk i `cb.lang`.
- Nyckelfärg kodblå `#2f5bd3` (mörkt tema `#a9c1ff`).
- Ny fil som appen behöver → `ASSETS` i `sw.js`. Version bara i `version.js`: höj patch i varje ändring. Relativa sökvägar.
- Bakåt: flikbyte = `pushState`, varje lager = ett steg via `nav.js`, test i `tools/tests/nav.node.mjs`.
- Manualen: `docs/MANUAL.md` och `docs/MANUAL.en.md`; Hjälp byggs med `node tools/build-help.mjs`.
- Tester (`tools/tests/`): `unit.test.js` (`node tools/node-unit.mjs tools/tests/unit.test.js`), `nav.node.mjs` (`node --test`), `ui.test.js` (`node ../template/tools/ui-run.js $PWD code-buddy.html`; `today.txt` låser "idag"). Inget nät.
- HTML-fil: `code-buddy.html` byggs av `tools/build-single.mjs`; bygg om den själv i varje commit (`node tools/build-single.mjs --out code-buddy.html`).
- Gemensamma filer från `template/` (kopieras oförändrade, ändra bara där): `apps.js`, `boot-guard.js`, `backup.js`, `i18n.js`, `install.js`, `glass.*`, `motion.*`, `tools/build-single.mjs`.
