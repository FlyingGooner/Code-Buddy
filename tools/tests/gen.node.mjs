// Node-tester (node:test) för gen.js – genererade frågor. Kör: node --test tools/tests/gen.node.mjs
// Rätt svar räknas om oberoende här (JavaScript-motsvarigheten körs på riktigt). Typexemplen kontrollerades mot tsc 5.8 när de skrevs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { GENS, GEN, gensFor, genQuestion } from '../../gen.js';

const ctx = { self: {} }; vm.runInNewContext(readFileSync(new URL('../../data/course.js', import.meta.url), 'utf8'), ctx);
const lessons = new Set(ctx.self.COURSE.flatMap((c) => c.lessons.map((l) => l.id))), chapters = new Set(ctx.self.COURSE.map((c) => c.id));
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const N = 300;
// Typannoteringar bort (bara de former som generatorerna skriver) → körbar JavaScript.
const toJs = (code) => code.replace(/\(value: [^)]+\): string/, '(value)').replace(/\(\): Promise<void>/, '()');
function runLog(code) { const out = []; vm.runInNewContext(code, { console: { log: (...a) => out.push(a.join(' ')) } }); return out; }
const unq = (s) => s.replace(/^["']|["']$/g, '');

test('alla generatorer: giltig form, unika svar, lektion och kapitel finns', () => {
  assert.equal(new Set(GENS.map((g) => g.id)).size, GENS.length);
  for (const g of GENS) {
    assert.ok(/^[a-z0-9-]+$/.test(g.id) && g.title && lessons.has(g.lesson) && g.ch.every((c) => chapters.has(c)), g.id);
    const rnd = seeded(7);
    for (let k = 0; k < N; k++) {
      const q = genQuestion(g, rnd);
      assert.ok(q.code, `${g.id}: har kodexempel`);
      assert.ok(q.q && q.why && Array.isArray(q.a) && q.a.length >= 3 && q.a.length <= 4, `${g.id}: form`);
      assert.equal(new Set(q.a).size, q.a.length, `${g.id}: unika svar ${q.a}`);
      const oks = g.multi ? q.ok : [q.ok];
      assert.ok(Array.isArray(q.ok) === !!g.multi && oks.every((i) => Number.isInteger(i) && i >= 0 && i < q.a.length) && lessons.has(q.lesson), g.id);
      assert.equal(q.gen, g.id);
    }
  }
});
test('exemplen varierar mellan gångerna', () => {
  for (const g of GENS) {
    const rnd = seeded(11), seen = new Set();
    for (let k = 0; k < 50; k++) { const q = genQuestion(g, rnd); seen.add(q.q + q.code + q.a.join('|')); }
    assert.ok(seen.size >= 5, `${g.id}: bara ${seen.size} olika`);
  }
});
test('?? och ||, filter/map/reduce, spread: rätt svar enligt riktig körning', () => {
  const rnd = seeded(3);
  for (let k = 0; k < N; k++) {
    let q = GEN.get('g-nullish').make(rnd);
    assert.equal(runLog(toJs(q.code) + `\nconsole.log(${q.q.match(/returnerar (.+)\?$/)[1]});`)[0], unq(q.a[q.ok]), q.code);
    q = GEN.get('g-array').make(rnd);
    assert.equal(runLog(q.code + '\nconsole.log(result);')[0], q.a[q.ok], q.code);
    q = GEN.get('g-spread').make(rnd);
    assert.equal(runLog(q.code + `\nconsole.log(settings.${q.q.match(/settings\.(\w+)/)[1]});`)[0], unq(q.a[q.ok]), q.code);
    assert.ok(!/\{ \.\.\.defaults, \w+: [^,]+, \.\.\.fromProps \}/.test(q.code), 'ingen TS2783-variant');
  }
});
test('async: ordningen enligt riktig körning', async () => {
  const rnd = seeded(5);
  for (let k = 0; k < 100; k++) {
    const q = GEN.get('g-async').make(rnd), out = [];
    const js = 'async function fetchItems() { return []; }\nfunction getCachedItems() { return []; }\n' + toJs(q.code);
    vm.runInNewContext(js, { console: { log: (x) => out.push(x) } });
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(out.join(', '), q.a[q.ok], q.code);
  }
});
test('interface: exakt ett fel, och det är ett av de kända felen', () => {
  const rnd = seeded(9);
  for (let k = 0; k < N; k++) {
    const q = GEN.get('g-interface').make(rnd), [, s, n, b] = q.code.match(/\{\n {2}(\w+): string;\n {2}(\w+): number;\n {2}(\w+)\?: boolean;/);
    const ok = (lit) => { const o = vm.runInNewContext('(' + lit + ')'); const keys = Object.keys(o);
      return typeof o[s] === 'string' && typeof o[n] === 'number' && (!(b in o) || typeof o[b] === 'boolean') && keys.every((x) => [s, n, b].includes(x)); };
    q.a.forEach((lit, i) => assert.equal(ok(lit), i !== q.ok, lit));
  }
});
test('SPFx-fakta: server, byggverktyg, REST och semver', () => {
  const rnd = seeded(13), srv = (v) => { const [a, b] = v.split('.').map(Number); return a === 1 && b <= 1 ? 0 : a === 1 && b <= 4 ? 1 : 3; };
  for (let k = 0; k < N; k++) {
    let q = GEN.get('g-oldest').make(rnd); const v = q.code.match(/"(\d+\.\d+\.\d+)"/)[1];
    assert.equal(q.a[q.ok], ['SharePoint Server 2016 (Feature Pack 2)', '', '', 'Bara SharePoint Online'][srv(v)] || 'SharePoint Server 2019', v);
    q = GEN.get('g-build').make(rnd, 'all'); const bv = Number(q.code.match(/"1\.(\d+)\.\d+"/)[1]);
    assert.ok(bv < 22 || bv >= 24, 'inga 1.22/1.23 (båda verktygen möjliga)');
    assert.ok(q.a[q.ok].startsWith(bv >= 24 ? 'heft' : 'gulp') && q.a[q.ok].includes('ship') === (/produktion/.test(q.q) && bv < 24), q.q);
    q = GEN.get('g-rest').make(rnd); const [, A, B, , N2] = q.q.match(/fälten (\w+) och (\w+) från listan (\w+), högst (\d+)/);
    assert.ok(q.a[q.ok].endsWith(`/items?$select=${A},${B}&$top=${N2}`));
    assert.equal(q.a.filter((u) => u.endsWith(`/items?$select=${A},${B}&$top=${N2}`)).length, 1);
    q = GEN.get('g-semver').make(rnd); const [, op, M, m, p] = q.code.match(/"([\^~])(\d+)\.(\d+)\.(\d+)"/).map((x, i) => (i > 1 ? Number(x) : x));
    const sat = (s) => { const [a, b, c] = s.split('.').map(Number); const ge = a > M || (a === M && (b > m || (b === m && c >= p)));
      return ge && a === M && (op === '^' || b === m); };
    q.a.forEach((s, i) => assert.equal(sat(s), i === q.ok, `${op}${M}.${m}.${p} ${s}`));
  }
});
test('kapitel: gensFor och variant per kapitel', () => {
  assert.equal(gensFor('all').length, GENS.length);
  assert.deepEqual(gensFor('sp'), []);
  for (let k = 0; k < 30; k++) {
    assert.ok(genQuestion(GEN.get('g-build'), Math.random, 'online').a[0].startsWith('heft'));
    const g = genQuestion(GEN.get('g-build'), Math.random, 'onprem'); assert.ok(g.a[0].startsWith('gulp') && g.ch === 'onprem' && g.lesson === 'op-3');
  }
});
test('samma sak (flerval): rätt alternativ ger samma resultat för alla inputs, fel alternativ skiljer sig', () => {
  const run = (t, code, args) => {
    try {
      const body = t.cond ? `return !!(${code.replace(/^if \((.*)\)$/s, '$1')});` : `${t.pre}\n${code}\nreturn ${t.ret};`;
      return JSON.stringify({ v: vm.runInNewContext(`(function (${t.args.join(', ')}) { ${body} })`)(...structuredClone(args)) });
    } catch (e) { return 'kastar'; }
  };
  const ref = (q, t) => (t.cond ? q.code.match(/^if \((.*)\) \{/)[1] : q.code.replace(/^let label: string;\n/, '').replace(/^\/\/.*\n/, ''));
  for (const g of GENS.filter((x) => x.multi)) {
    const rnd = seeded(17);
    for (let k = 0; k < N; k++) {
      const q = g.make(rnd), t = q.t, r = ref(q, t);
      assert.equal(q.notes.length, 4 - q.ok.length, `${g.id}: en förklaring per fel alternativ`);
      assert.ok(q.multi && Array.isArray(q.ok) && q.ok.length >= 1 && q.ok.length <= 3 && q.a.length === 4, `${g.id}: form`);
      const want = t.inputs.map((a) => run(t, t.cond ? `if (${r})` : r, a));
      assert.ok(!want.includes('kastar') || g.id === 'g-same-sum', `${g.id}: referensen körs`);
      q.a.forEach((c, i) => {
        const got = t.inputs.map((a) => run(t, c, a)), eq = got.every((x, j) => x === want[j]);
        assert.equal(eq, q.ok.includes(i), `${g.id}: ${c}\n  fick ${got}\n  ville ${want}`);
      });
    }
  }
});
