// Kursen (vanligt skript, self.COURSE). Svenska, facktermer och kommandon på engelska. Ritas med textContent i views/learn.js.
// Fakta kontrollerade 2026-12-23 mot Microsofts egen dokumentation (github.com/SharePoint/sp-dev-docs: compatibility.md,
// sharepoint-2016-support.md, sharepoint-2019-and-subscription-edition-support.md, set-up-your-development-environment.md,
// toolchain/sharepoint-framework-toolchain-rushstack-heft.md, migrate-gulptoolchain-hefttoolchain.md).
// Ändra inte id på lektioner och frågor: framstegen och repetitionen pekar på dem.
// Block: ['p', text] | ['h', rubrik] | ['code', kod] | ['tip', text] | ['list', [rader]] | ['table', [[rubriker], [rad], …]]
// Fråga: { id, q, code?, a: [svar…], ok: index för rätt svar, why: förklaring }
self.COURSE = [
  {
    id: 'sp', title: 'SharePoint från grunden', icon: '🏢',
    lessons: [
      {
        id: 'sp-1', title: 'Vad är SharePoint?',
        body: [
          ['p', 'SharePoint är Microsofts plattform för intranät, dokument och samarbete. Allt är uppbyggt av webbplatser (sites) som innehåller listor, bibliotek och sidor.'],
          ['list', [
            'Site collection – en samling webbplatser med en gemensam toppwebbplats och gemensamma inställningar.',
            'Lista – som en tabell: rader (items) med kolumner, t.ex. Uppgifter eller Kontakter.',
            'Dokumentbibliotek (document library) – en lista för filer, med versioner och metadata.',
            'Sida (page) – där innehållet visas, byggd av webbdelar (web parts).',
          ]],
          ['h', 'Classic och modern'],
          ['p', 'Det finns två sorters sidor. Classic pages är det gamla utseendet från SharePoint 2013 och tidigare. Modern pages är det nya, responsiva utseendet. Det spelar stor roll för utveckling: SharePoint Server 2016 kan bara visa SPFx-webbdelar på classic pages.'],
          ['tip', 'När du läser dokumentation: kolla alltid om den gäller classic eller modern, och on‑prem eller Online.'],
        ],
        quiz: [
          { id: 'sp-1-1', q: 'Vad är ett dokumentbibliotek?', a: ['En lista för filer, med versioner och metadata', 'En samling webbplatser', 'En webbdel för att visa dokument'], ok: 0, why: 'Ett bibliotek är en särskild sorts lista där varje rad är en fil.' },
          { id: 'sp-1-2', q: 'Vad byggs en sida av?', a: ['Listor', 'Webbdelar (web parts)', 'Site collections'], ok: 1, why: 'En sida är uppbyggd av webbdelar. Det är webbdelar du oftast bygger med SPFx.' },
          { id: 'sp-1-3', q: 'Vilken sorts sidor kan SharePoint Server 2016 visa SPFx-webbdelar på?', a: ['Bara modern pages', 'Både classic och modern', 'Bara classic pages'], ok: 2, why: 'SharePoint Server 2016 Feature Pack 2 stöder SPFx-webbdelar bara på classic pages.' },
        ],
      },
      {
        id: 'sp-2', title: 'On‑prem och Online',
        body: [
          ['p', 'SharePoint finns i två former. On‑premises (on‑prem) är SharePoint Server som företaget själv installerar och driftar på egna servrar. SharePoint Online är tjänsten i Microsoft 365, som Microsoft driftar och uppdaterar.'],
          ['list', [
            'SharePoint Server 2016 – med Feature Pack 2 kom stöd för SharePoint Framework.',
            'SharePoint Server 2019 – modern pages och SPFx-extensions.',
            'SharePoint Server Subscription Edition (SE) – den senaste on‑prem-versionen, uppdateras med feature updates.',
            'SharePoint Online – uppdateras hela tiden och har alltid senaste SharePoint Framework.',
          ]],
          ['p', 'Den viktigaste skillnaden för en utvecklare: on‑prem-servern bestämmer vilken SPFx-version du får använda. I Online kan du alltid använda den senaste.'],
          ['tip', 'Fråga alltid först: vilken SharePoint-version ska lösningen köras på? Svaret bestämmer verktyg, Node-version och vilka API:er du har.'],
        ],
        quiz: [
          { id: 'sp-2-1', q: 'Vem uppdaterar SharePoint Online?', a: ['Företagets IT-avdelning', 'Microsoft', 'Utvecklaren'], ok: 1, why: 'SharePoint Online är en tjänst i Microsoft 365 som Microsoft driftar och uppdaterar löpande.' },
          { id: 'sp-2-2', q: 'Vad bestämmer vilken SPFx-version du kan använda on‑prem?', a: ['Vilken Node-version du har', 'Vilken SharePoint Server-version som körs', 'Vilken webbläsare användarna har'], ok: 1, why: 'Varje on‑prem-version stöder bara vissa SPFx-versioner, eftersom servern har sin egen version av ramverket.' },
          { id: 'sp-2-3', q: 'Vilken är den senaste on‑prem-versionen av SharePoint Server?', a: ['SharePoint Server 2019', 'SharePoint Server Subscription Edition', 'SharePoint Server 2016'], ok: 1, why: 'Subscription Edition (SE) kom efter 2019 och får feature updates.' },
        ],
      },
      {
        id: 'sp-3', title: 'App Catalog och .sppkg',
        body: [
          ['p', 'En SPFx-lösning paketeras som en fil med ändelsen .sppkg. Paketet laddas upp i App Catalog, en särskild webbplats där företagets appar och lösningar finns. Därifrån kan lösningen läggas till på webbplatser.'],
          ['list', [
            'Online: det finns en App Catalog för hela tenant, och lösningar kan göras tillgängliga för alla webbplatser på en gång (tenant-wide deployment).',
            'On‑prem: App Management Service och andra tjänster måste vara konfigurerade, och en App Catalog måste skapas av administratören innan du kan lägga upp lösningen.',
          ]],
          ['p', 'Behörigheter styr vem som får göra vad. De vanliga grupperna på en webbplats är ägare (owners), medlemmar (members) och besökare (visitors). För att ladda upp i App Catalog krävs rätt behörighet där.'],
          ['tip', 'Har du inte behörighet: be SharePoint-administratören kontrollera att App Catalog finns och att du får ladda upp paket.'],
        ],
        quiz: [
          { id: 'sp-3-1', q: 'Vilken filändelse har ett SPFx-paket?', a: ['.wsp', '.sppkg', '.zip'], ok: 1, why: 'SPFx-lösningar paketeras som .sppkg. (.wsp är de gamla farm solutions.)' },
          { id: 'sp-3-2', q: 'Var laddar du upp ett SPFx-paket?', a: ['I App Catalog', 'I ett vanligt dokumentbibliotek på startsidan', 'I Central Administration'], ok: 0, why: 'Paketet laddas upp i App Catalog och läggs sedan till på webbplatserna.' },
          { id: 'sp-3-3', q: 'Vad måste finnas on‑prem innan du kan lägga upp en SPFx-lösning?', a: ['Microsoft Graph', 'En Teams-licens', 'App Management Service och en App Catalog'], ok: 2, why: 'On‑prem kräver att App Management Service och beroende tjänster är konfigurerade och att en App Catalog är skapad.' },
        ],
      },
    ],
  },
  {
    id: 'diff', title: 'On‑prem mot Online', icon: '⚖️',
    lessons: [
      {
        id: 'diff-1', title: 'Vilken SPFx-version?',
        body: [
          ['p', 'Det här är den viktigaste tabellen i hela kursen. Den visar vilka SPFx-versioner varje SharePoint-version stöder, enligt Microsofts kompatibilitetstabell.'],
          ['table', [['SharePoint', 'SPFx', 'Stöd'],
            ['Online', 'Alla (senaste)', 'Allt'],
            ['Subscription Edition', 'v1.0–v1.5', 'Webbdelar på classic och modern, extensions på modern'],
            ['2019', 'v1.0–v1.4.1', 'Webbdelar på classic och modern, extensions på modern'],
            ['2016 Feature Pack 2', 'v1.0–v1.1', 'Bara webbdelar på classic pages']]],
          ['p', 'För 2019 säger Microsoft att du ska bygga med SPFx v1.4.1. För 2016 är det v1.1.0. Om samma webbdel ska fungera i både 2016 och Online måste du använda v1.1.0 som bas.'],
          ['tip', 'Om Subscription Edition: Microsofts artikel säger att SE har samma krav som 2019 (v1.4.1), medan kompatibilitetstabellen anger v1.0–v1.5. Kolla vilken feature update er server har innan du väljer högre än 1.4.1.'],
        ],
        quiz: [
          { id: 'diff-1-1', q: 'Vilken SPFx-version ska du bygga med för SharePoint Server 2019?', a: ['v1.1.0', 'v1.4.1', 'Senaste'], ok: 1, why: 'SharePoint Server 2019 stöder webbdelar och extensions byggda med SPFx v1.4.1.' },
          { id: 'diff-1-2', q: 'Vilken SPFx-version stöder SharePoint Server 2016 Feature Pack 2?', a: ['v1.1', 'v1.4.1', 'v1.5'], ok: 0, why: 'SharePoint Server 2016 FP2 stöder SPFx v1.1.0, och bara på classic pages.' },
          { id: 'diff-1-3', q: 'En webbdel ska fungera i både SharePoint 2016 och Online. Vilken version väljer du som bas?', a: ['Senaste SPFx', 'v1.4.1', 'v1.1.0'], ok: 2, why: 'Den lägsta gemensamma versionen gäller: 2016 klarar bara v1.1.0.' },
          { id: 'diff-1-4', q: 'Var kan du använda SPFx-extensions (t.ex. application customizers)?', a: ['Bara i Online', 'I 2019, SE och Online, på modern pages', 'Även på classic pages i 2016'], ok: 1, why: 'Extensions kräver modern pages och stöds i 2019, Subscription Edition och Online. 2016 stöder bara webbdelar på classic pages.' },
        ],
      },
      {
        id: 'diff-2', title: 'Verktyg och Node-versioner',
        body: [
          ['p', 'Varje SPFx-version kräver vissa versioner av Node.js, TypeScript och React. Gamla SPFx-versioner kräver gamla verktyg – därför behöver du ofta flera Node-versioner på samma dator.'],
          ['table', [['SPFx', 'Node.js', 'TypeScript', 'React'],
            ['1.1.0 (2016)', 'v6', '2.4', '15'],
            ['1.4.1 (2019)', 'v6, v8', '2.4', '15'],
            ['1.5.1', 'v6, v8', '2.4', '15'],
            ['1.21.1', 'v22', '5.3', '17.0.1'],
            ['1.24 (Online)', 'v22, v24, v26', '2.9–5.8', '18.3.1']]],
          ['p', 'On‑prem-versionerna använder den gamla verktygskedjan med gulp. Online med SPFx 1.22 och senare använder Heft.'],
          ['p', 'Yeoman-generatorn för SPFx stöder från och med v1.13.0 bara projekt för SharePoint Online. För on‑prem använder du en äldre generator: Microsoft anger v1.10.0 för 2019 och v1.6.0 för 2016.'],
          ['tip', 'Använd en Node version manager (t.ex. nvm, fnm eller nvs) så att du kan byta mellan Node 8 för 2019-projekt och Node 26 för Online-projekt.'],
        ],
        quiz: [
          { id: 'diff-2-1', q: 'Vilken Node-version rekommenderar Microsoft för SPFx v1.4.1 (SharePoint 2019)?', a: ['Node.js v8.17.0', 'Node.js v22', 'Node.js v26'], ok: 0, why: 'Guiden för 2019 och SE säger att du ska installera Node.js v8.17.0.' },
          { id: 'diff-2-2', q: 'Varför fungerar inte den senaste SPFx-generatorn för on‑prem?', a: ['Den kräver Heft-licens', 'Från v1.13.0 stöder den bara SharePoint Online', 'Den fungerar bara på Mac'], ok: 1, why: 'Generatorn stöder från v1.13.0 bara Online-projekt. För on‑prem används t.ex. v1.10.0 (2019).' },
          { id: 'diff-2-3', q: 'Vilken TypeScript-version använder SPFx v1.4.1?', a: ['5.3', '4.5', '2.4'], ok: 2, why: 'SPFx 1.0–1.6 använder TypeScript 2.4. Det påverkar vilken syntax du kan skriva.' },
          { id: 'diff-2-4', q: 'Vilken React-version följer med SPFx 1.24?', a: ['15', '17.0.1', '18.3.1'], ok: 2, why: 'Enligt kompatibilitetstabellen använder SPFx 1.24 React 18.3.1.' },
        ],
      },
      {
        id: 'diff-3', title: 'Det som bara finns i Online',
        body: [
          ['p', 'Eftersom on‑prem stannar på SPFx 1.5 eller lägre saknas allt som kom i senare versioner. Några exempel på sådant som bara finns i Online:'],
          ['list', [
            'Microsoft Graph från webbdelen (MSGraphClient kom i SPFx 1.6).',
            'Webbdelar som Teams-flikar (kom i SPFx 1.8).',
            'Adaptive Card Extensions för Viva Connections (kom i SPFx 1.13).',
            'Den hostade workbenchen och felsökning direkt mot en modern sida i tenant.',
            'Nyare TypeScript och React, och den nya verktygskedjan Heft.',
          ]],
          ['p', 'Det som fungerar på båda är grunderna: webbdelar, property pane, och anrop till SharePoints REST-API via SPHttpClient.'],
          ['tip', 'Bygger du för on‑prem: läs dokumentation och exempel för rätt SPFx-version. Många exempel på nätet förutsätter senaste versionen.'],
        ],
        quiz: [
          { id: 'diff-3-1', q: 'Kan en webbdel on‑prem anropa Microsoft Graph med MSGraphClient?', a: ['Ja, i alla versioner', 'Nej – MSGraphClient kom i SPFx 1.6, och on‑prem stannar på 1.5 eller lägre', 'Bara i SharePoint 2016'], ok: 1, why: 'MSGraphClient kom i SPFx 1.6. On‑prem stöder högst v1.5 (SE), så Graph-klienten finns inte där.' },
          { id: 'diff-3-2', q: 'Vilket fungerar både on‑prem och i Online?', a: ['Adaptive Card Extensions', 'SharePoints REST-API via SPHttpClient', 'Teams-flikar'], ok: 1, why: 'SPHttpClient och REST-API:t mot listor och bibliotek finns i alla SPFx-versioner.' },
          { id: 'diff-3-3', q: 'Du hittar ett bra exempel på nätet som använder Heft. Kan du använda det i ett 2019-projekt?', a: ['Ja, direkt', 'Nej, 2019-projekt använder gulp och SPFx 1.4.1', 'Ja, om du byter till Node 26'], ok: 1, why: 'Heft kom i SPFx 1.22. Ett 2019-projekt bygger med gulp och SPFx 1.4.1.' },
        ],
      },
    ],
  },
  {
    id: 'onprem', title: 'Kom igång on‑prem (gulp)', icon: '🖥️',
    lessons: [
      {
        id: 'op-1', title: 'Sätt upp miljön för 2019',
        body: [
          ['p', 'För SharePoint Server 2019 och Subscription Edition bygger du med SPFx v1.4.1 och den gamla gulp-baserade verktygskedjan. Så här ser Microsofts instruktion ut:'],
          ['list', ['Installera Node.js v8.17.0 (helst via en Node version manager).', 'Installera de globala verktygen i rätt versioner:']],
          ['code', 'npm install gulp-cli@2.3.0 --global\nnpm install yo@2.0.6 --global\nnpm install @microsoft/generator-sharepoint@1.10.0 --global'],
          ['p', 'För SharePoint 2016 (SPFx v1.1) är det i stället Node.js v6.17.1, yo@2.0.0 och generatorn @microsoft/generator-sharepoint@1.6.0.'],
          ['p', 'Du behöver internet för att hämta npm-paketen. Saknar utvecklingsdatorn internet går det att sätta upp ett eget npm-register internt, men det är mycket arbete.'],
          ['tip', 'Microsoft skriver att v1.4.1 kan fås att fungera med Node 12, 14 och 16 med några ändringar (graceful-fs v4+ och sass i stället för node-sass). Börja med Node 8 – det är det som stöds.'],
        ],
        quiz: [
          { id: 'op-1-1', q: 'Vilken generatorversion anger Microsoft för SharePoint 2019?', a: ['@microsoft/generator-sharepoint@latest', '@microsoft/generator-sharepoint@1.10.0', '@microsoft/generator-sharepoint@1.6.0'], ok: 1, why: 'För 2019 och SE: generator 1.10.0. (1.6.0 är för 2016.)' },
          { id: 'op-1-2', q: 'Vilket paket installerar du globalt för att köra gulp-kommandon?', a: ['gulp-cli', '@rushstack/heft', 'typescript'], ok: 0, why: 'gulp-cli installeras globalt (Microsoft anger gulp-cli@2.3.0) och kör projektets gulp-uppgifter.' },
          { id: 'op-1-3', q: 'Vilken Node-version anger Microsoft för SharePoint 2016 (SPFx v1.1)?', a: ['v8.17.0', 'v6.17.1', 'v14'], ok: 1, why: 'Guiden för 2016 säger Node.js v6.17.1.' },
        ],
      },
      {
        id: 'op-2', title: 'Skapa projektet',
        body: [
          ['p', 'Skapa en ny mapp och kör Yeoman-generatorn i den:'],
          ['code', 'mkdir min-webbdel\ncd min-webbdel\nyo @microsoft/sharepoint'],
          ['p', 'Generatorn ställer frågor: lösningens namn, vilken målmiljö (baseline) du vill bygga för, om det är en webbdel eller extension, namn och om du vill använda React. Välj målmiljön för SharePoint 2019 när du bygger för 2019 eller SE – då används SPFx v1.4.1-paketen.'],
          ['h', 'Projektets viktigaste filer'],
          ['list', [
            '.yo-rc.json – vilken generatorversion och målmiljö projektet skapades med.',
            'package.json – paketen och deras versioner.',
            'config/package-solution.json – lösningens namn, id och version.',
            'src/webparts/… – koden för webbdelen och dess manifest.json.',
          ]],
          ['tip', 'Lås versionerna med npm shrinkwrap eller package-lock, så att samma versioner installeras på alla datorer och i byggservern.'],
        ],
        quiz: [
          { id: 'op-2-1', q: 'Vilket kommando startar SPFx-generatorn?', a: ['npm init sharepoint', 'yo @microsoft/sharepoint', 'gulp new'], ok: 1, why: 'yo @microsoft/sharepoint kör Yeoman-generatorn för SPFx.' },
          { id: 'op-2-2', q: 'I vilken fil står vilken generatorversion projektet skapades med?', a: ['.yo-rc.json', 'tsconfig.json', 'manifest.json'], ok: 0, why: '.yo-rc.json sparar generatorns version och valen du gjorde.' },
          { id: 'op-2-3', q: 'Var ställer du in lösningens namn och version?', a: ['src/index.ts', 'config/package-solution.json', 'gulpfile.js'], ok: 1, why: 'config/package-solution.json beskriver lösningspaketet (.sppkg).' },
        ],
      },
      {
        id: 'op-3', title: 'gulp: testa, bygga, paketera',
        body: [
          ['p', 'I den gamla verktygskedjan körs allt med gulp-uppgifter i projektmappen:'],
          ['code', 'gulp trust-dev-cert        # lita på utvecklingscertifikatet (en gång)\ngulp serve                 # starta lokal webbserver och workbench\ngulp bundle --ship         # bygg för produktion\ngulp package-solution --ship   # skapa .sppkg'],
          ['p', 'gulp serve startar en lokal webbserver med HTTPS. Den använder ett självsignerat certifikat, därför behöver du gulp trust-dev-cert första gången.'],
          ['p', 'Paketet hamnar i sharepoint/solution/. Ladda upp det i App Catalog och lägg sedan till appen på webbplatsen.'],
          ['tip', 'I SharePoint 2016 stöds inte inställningen includeClientSideAssets – där måste JavaScript-filerna läggas på en egen plats (t.ex. ett bibliotek eller CDN) och inte i paketet.'],
        ],
        quiz: [
          { id: 'op-3-1', q: 'Vilket kommando skapar .sppkg-filen i ett gulp-projekt?', a: ['gulp serve', 'gulp package-solution --ship', 'npm run build'], ok: 1, why: 'gulp package-solution --ship paketerar lösningen. Kör gulp bundle --ship först.' },
          { id: 'op-3-2', q: 'Varför kör man gulp trust-dev-cert?', a: ['För att signera paketet', 'För att webbläsaren ska lita på den lokala HTTPS-servern', 'För att logga in i SharePoint'], ok: 1, why: 'Den lokala servern använder ett självsignerat certifikat som datorn måste lita på.' },
          { id: 'op-3-3', q: 'Vad gör flaggan --ship i gulp?', a: ['Bygger för produktion', 'Laddar upp till App Catalog', 'Skickar paketet med e-post'], ok: 0, why: '--ship ger en produktionsbyggnad (minifierad, utan felsökningsläge). I Heft heter det --production.' },
          { id: 'op-3-4', q: 'Vilken inställning stöds inte i SharePoint 2016?', a: ['includeClientSideAssets', 'manifest.json', 'package-solution.json'], ok: 0, why: 'includeClientSideAssets (tillgångar i paketet) kom i v1.4 och stöds inte av 2016.' },
        ],
      },
    ],
  },
  {
    id: 'online', title: 'Kom igång Online (Heft)', icon: '☁️',
    lessons: [
      {
        id: 'on-1', title: 'Sätt upp miljön för Online',
        body: [
          ['p', 'För SharePoint Online använder du senaste SPFx. Med SPFx 1.24 rekommenderar Microsoft Node.js 26 LTS. Node 22 (22.14.0 eller senare) och Node 24 stöds också.'],
          ['code', 'node --version\nnpm install @rushstack/heft yo @microsoft/generator-sharepoint@latest --global'],
          ['p', 'Heft behöver tekniskt inte installeras globalt, men det gör det enklare att köra heft-kommandon. Varje projekt har också sin egen Heft-installation.'],
          ['p', 'Lita sedan på utvecklingscertifikatet (i ett projekt, efter npm install):'],
          ['code', 'heft trust-dev-cert'],
          ['tip', 'Att en ny Node-version finns betyder inte att SPFx stöder den. Kolla kompatibilitetstabellen innan du uppgraderar Node.'],
        ],
        quiz: [
          { id: 'on-1-1', q: 'Vilken Node-version rekommenderar Microsoft för en ny SPFx 1.24-miljö?', a: ['Node.js 8', 'Node.js 26 LTS', 'Node.js 18'], ok: 1, why: 'Guiden för SPFx 1.24 rekommenderar Node.js 26 LTS (22 och 24 stöds också).' },
          { id: 'on-1-2', q: 'Vilket kommando litar på utvecklingscertifikatet i ett Heft-projekt?', a: ['gulp trust-dev-cert', 'heft trust-dev-cert', 'npm run cert'], ok: 1, why: 'I Heft-projekt finns trust-dev-cert som ett heft-kommando.' },
          { id: 'on-1-3', q: 'Node 27 har precis kommit. Kan du använda den med SPFx 1.24?', a: ['Ja, nyare är alltid bättre', 'Inte förrän kompatibilitetstabellen säger att den stöds', 'Ja, men bara på Mac'], ok: 1, why: 'SPFx stöds bara på de Node-versioner som står i kompatibilitetstabellen.' },
        ],
      },
      {
        id: 'on-2', title: 'Skapa, testa och bygga',
        body: [
          ['p', 'Projektet skapas på samma sätt som förut, med yo @microsoft/sharepoint. Skillnaden är skripten i package.json, som nu kör Heft:'],
          ['code', 'npm run start   # = heft start --clean\nnpm run build   # = heft test --clean --production && heft package-solution --production'],
          ['p', 'Under testningen öppnar du en riktig modern sida i din tenant. Sätt initialPage i config/serve.json till din testsida. Platshållaren {tenantDomain} byts ut mot värdet i en miljövariabel på din dator.'],
          ['code', '{\n  "initialPage": "https://{tenantDomain}/sites/dev/SitePages/Test.aspx"\n}'],
          ['p', 'npm run build ger produktionspaketet (.sppkg) som du laddar upp i tenantens App Catalog.'],
          ['tip', 'Heft har inga separata kommandon för build och bundle som gulp hade, och gulp-flaggan --ship heter --production.'],
        ],
        quiz: [
          { id: 'on-2-1', q: 'Vad kör npm run start i ett SPFx 1.24-projekt?', a: ['gulp serve', 'heft start --clean', 'webpack serve'], ok: 1, why: 'start-skriptet i package.json kör heft start --clean.' },
          { id: 'on-2-2', q: 'Vad heter gulp-flaggan --ship i Heft?', a: ['--release', '--production', '--prod'], ok: 1, why: 'I Heft används --production i stället för --ship.' },
          { id: 'on-2-3', q: 'Var ställer du in vilken sida som öppnas när du testar?', a: ['initialPage i config/serve.json', 'package-solution.json', '.yo-rc.json'], ok: 0, why: 'initialPage i config/serve.json, gärna med platshållaren {tenantDomain}.' },
        ],
      },
      {
        id: 'on-3', title: 'Från gulp till Heft – varför?',
        body: [
          ['p', 'Före SPFx 1.22 byggdes alla projekt med en egen gulp-baserad verktygskedja (gulp-core-build) som Microsoft gjort just för SPFx. Den var svår att anpassa och utveckla vidare.'],
          ['p', 'Heft kommer från Rush Stack. Det är en konfigurationsstyrd verktygskedja som kör TypeScript, ESLint, Jest och webpack. Microsoft använder samma verktyg internt.'],
          ['list', [
            'SPFx 1.22: nya projekt använder Heft. Gulp fanns kvar som övergång med --use-gulp.',
            'SPFx 1.23: övergången fortsatte, med stöd för befintliga gulp-projekt.',
            'SPFx 1.24: gulp-verktygskedjan stöds inte längre. Projekt ska flyttas till Heft när de uppgraderas.',
          ]],
          ['p', 'Konfiguration: heft.json beskriver bygguppgifterna. En rig (SPFx-riggen) innehåller standardinställningarna, så att projektet bara behöver ändra det som skiljer. config/config.json med bundles, externals och localizedResources finns kvar.'],
          ['p', 'Anpassningar i gulpfile.js flyttas till Heft-plugins. Ändringar i webpack görs med Webpack Patch-pluginet, och det finns även ett sätt att få ut en egen webpack.config.js.'],
          ['tip', 'Att bara höja paketversionerna flyttar inte ett projekt till Heft. Migreringen är flera steg – följ Microsofts migreringsguide.'],
        ],
        quiz: [
          { id: 'on-3-1', q: 'I vilken SPFx-version blev Heft standard för nya projekt?', a: ['1.18', '1.22', '1.24'], ok: 1, why: 'SPFx 1.22 bytte till Heft för nya projekt.' },
          { id: 'on-3-2', q: 'Från vilken version stöds inte gulp-verktygskedjan längre?', a: ['1.22', '1.23', '1.24'], ok: 2, why: 'Från SPFx 1.24 stöds inte gulp-verktygskedjan.' },
          { id: 'on-3-3', q: 'Var hamnar anpassningar som förut låg i gulpfile.js?', a: ['I Heft-plugins och konfiguration', 'I package-solution.json', 'De behövs inte längre'], ok: 0, why: 'Egna gulp-uppgifter flyttas till Heft-plugins; webpack-ändringar via Webpack Patch-pluginet.' },
          { id: 'on-3-4', q: 'Räcker det att höja SPFx-paketen till 1.24 för att byta till Heft?', a: ['Ja', 'Nej, migreringen är flera steg', 'Ja, om du kör npm install två gånger'], ok: 1, why: 'Att uppdatera versionerna flyttar inte verktygskedjan. Följ migreringsguiden.' },
        ],
      },
    ],
  },
  {
    id: 'ts', title: 'TypeScript för SPFx', icon: '🔷',
    lessons: [
      {
        id: 'ts-1', title: 'Typer och interface',
        body: [
          ['p', 'TypeScript är JavaScript med typer. Typerna kontrolleras när koden byggs och försvinner sedan – i webbläsaren körs vanlig JavaScript.'],
          ['code', 'let title: string = \'Uppgifter\';\nlet count: number = 3;\nlet done: boolean = false;\nlet tags: string[] = [\'sp\', \'spfx\'];'],
          ['p', 'Ett interface beskriver hur ett objekt ska se ut. I SPFx har varje webbdel ett interface för sina inställningar (properties):'],
          ['code', 'export interface IHelloWorldWebPartProps {\n  description: string;\n  listName?: string;   // ? = valfri\n}'],
          ['tip', 'Konventionen i SPFx är att interface börjar med I, t.ex. IHelloWorldProps.'],
        ],
        quiz: [
          { id: 'ts-1-1', q: 'Vad händer med typerna när TypeScript byggs?', a: ['De skickas med till webbläsaren', 'De kontrolleras och tas sedan bort', 'De blir kommentarer'], ok: 1, why: 'TypeScript kompileras till vanlig JavaScript; typerna finns bara under bygget.' },
          { id: 'ts-1-2', q: 'Vad betyder frågetecknet?', code: 'interface IProps {\n  listName?: string;\n}', a: ['listName kan vara null', 'listName är valfri', 'listName är en fråga till användaren'], ok: 1, why: 'listName?: betyder att egenskapen får saknas (den är valfri).' },
          { id: 'ts-1-3', q: 'Vad ger felet vid bygget?', code: 'let count: number = 3;\ncount = \'tre\';', a: ['Ingenting', 'Ett typfel: string kan inte tilldelas number', 'Ett fel först i webbläsaren'], ok: 1, why: 'TypeScript hittar felet när koden byggs, innan den körs.' },
        ],
      },
      {
        id: 'ts-2', title: 'Async, Promise och generics',
        body: [
          ['p', 'Anrop mot SharePoint tar tid och returnerar ett Promise. Med async och await skriver du koden som om den vore rak:'],
          ['code', 'interface ITask { Title: string; }\n\nprivate async getTasks(): Promise<ITask[]> {\n  const res = await this.context.spHttpClient.get(url, SPHttpClient.configurations.v1);\n  const json = await res.json();\n  return json.value as ITask[];\n}'],
          ['p', 'Promise<ITask[]> är en generic: Promise säger att svaret kommer senare, och typen inom <> säger vad det blir. Samma sak med Array<string> (= string[]).'],
          ['tip', 'async/await fungerar redan i TypeScript 2.4, så du kan använda det även i on‑prem-projekt.'],
        ],
        quiz: [
          { id: 'ts-2-1', q: 'Vad betyder Promise<ITask[]>?', a: ['En lista med Promises', 'Ett svar som kommer senare och blir en lista med ITask', 'En funktion som tar ITask'], ok: 1, why: 'Promise<T> är ett framtida värde av typen T – här en lista med ITask.' },
          { id: 'ts-2-2', q: 'Vad krävs för att använda await i en funktion?', a: ['Att funktionen är async', 'Att den returnerar void', 'Att den heter get…'], ok: 0, why: 'await kan bara användas i en async-funktion (eller på toppnivå i moduler i nyare miljöer).' },
          { id: 'ts-2-3', q: 'Vad är string[] samma sak som?', a: ['Array<string>', 'Promise<string>', 'string | null'], ok: 0, why: 'string[] och Array<string> är två sätt att skriva samma typ.' },
        ],
      },
      {
        id: 'ts-3', title: 'TypeScript-version spelar roll',
        body: [
          ['p', 'On‑prem-projekt (SPFx 1.0–1.6) använder TypeScript 2.4. Det betyder att nyare syntax inte fungerar där. Några exempel:'],
          ['table', [['Syntax', 'Kom i TypeScript'],
            ['unknown', '3.0'],
            ['as const', '3.4'],
            ['?. (optional chaining)', '3.7'],
            ['?? (nullish coalescing)', '3.7']]],
          ['code', '// Fungerar inte i ett 2019-projekt (TypeScript 2.4):\nconst name = user?.displayName ?? \'Okänd\';\n\n// Fungerar överallt:\nconst name = (user && user.displayName) || \'Okänd\';'],
          ['tip', 'Får du konstiga syntaxfel i ett on‑prem-projekt med kod från nätet: kolla om koden använder syntax som kom efter TypeScript 2.4.'],
        ],
        quiz: [
          { id: 'ts-3-1', q: 'Fungerar den här raden i ett SharePoint 2019-projekt?', code: 'const t = item?.Title;', a: ['Ja', 'Nej – optional chaining kom i TypeScript 3.7, projektet har 2.4', 'Bara i React-webbdelar'], ok: 1, why: 'SPFx 1.4.1 använder TypeScript 2.4. ?. kom i 3.7.' },
          { id: 'ts-3-2', q: 'Vilken TypeScript-version använder on‑prem-projekt?', a: ['2.4', '3.9', '5.3'], ok: 0, why: 'SPFx 1.0–1.6 använder TypeScript 2.4.' },
          { id: 'ts-3-3', q: 'Hur skriver du "använd displayName, annars Okänd" så att det fungerar i TypeScript 2.4?', a: ['user?.displayName ?? \'Okänd\'', '(user && user.displayName) || \'Okänd\'', 'user!.displayName'], ok: 1, why: '&& och || finns i all JavaScript och fungerar därför i alla versioner.' },
        ],
      },
      {
        id: 'ts-4', title: 'Uttryck du ser i SPFx-kod',
        body: [
          ['p', 'Några uttryck dyker upp i nästan varje webbdel. De kommer från JavaScript, men det är lätt att ta fel på detaljerna.'],
          ['h', '?? mot ||'],
          ['code', "const pageSize = props.pageSize ?? 10;   // bara null/undefined → 10\nconst title = props.title || 'Utan titel'; // även '' och 0 → reserv"],
          ['p', '?? (nullish coalescing) byter bara ut null och undefined. || byter ut alla falsy värden: 0, \'\', false, null och undefined. Vill du att 0 ska gälla som ett riktigt värde, använd ??.'],
          ['h', 'Spread – den sista vinner'],
          ['code', 'const settings = { ...defaults, ...this.properties };'],
          ['p', 'Spread kopierar egenskaperna från vänster till höger. Finns samma egenskap flera gånger vinner den som kommer sist – här webbdelens inställningar över standardvärdena.'],
          ['h', 'filter, map, reduce'],
          ['code', 'const sum = items\n  .filter((i) => i.Status === \'Klar\')\n  .map((i) => i.Hours)\n  .reduce((s, h) => s + h, 0);'],
          ['p', 'filter behåller de element där villkoret är sant, map gör om varje element och reduce slår ihop allt till ett värde (startvärdet 0 är andra argumentet).'],
          ['h', 'Samma sak på flera sätt'],
          ['code', "// De här tre gör samma sak:\nif (count > 10) { label = 'många'; } else { label = 'få'; }\nlabel = count > 10 ? 'många' : 'få';\nlabel = 'få'; if (count > 10) label = 'många';"],
          ['p', 'I kodgranskning och felsökning måste du ofta avgöra om två skrivsätt verkligen gör samma sak. Kolla gränsfallen: exakt på gränsen (> mot >=), 0 och tom text (|| mot ??), null mot undefined och tomma listor.'],
          ['tip', '?? och ?. kom i TypeScript 3.7. I on‑prem-projekt (TypeScript 2.4) skriver du (a && a.b) || reserv i stället.'],
        ],
        quiz: [
          { id: 'ts-4-1', q: 'Vad blir pageSize om props.pageSize är 0?', code: 'const pageSize = props.pageSize ?? 10;', a: ['0', '10', 'undefined'], ok: 0, why: '?? byter bara ut null och undefined – 0 behålls.' },
          { id: 'ts-4-2', q: 'Vilket värde vinner för title?', code: "const a = { title: 'A' };\nconst b = { title: 'B' };\nconst c = { ...b, ...a };", a: ["'A'", "'B'", 'Båda, som en lista'], ok: 0, why: 'Den som sprids sist vinner – här a.' },
          { id: 'ts-4-3', q: 'Vad gör reduce((s, n) => s + n, 0)?', a: ['Summerar talen med 0 som start', 'Tar bort nollor', 'Sorterar talen'], ok: 0, why: 'reduce slår ihop elementen; 0 är startvärdet för summan.' },
          { id: 'ts-4-4', q: 'Vilka är sanna för exakt samma värden av x (ett tal, null eller undefined)? Markera alla.', code: 'if (x != null) { … }', a: ['x !== null && x !== undefined', 'x !== undefined', 'typeof x === \'number\'', 'x'], ok: [0, 2], why: '!= null fångar både null och undefined. Om x bara kan vara ett tal, null eller undefined är typeof x === \'number\' samma sak. x !== undefined släpper igenom null, och x är falskt för 0.' },
        ],
      },
    ],
  },
  {
    id: 'wp', title: 'Bygga webbdelar', icon: '🧩',
    lessons: [
      {
        id: 'wp-1', title: 'Webbdelens delar',
        body: [
          ['p', 'En webbdel är en klass som ärver från BaseClientSideWebPart. Typen inom <> är webbdelens inställningar:'],
          ['code', 'export default class HelloWorldWebPart extends BaseClientSideWebPart<IHelloWorldWebPartProps> {\n  public render(): void {\n    this.domElement.textContent = this.properties.description;\n  }\n\n  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {\n    return { pages: [ /* fält i property pane */ ] };\n  }\n}'],
          ['list', [
            'render() – ritar webbdelen i this.domElement.',
            'this.properties – inställningarna som användaren ändrar i property pane.',
            'getPropertyPaneConfiguration() – vilka fält som visas i property pane.',
            'this.context – sidans och webbplatsens information, och klienter som spHttpClient.',
            'manifest.json – webbdelens id (GUID), namn och standardinställningar.',
          ]],
          ['tip', 'Ändra aldrig id i manifest.json när webbdelen redan används – då hittar inte sidorna den längre.'],
        ],
        quiz: [
          { id: 'wp-1-1', q: 'Vilken klass ärver en SPFx-webbdel från?', a: ['React.Component', 'BaseClientSideWebPart', 'SPHttpClient'], ok: 1, why: 'Webbdelar ärver från BaseClientSideWebPart<IProps>.' },
          { id: 'wp-1-2', q: 'Var finns inställningarna som användaren ändrar i property pane?', a: ['this.context', 'this.properties', 'this.domElement'], ok: 1, why: 'this.properties innehåller webbdelens inställningar.' },
          { id: 'wp-1-3', q: 'Var står webbdelens id?', a: ['package.json', 'manifest.json', 'serve.json'], ok: 1, why: 'manifest.json innehåller webbdelens id (GUID).' },
        ],
      },
      {
        id: 'wp-2', title: 'Läsa en lista med REST',
        body: [
          ['p', 'SPHttpClient anropar SharePoints REST-API. Det fungerar i alla SPFx-versioner, både on‑prem och Online:'],
          ['code', 'const url = `${this.context.pageContext.web.absoluteUrl}/_api/web/lists/getbytitle(\'Uppgifter\')/items?$select=Title,Id`;\nconst res = await this.context.spHttpClient.get(url, SPHttpClient.configurations.v1);\nconst json = await res.json();\nconst items = json.value;'],
          ['list', [
            'pageContext.web.absoluteUrl – adressen till webbplatsen där sidan ligger.',
            '/_api/web/lists/getbytitle(…)/items – raderna i listan.',
            '$select – hämta bara de kolumner du behöver (snabbare).',
            'SPHttpClient.configurations.v1 – standardinställningen för anropet.',
          ]],
          ['tip', 'Använd interna kolumnnamn (t.ex. Title) i $select, inte visningsnamnet som syns i listan.'],
        ],
        quiz: [
          { id: 'wp-2-1', q: 'Var finns adressen till webbplatsen sidan ligger på?', a: ['this.context.pageContext.web.absoluteUrl', 'window.location.host', 'this.properties.url'], ok: 0, why: 'pageContext.web.absoluteUrl ger webbplatsens fullständiga adress.' },
          { id: 'wp-2-2', q: 'Vad gör $select i REST-anropet?', a: ['Sorterar raderna', 'Väljer vilka kolumner som hämtas', 'Väljer vilken lista'], ok: 1, why: '$select begränsar svaret till de kolumner du anger.' },
          { id: 'wp-2-3', q: 'Fungerar SPHttpClient i SharePoint 2019?', a: ['Ja, i alla SPFx-versioner', 'Nej, bara i Online', 'Bara med Heft'], ok: 0, why: 'SPHttpClient och REST-API:t finns i alla versioner av SPFx.' },
        ],
      },
      {
        id: 'wp-3', title: 'Microsoft Graph (Online)',
        body: [
          ['p', 'I Online kan webbdelen anropa Microsoft Graph, t.ex. för att läsa användarens profil eller kalender. Klienten hämtas från this.context:'],
          ['code', 'const client = await this.context.msGraphClientFactory.getClient(\'3\');\nconst me = await client.api(\'/me\').get();'],
          ['p', 'Webbdelen måste begära behörigheter (t.ex. User.Read) i config/package-solution.json under webApiPermissionRequests. En administratör godkänner dem i admincentret efter att paketet har laddats upp.'],
          ['code', '"webApiPermissionRequests": [\n  { "resource": "Microsoft Graph", "scope": "User.Read" }\n]'],
          ['tip', 'Graph finns inte on‑prem. Där får du hålla dig till SharePoints REST-API.'],
        ],
        quiz: [
          { id: 'wp-3-1', q: 'Var begär webbdelen behörigheter till Graph?', a: ['manifest.json', 'webApiPermissionRequests i package-solution.json', 'serve.json'], ok: 1, why: 'Behörigheterna begärs i package-solution.json och godkänns av en administratör.' },
          { id: 'wp-3-2', q: 'Vem godkänner Graph-behörigheterna?', a: ['Användaren när webbdelen läggs till', 'En administratör i admincentret', 'Ingen, de gäller direkt'], ok: 1, why: 'Behörighetsbegäran godkänns av en administratör efter att paketet laddats upp.' },
          { id: 'wp-3-3', q: 'Du bygger för SharePoint 2019 och behöver användarens namn. Vad använder du?', a: ['msGraphClientFactory', 'SharePoints REST-API eller pageContext', 'Teams SDK'], ok: 1, why: 'Graph finns inte on‑prem. pageContext.user och REST-API:t finns där.' },
        ],
      },
    ],
  },
  {
    id: 'err', title: 'Vanliga fel', icon: '🛠️',
    lessons: [
      {
        id: 'err-1', title: 'Fel Node-version',
        body: [
          ['p', 'Det vanligaste felet: projektet byggs med fel Node-version. Kolla alltid först:'],
          ['code', 'node --version'],
          ['list', [
            'gulp v3 fungerar inte med Node 12 och senare – gamla on‑prem-projekt kraschar då direkt.',
            'node-sass v4 stöder bara Node 14 och lägre.',
            'Nya SPFx-versioner kräver nya Node-versioner (t.ex. Node 22 eller senare för SPFx 1.24).',
          ]],
          ['p', 'Lösningen är en Node version manager: välj rätt version per projekt. Med nvm skriver du t.ex. nvm use 8 i ett 2019-projekt.'],
          ['tip', 'Skriv vilken Node-version projektet kräver i README eller i en .nvmrc-fil, så att alla i teamet använder samma.'],
        ],
        quiz: [
          { id: 'err-1-1', q: 'Ett 2019-projekt kraschar direkt när du kör gulp med Node 22. Varför?', a: ['gulp v3 fungerar inte med Node 12 och senare', 'Heft saknas', 'Fel webbläsare'], ok: 0, why: 'SPFx 1.4.1 använder gulp v3, som inte fungerar med Node 12+. Byt till Node 8.' },
          { id: 'err-1-2', q: 'Vilket verktyg låter dig ha flera Node-versioner?', a: ['En Node version manager (nvm, fnm, nvs)', 'npm shrinkwrap', 'gulp-cli'], ok: 0, why: 'En version manager byter Node-version per projekt.' },
          { id: 'err-1-3', q: 'Vilken Node-version stöder node-sass v4 som högst?', a: ['Node 14', 'Node 18', 'Node 22'], ok: 0, why: 'node-sass v4 stöder bara Node 14 och lägre.' },
        ],
      },
      {
        id: 'err-2', title: 'Certifikat och lokal server',
        body: [
          ['p', 'Den lokala servern använder HTTPS med ett självsignerat certifikat. Litar inte datorn på det får du certifikatfel och webbdelen laddas inte.'],
          ['list', [
            'Kör trust-dev-cert igen (gulp trust-dev-cert eller heft trust-dev-cert).',
            'Fungerar det inte: ta bort den sparade certifikatmappen i hemkatalogen och kör kommandot igen.',
            'Om företagets regler stoppar certifikatet får du lägga in det i betrodda rotcertifikat manuellt, eller be IT om hjälp.',
          ]],
          ['h', 'SharePoint 2016 och Node 8'],
          ['p', 'SPFx v1.1 skrevs för HTTP 1. Node 8 använder HTTP 2 som standard, vilket stör den lokala servern. Microsoft anger att du kan tvinga HTTP 1 med miljövariabeln NODE_NO_HTTP2=1 (den finns bara i Node 8). Enklast är att använda Node 6 för 2016.'],
          ['code', 'set NODE_NO_HTTP2=1   (Windows)\nexport NODE_NO_HTTP2=1   (Mac/Linux)'],
        ],
        quiz: [
          { id: 'err-2-1', q: 'Webbdelen laddas inte och webbläsaren varnar för certifikatet. Vad provar du först?', a: ['trust-dev-cert', 'Installera om SharePoint', 'Byta till classic pages'], ok: 0, why: 'trust-dev-cert gör att datorn litar på det lokala certifikatet.' },
          { id: 'err-2-2', q: 'Vad gör NODE_NO_HTTP2=1?', a: ['Tvingar Node 8 att använda HTTP 1', 'Stänger av HTTPS', 'Gör bygget snabbare'], ok: 0, why: 'SPFx v1.1 kräver HTTP 1; variabeln finns bara i Node 8.' },
          { id: 'err-2-3', q: 'Vilken SPFx-version påverkas av HTTP 2-problemet?', a: ['v1.1 (SharePoint 2016)', 'v1.24', 'Alla versioner'], ok: 0, why: 'SPFx v1.1 skrevs för HTTP 1. Senare versioner har uppdaterats.' },
        ],
      },
      {
        id: 'err-3', title: 'Vilken version är projektet?',
        body: [
          ['p', 'Ärver du ett gammalt projekt måste du först ta reda på vilken SPFx-version det använder. Microsoft pekar ut fyra ställen:'],
          ['list', [
            '.yo-rc.json – generatorns version när projektet skapades.',
            'package.json – versionerna av @microsoft/sp-…-paketen.',
            'npm-shrinkwrap.json – exakta versioner, om projektet låser dem.',
            'node_modules/@microsoft/sp-webpart-base/package.json – fältet version är SPFx-versionen (efter npm install).',
          ]],
          ['p', 'Versionen bestämmer sedan allt annat: vilken SharePoint det kan köras på, vilken Node-version och vilken verktygskedja (gulp eller Heft).'],
          ['tip', 'Uppgradera inte ett on‑prem-projekt till en ny SPFx-version – servern klarar inte högre version än den stöder.'],
        ],
        quiz: [
          { id: 'err-3-1', q: 'Vilken fil säger vilken generatorversion projektet skapades med?', a: ['.yo-rc.json', 'tsconfig.json', 'heft.json'], ok: 0, why: '.yo-rc.json sparar generatorns version.' },
          { id: 'err-3-2', q: 'Kan du uppgradera ett SharePoint 2019-projekt till SPFx 1.24?', a: ['Ja, alltid', 'Nej, 2019 stöder högst v1.4.1', 'Ja, om du använder Heft'], ok: 1, why: 'Servern bestämmer: 2019 kör lösningar byggda med SPFx v1.4.1.' },
          { id: 'err-3-3', q: 'Var står den exakta SPFx-versionen efter npm install?', a: ['node_modules/@microsoft/sp-webpart-base/package.json', 'src/index.ts', 'sharepoint/solution'], ok: 0, why: 'Fältet version i sp-webpart-base:s package.json motsvarar SPFx-versionen.' },
        ],
      },
      {
        id: 'err-4', title: 'package.json: ^, ~ och exakta versioner',
        body: [
          ['p', 'I package.json står versionsintervall, inte bara versioner. npm install väljer den nyaste version som passar intervallet.'],
          ['table', [['Skrivs', 'Tillåter', 'Exempel för 3.4.1'],
            ['3.4.1', 'Bara exakt den versionen', '3.4.1'],
            ['~3.4.1', 'Nyare patch', '3.4.1 – 3.4.x'],
            ['^3.4.1', 'Nyare minor och patch', '3.4.1 – 3.x.x']]],
          ['p', 'En version är major.minor.patch. Major betyder ändringar som kan förstöra din kod, minor nya funktioner och patch rättningar.'],
          ['tip', 'Håll alla @microsoft/sp-…-paket på samma version – de är byggda för att fungera ihop. Uppgradera dem tillsammans, aldrig ett i taget.'],
          ['p', 'Vill du låsa exakt vad som installeras? Lockfilen (package-lock.json eller npm-shrinkwrap.json) sparar de versioner som faktiskt installerades.'],
        ],
        quiz: [
          { id: 'err-4-1', q: 'Vad tillåter ~2.1.0?', a: ['2.1.0 – 2.1.x', '2.1.0 – 2.x.x', 'Bara 2.1.0'], ok: 0, why: '~ tillåter nyare patch-versioner inom samma minor.' },
          { id: 'err-4-2', q: 'Kan ^1.4.1 installera 2.0.0?', a: ['Nej, ^ stannar inom samma major', 'Ja, ^ tar alltid nyaste', 'Bara med --force'], ok: 0, why: '^ tillåter nyare minor och patch, men aldrig en ny major.' },
          { id: 'err-4-3', q: 'Hur uppgraderar du SPFx-paketen?', a: ['Alla @microsoft/sp-…-paket till samma version samtidigt', 'Ett paket i taget', 'Bara sp-core-library'], ok: 0, why: 'SPFx-paketen hör ihop och ska ha samma version.' },
        ],
      },
    ],
  },
];
