# Code buddy – spec

Mobil-först PWA som lär ut SharePoint-utveckling: on‑prem mot Online, vad som skiljer och varför, hur man kommer igång (gulp för on‑prem, Heft för Online) och TypeScript för SPFx. Svenska med facktermer och kommandon på engelska. Användaren kan JavaScript. Struktur som Power buddy (som i sin tur bygger på Task buddy), byggd 2026-12-23.

## Vyer
- **Kurs**: översikt (lästa lektioner, frågor att öva, knappen Fortsätt/Börja, Öva nu) och kapitel som fällbara kort med lektionerna. Lektion = lager: block (stycke, rubrik, kod, tips, lista, tabell), knappen Klar – öva frågorna (markerar läst och startar lektionens frågor), länk till nästa lektion.
- **Öva**: frågor som förfaller idag (högst 10 per omgång, äldst först), lådorna 0–5, antal svar och andel rätt.
- **Prov**: välj Hela kursen eller ett kapitel, 10 slumpvisa frågor (även olästa lektioner). Påverkar inte repetitionen. Bästa resultat och de 10 senaste proven.
- **Inställningar**: Språk och tema, Data (STANDARD 5, U5), Alla mina appar, Hjälp.
- Fråga = lager över fliken (eller lektionen): svarsalternativen blandas, efter svar visas rätt svar och förklaring; sist resultat och felsvar med länk till lektionen. Avbryt mitt i ett prov sparar inget.

## Kodträning (genererade frågor, 0.1.1)
`gen.js` (ES-modul, ren logik): generatorer `{ id, title, ch, lesson, make(rnd, ch) }` som bygger en ny fråga med nytt kodexempel varje gång (slumpade namn, tal och varianter). Ämnen: ?? och ||, filter/map/reduce, spread, interface, async/await, äldsta server för en SPFx-version, gulp eller Heft, REST-adresser, ^/~.
- Öva → Kodträning: 10 frågor blandat (varje generator en gång innan någon tas igen) eller ett ämne. Resultat per generator i `gen` (ingen repetition – frågan är ny nästa gång).
- Prov: upp till 4 av 10 frågor genererade ur kapitlets generatorer (högst 2 per generator), resten fasta frågor.
- Lektionens frågor: de fasta plus upp till 2 genererade från generatorer som hör till lektionen.
- Flerval "samma sak" (0.1.2): `ok` är en lista, `multi: true`, svaren är kod (`codeAns`). 4 alternativ, 1–3 rätt; tryck markerar, Svara rättar; rätt = exakt de rätta. Efter svar: rätt valt ✓, fel valt ✕, rätt men missat ○ (streckad). `notes` = en förklaring per felaktigt alternativ. Testet kör referensen och varje alternativ som JavaScript med alla testinputs (`t`) – "samma" måste ge samma värde eller samma fel för alla, "annat" måste skilja sig för minst en. Fasta frågor i kursen kan också vara flerval (`ok: [..]`).
- Korrekthet: `tools/tests/gen.node.mjs` räknar om rätt svar oberoende (kör JavaScript-motsvarigheten, kontrollerar semver, REST och versionsfakta). TypeScript-exemplen kontrollerades mot tsc 5.8 (strict) när de skrevs; `{ ...a, x: 1, ...b }` används inte (TS2783). SPFx 1.22–1.23 används inte i gulp/Heft-frågan (båda verktygen möjliga).

## Repetition (Leitner)
Lådor med intervall `[0, 1, 3, 7, 14, 30]` dagar. Lektion läst → frågor som saknar kort får låda 0, förfaller idag. Rätt → nästa låda (högst 5), förfaller om lådans intervall. Fel → låda 0, förfaller imorgon. Övning och lektionens frågor uppdaterar korten; prov gör det inte.

## Kursinnehåll (`data/course.js`)
`self.COURSE` = kapitel `{id, title, icon, lessons}`, lektion `{id, title, body: [[typ, värde]…], quiz}`, fråga `{id, q, code?, a: [...], ok, why}`. Fråge-id = lektions-id + `-n`; ändra aldrig id på befintliga frågor (korten pekar på dem). Kursens text ritas med `data-no-tr` (översätts inte). Testas i `unit.test.js` (unika id, giltiga frågor, fakta i tabellerna).

### Källor och fakta
Fakta kontrollerade 2026-12-23 mot Microsofts dokumentation (repot SharePoint/sp-dev-docs, `docs/spfx/`):
- 2016 Feature Pack 2: SPFx v1.1 (generator 1.6.0, Node 6/8), bara webbdelar på classic pages.
- 2019: SPFx v1.4.1 (generator 1.10.0, Node 8, gulp-cli 2.3.0, yo 2.0.6), webbdelar på classic och modern, extensions på modern.
- Subscription Edition: kompatibilitetstabellen säger v1.0–v1.5; artikeln säger samma krav som 2019 – noterat i lektionen.
- Generator ≥ 1.13 = bara Online. Heft standard från SPFx 1.22, gulp stöds inte från 1.24. 1.24: Node 22/24/26, TypeScript 2.9–5.8, React 18.3.1.
Uppdatera tabellerna och testet när Microsoft släpper nya versioner.

## Senare (inte i 0.1.0)
Nyheter om SPFx/TypeScript-versioner via GitHub Action som committar validerad data till appens egen sida (mönster från Power buddy). Kräver ett nytt U-undantag i STANDARD.md som användaren godkänt, och då `connect-src 'self'`. Appen själv anropar aldrig andra sidor.

## Data
Se `docs/DATA.md`. Helt lokalt, `connect-src 'none'`.
