// Genererade frågor (2026-12-24): varje generator bygger en ny fråga med nytt kodexempel varje gång (slumpade namn, tal och
// varianter), så att övning och prov inte går att lära sig utantill. Ren logik utan DOM – testas i tools/tests/gen.node.mjs
// (rätt svar räknas om oberoende i testerna; TypeScript-exemplen kontrollerades mot tsc när de skrevs).
// En generator: { id, title, ch: [kapitel], lesson, make(rnd, ch) → { q, code?, a: [...], ok, why, lesson? } }.
// Text på svenska med facktermer på engelska, ritas som data (data-no-tr) precis som kursen.

const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];
const int = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
function shuffle(rnd, a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Rätt svar först i listan in, sedan felaktiga; dubbletter tas bort. → { a, ok } med rätt svar på plats 0 (quizet blandar).
function opts(right, wrong, n = 4) {
  const a = [right];
  for (const w of wrong) if (a.length < n && !a.includes(w)) a.push(w);
  return { a, ok: 0 };
}
const lit = (v) => (typeof v === 'string' ? `'${v}'` : String(v));   // som värdet skrivs i koden

/* ---------- TypeScript ---------- */
const nullish = {
  id: 'g-nullish', title: '?? och ||', ch: ['ts'], lesson: 'ts-4',
  make(rnd) {
    const D = int(rnd, 5, 99), fn = pick(rnd, ['label', 'format', 'show', 'text']);
    const x = pick(rnd, [0, '', null, int(rnd, 1, 4), pick(rnd, ['SPFx', 'Lista', 'Ja'])]);
    const s = (v) => (v === null ? 'null' : String(v));
    const out = (a, b) => `"${s(a)} / ${s(b)}"`;
    const a = x ?? D, b = x || D;
    const r = opts(out(a, b), [out(x, x), out(D, D), out(x, D), out(D, x)]);
    const kind = x === null ? 'null' : x === 0 || x === '' ? 'falsy men inte null' : 'ett vanligt värde';
    return { q: `Vad returnerar ${fn}(${lit(x)})?`, code: `function ${fn}(value: number | string | null): string {\n  const a = value ?? ${D};\n  const b = value || ${D};\n  return \`\${a} / \${b}\`;\n}`,
      ...r, why: `value är ${lit(x)} – ${kind}. ?? byter bara ut null och undefined, || byter ut alla falsy värden (0, '', null, undefined, false). Därför blir a = ${lit(a)} och b = ${lit(b)}. (?? kräver TypeScript 3.7 – inte i on‑prem-projekt.)` };
  },
};
const arrays = {
  id: 'g-array', title: 'filter, map, reduce', ch: ['ts'], lesson: 'ts-4',
  make(rnd) {
    const T = int(rnd, 3, 8), K = pick(rnd, [2, 3, 10]), name = pick(rnd, ['scores', 'prices', 'counts', 'points']);
    const nums = shuffle(rnd, [T, int(rnd, T + 1, 12), int(rnd, T + 1, 12), int(rnd, 1, T - 1), int(rnd, 1, 12)]);
    const sum = (a) => a.reduce((s, n) => s + n, 0);
    const gt = nums.filter((n) => n > T), right = sum(gt) * K;
    const r = opts(String(right), [String(sum(nums.filter((n) => n >= T)) * K), String(sum(gt)), String(sum(nums) * K), String(gt.length), String(right + K), String(right - K)]);
    return { q: 'Vad blir result?', code: `const ${name} = [${nums.join(', ')}];\nconst result = ${name}\n  .filter((n) => n > ${T})\n  .map((n) => n * ${K})\n  .reduce((sum, n) => sum + n, 0);`,
      ...r, why: `filter behåller talen större än ${T} (${gt.join(', ') || 'inga'}) – ${T} själv är inte större än ${T}. map gångrar med ${K} och reduce summerar: ${right}.` };
  },
};
const spread = {
  id: 'g-spread', title: 'Spread och ordning', ch: ['ts'], lesson: 'ts-4',
  make(rnd) {
    const key = pick(rnd, ['pageSize', 'title']);
    const V = key === 'title' ? { def: 'Nyheter', user: pick(rnd, ['Mina dokument', 'Projekt']), z: 'Start' } : { def: 10, user: int(rnd, 20, 50), z: int(rnd, 51, 99) };
    const v = pick(rnd, [0, 1, 3]);   // { ...defaults, key: Z, ...fromProps } ger TS2783 (skrivs över) – används inte
    const mid = [`{ ...defaults, ...fromProps }`, `{ ...fromProps, ...defaults }`, `{ ...defaults, ${key}: ${lit(V.z)}, ...fromProps }`, `{ ...defaults, ...fromProps, ${key}: ${lit(V.z)} }`][v];
    const right = [V.user, V.def, V.user, V.z][v];
    const r = opts(lit(right), [lit(V.def), lit(V.user), v >= 2 ? lit(V.z) : 'undefined', 'undefined']);
    return { q: `Vad är settings.${key}?`, code: `const defaults = { title: 'Nyheter', pageSize: 10, showDate: true };\nconst fromProps = { ${key}: ${lit(V.user)} };\nconst settings = ${mid};`,
      ...r, why: `Spread kopierar egenskaperna i ordning från vänster till höger, och den som skrivs sist vinner. Här kommer ${lit(right)} sist för ${key}.` };
  },
};
const iface = {
  id: 'g-interface', title: 'Interface och objekt', ch: ['ts'], lesson: 'ts-1',
  make(rnd) {
    const N = pick(rnd, ['News', 'Tasks', 'Events', 'Docs']), s = pick(rnd, ['title', 'listName', 'heading']);
    const n = pick(rnd, ['count', 'pageSize', 'maxItems']), b = pick(rnd, ['showImages', 'compact', 'showDate']);
    const ok = shuffle(rnd, [`{ ${s}: 'Nyheter', ${n}: 5 }`, `{ ${s}: 'Nyheter', ${n}: 5, ${b}: true }`, `{ ${n}: 3, ${s}: 'Senaste' }`, `{ ${s}: '', ${n}: 0, ${b}: false }`]).slice(0, 3);
    const bad = pick(rnd, [
      [`{ ${n}: 5, ${b}: true }`, `${s} saknas – den är obligatorisk eftersom den inte har ?.`],
      [`{ ${s}: 'Nyheter', ${n}: '5' }`, `${n} ska vara number, men '5' är en string.`],
      [`{ ${s}: 'Nyheter', ${n}: 5, color: 'red' }`, `color finns inte i interfacet. En objektlitteral får inte ha okända egenskaper (excess property check).`],
      [`{ ${s}: 'Nyheter', ${n}: 5, ${b}: 'ja' }`, `${b} ska vara boolean, men 'ja' är en string.`]]);
    return { q: 'Vilket värde ger kompileringsfel?', code: `interface I${N}Props {\n  ${s}: string;\n  ${n}: number;\n  ${b}?: boolean;\n}\n\nconst props: I${N}Props = /* värdet */;`,
      a: [bad[0], ...ok], ok: 0, why: `${bad[1]} De andra är giltiga: ${b} är valfri och ordningen spelar ingen roll.` };
  },
};
const asyncOrder = {
  id: 'g-async', title: 'async och await', ch: ['ts'], lesson: 'ts-2',
  make(rnd) {
    const [s1, a1, s3, a2] = shuffle(rnd, ['A', 'B', 'C', 'D']), awaited = rnd() < 0.7, fn = pick(rnd, ['load', 'init', 'refresh']);
    const right = awaited ? [s1, a1, s3, a2] : [s1, a1, a2, s3];
    const alt = [[s1, s3, a1, a2], [s1, a1, a2, s3], [s1, a1, s3, a2], [s1, s3, a2, a1], [a1, a2, s1, s3]];
    const j = (o) => o.join(', ');
    const r = opts(j(right), alt.map(j));
    const body = awaited ? `  const items = await fetchItems();` : `  const items = getCachedItems(); // utan await`;
    return { q: 'I vilken ordning skrivs bokstäverna ut?', code: `async function ${fn}(): Promise<void> {\n  console.log('${a1}');\n${body}\n  console.log('${a2}');\n}\n\nconsole.log('${s1}');\n${fn}();\nconsole.log('${s3}');`,
      ...r, why: awaited ? `En async-funktion körs direkt fram till första await ('${a1}'). Där pausar den och koden efter anropet fortsätter ('${s3}'). '${a2}' kommer när fetchItems är klar.` : `Utan await pausar async-funktionen aldrig: hela ${fn} körs klart ('${a1}', '${a2}') innan '${s3}'. Den returnerar ändå ett Promise.` };
  },
};

/* ---------- SPFx-versioner och verktyg ---------- */
const SERVERS = ['SharePoint Server 2016 (Feature Pack 2)', 'SharePoint Server 2019', 'SharePoint Server Subscription Edition', 'Bara SharePoint Online'];
const oldest = {
  id: 'g-oldest', title: 'SPFx-version och server', ch: ['diff', 'err'], lesson: 'diff-1',
  make(rnd) {
    const [v, i] = pick(rnd, [[pick(rnd, ['1.0.0', '1.1.0']), 0], ['1.4.1', 1], [pick(rnd, ['1.11.0', '1.15.2', '1.18.2', '1.20.0', '1.21.1', '1.24.0']), 3]]);
    const wp = pick(rnd, ['sp-webpart-base', 'sp-core-library']);
    return { q: 'Vilken är den äldsta SharePoint som kan köra lösningen?', code: `// package.json\n"dependencies": {\n  "@microsoft/${wp}": "${v}",\n  …\n}`,
      a: [SERVERS[i], ...SERVERS.filter((_, k) => k !== i)], ok: 0,
      why: `Lösningen är byggd med SPFx ${v}. 2016 Feature Pack 2 kör v1.0–v1.1, 2019 upp till v1.4.1 och Subscription Edition upp till v1.5. Nyare versioner fungerar bara i Online.` };
  },
};
const CMDS = { gserve: 'gulp serve', gship: 'gulp bundle --ship && gulp package-solution --ship', hserve: 'heft start --clean', hship: 'heft test --clean --production && heft package-solution --production' };
const buildCmd = {
  id: 'g-build', title: 'gulp eller Heft', ch: ['onprem', 'online'], lesson: 'op-3',
  make(rnd, ch) {
    const heft = ch === 'online' ? true : ch === 'onprem' ? false : rnd() < 0.5;
    const v = heft ? '1.24.0' : pick(rnd, ['1.4.1', '1.11.0', '1.18.2', '1.21.1']), ship = rnd() < 0.5;
    const right = CMDS[(heft ? 'h' : 'g') + (ship ? 'ship' : 'serve')];
    return { q: `Vilket kommando ${ship ? 'bygger .sppkg-paketet för produktion' : 'startar den lokala testservern'} i det här projektet?`,
      code: `// package.json\n"dependencies": {\n  "@microsoft/sp-core-library": "${v}",\n  "@microsoft/sp-webpart-base": "${v}",\n  …\n}`,
      a: [right, ...Object.values(CMDS).filter((c) => c !== right)], ok: 0, lesson: heft ? 'on-2' : 'op-3',
      why: heft ? `SPFx 1.22 och senare bygger med Heft, och från 1.24 stöds inte gulp. ${ship ? 'npm run build kör just den raden – --ship heter --production.' : 'npm run start kör heft start --clean.'}`
        : `SPFx ${v} bygger med gulp (Heft blev standard först i 1.22). ${ship ? '--ship ger en produktionsversion; paketet hamnar i sharepoint/solution.' : 'gulp serve startar testservern.'}` };
  },
};
const rest = {
  id: 'g-rest', title: 'REST-adresser', ch: ['wp'], lesson: 'wp-2',
  make(rnd) {
    const L = pick(rnd, ['Projekt', 'Kunder', 'Uppgifter', 'Bokningar', 'Nyheter']), [A, B] = shuffle(rnd, ['Title', 'Status', 'DueDate', 'Customer', 'Price', 'Category']);
    const N = pick(rnd, [5, 10, 20, 50, 100]), base = `/_api/web/lists/getbytitle('${L}')`;
    const right = `${base}/items?$select=${A},${B}&$top=${N}`;
    const wrong = shuffle(rnd, [`${base}/items?$filter=${A},${B}&$top=${N}`, `${base}/items?$select=${A},${B}&$skip=${N}`, `${base}?$select=${A},${B}&$top=${N}`, `${base}/items?$select=${A}&$top=${N}`]);
    return { q: `Du vill hämta fälten ${A} och ${B} från listan ${L}, högst ${N} poster. Vad ska stå i stället för ???`, code: `const url = this.context.pageContext.web.absoluteUrl + "???";\nconst res = await this.context.spHttpClient.get(url, SPHttpClient.configurations.v1);`,
      ...opts(right, wrong), why: `/items ger listans poster, $select väljer fälten (kommaseparerade) och $top begränsar antalet. $filter är villkor och $skip hoppar över poster.` };
  },
};
const semver = {
  id: 'g-semver', title: '^ och ~ i package.json', ch: ['err'], lesson: 'err-4',
  make(rnd) {
    const M = int(rnd, 1, 4), m = int(rnd, 1, 8), p = int(rnd, 1, 8), caret = rnd() < 0.5;
    const pkg = pick(rnd, ['@pnp/sp', 'date-fns', 'lodash', '@pnp/graph']), v = (a, b, c) => `${a}.${b}.${c}`;
    const right = caret ? (rnd() < 0.5 ? v(M, m + int(rnd, 1, 5), int(rnd, 0, 9)) : v(M, m, p + int(rnd, 1, 9))) : v(M, m, p + int(rnd, 1, 9));
    const wrong = caret ? [v(M + 1, 0, 0), v(M, m, p - 1), v(M, m - 1, p + 3)] : [v(M, m + 1, 0), v(M, m, p - 1), v(M + 1, m, p)];
    return { q: 'Vilken version kan npm install välja?', code: `// package.json\n"dependencies": {\n  "${pkg}": "${caret ? '^' : '~'}${v(M, m, p)}"\n}`,
      a: [right, ...wrong], ok: 0,
      why: caret ? `^${v(M, m, p)} tillåter nyare minor- och patch-versioner inom samma major: ${M}.x.x från ${v(M, m, p)} men inte ${M + 1}.0.0.` : `~${v(M, m, p)} tillåter bara nyare patch-versioner: ${M}.${m}.x från ${v(M, m, p)}.` };
  },
};

export const GENS = [nullish, arrays, spread, iface, asyncOrder, oldest, buildCmd, rest, semver];
export const GEN = new Map(GENS.map((g) => [g.id, g]));
// Generatorer för ett kapitel ('all' = alla).
export const gensFor = (ch) => GENS.filter((g) => ch === 'all' || g.ch.includes(ch));
// En ny fråga från generatorn g. Kapitlet kan styra varianten (t.ex. gulp i on‑prem-kapitlet).
export function genQuestion(g, rnd = Math.random, ch = 'all') {
  const x = g.make(rnd, ch);
  return { q: x.q, code: x.code, a: x.a, ok: x.ok, why: x.why, gen: g.id, lesson: x.lesson || g.lesson, ch: ch !== 'all' && g.ch.includes(ch) ? ch : g.ch[0] };
}
