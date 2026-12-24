// Enhetstester för store.js och kursen (data/course.js) i Node: node tools/node-unit.mjs tools/tests/unit.test.js. Inget nät.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { self: {} }; vm.runInNewContext(readFileSync(new URL('../../data/course.js', import.meta.url), 'utf8'), ctx);
globalThis.COURSE = JSON.parse(JSON.stringify(ctx.self.COURSE));   // vm-arrayer har en annan prototyp
const S = await import('../../store.js');
const { answerGen, index, defaults, validate, markDone, dueCards, dueCount, answerCard, examQuestions, addExam, bestExam, shuffled, nextLesson, chapterProgress, importText, exportText, addDays, BOXES, EXAMS_MAX } = S;
const idx = index(globalThis.COURSE);
const D = '2026-12-23';
const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7);

T.test('kursen: unika id, giltiga frågor med förklaring', () => {
  const ids = new Set();
  for (const ch of COURSE) { T.ok(/^[a-z0-9-]+$/.test(ch.id) && ch.title && ch.lessons.length, ch.id);
    for (const l of ch.lessons) {
      T.ok(!ids.has(l.id), 'dubbelt id ' + l.id); ids.add(l.id);
      T.ok(Array.isArray(l.body) && l.body.length >= 3, 'lektionen har innehåll: ' + l.id);
      for (const [k, v] of l.body) T.ok(['p', 'h', 'code', 'tip', 'list', 'table'].includes(k) && v, `${l.id}: block ${k}`);
      T.ok(l.quiz.length >= 3, 'minst tre frågor: ' + l.id);
      for (const q of l.quiz) {
        T.ok(!ids.has(q.id) && q.id.startsWith(l.id + '-'), 'fråge-id ' + q.id); ids.add(q.id);
        const oks = Array.isArray(q.ok) ? q.ok : [q.ok];   // lista = flerval
        T.ok(q.q && Array.isArray(q.a) && q.a.length >= 2 && oks.length >= 1 && oks.every((k) => Number.isInteger(k) && k >= 0 && k < q.a.length) && q.why, 'fråga ' + q.id);
        T.ok(new Set(q.a).size === q.a.length, 'olika svar ' + q.id);
      }
    } }
  T.ok(idx.lessons.size >= 20 && idx.questions.size >= 60, `${idx.lessons.size} lektioner, ${idx.questions.size} frågor`);
});
T.test('kursen: inte alltid samma rätta svarsplats (svaren blandas ändå)', () => {
  const pos = [...idx.questions.values()].filter((q) => !Array.isArray(q.ok)).map((q) => q.ok), share = pos.filter((p) => p === 1).length / pos.length;
  T.ok(share < 0.8, 'rätt svar i olika positioner');
  const q = idx.questions.get('sp-1-1'), o = shuffled(q, rnd);
  T.eq(o.map((x) => x.i).sort(), [0, 1, 2]); T.eq(o.map((x) => x.text).sort(), [...q.a].sort());
});
T.test('fakta: on‑prem-tabellen följer Microsofts kompatibilitetstabell', () => {
  const t = idx.lessons.get('diff-1').body.find(([k]) => k === 'table')[1];
  T.eq(t.slice(1).map((r) => [r[0], r[1]]), [['Online', 'Alla (senaste)'], ['Subscription Edition', 'v1.0–v1.5'], ['2019', 'v1.0–v1.4.1'], ['2016 Feature Pack 2', 'v1.0–v1.1']]);
  const code = idx.lessons.get('op-1').body.find(([k]) => k === 'code')[1];
  T.ok(code.includes('@microsoft/generator-sharepoint@1.10.0') && code.includes('gulp-cli@2.3.0') && code.includes('yo@2.0.6'), 'globala paket för 2019');
});
T.test('validate: skräp blir förval, giltigt behålls', () => {
  T.eq(validate(null), defaults()); T.eq(validate([1, 2]), defaults());
  const v = validate({ done: { 'sp-1': D, 'BAD ID': D, 'sp-2': '2026-13-01' }, cards: { 'sp-1-1': { box: 9, due: D, n: 2, ok: 5 }, x: { box: 1 } },
    exams: [{ d: D, ch: 'all', score: 7, total: 10 }, { d: D, ch: 'all', score: 11, total: 10 }, { d: 'nej', ch: 'sp', score: 1, total: 2 }], theme: 'neon', backup: { remind: 'week', last: D } });
  T.eq(v.done, { 'sp-1': D });
  T.eq(v.cards, { 'sp-1-1': { box: 0, due: D, n: 2, ok: 0 } }, 'låda utanför och fler rätt än svar rättas');
  T.eq(v.exams, [{ d: D, ch: 'all', score: 7, total: 10 }]);
  T.eq([v.theme, v.backup.remind, v.backup.last], ['system', 'week', D]);
});
T.test('validate och uppslag: __proto__ och constructor förorenar inget', () => {
  const v = validate(JSON.parse('{"done":{"__proto__":"2026-12-23","constructor":"2026-12-23"},"cards":{"__proto__":{"box":1,"due":"2026-12-23","n":1,"ok":1}}}'));
  T.eq(Object.getPrototypeOf(v.done), Object.prototype); T.ok(!Object.hasOwn(v.done, '__proto__') && !Object.hasOwn(v.cards, '__proto__'));
  T.eq(({}).box, undefined, 'Object.prototype orörd');
  const st = defaults();
  T.eq(S.strength(st, 'constructor'), 0, 'ärvd egenskap räknas inte som kort');
  const c = answerCard(st, 'constructor', true, D); T.eq([c.box, c.n], [1, 1]); T.ok(typeof st.cards.constructor === 'object');
});
T.test('kodträning: svar räknas per generator, validate rensar skräp', () => {
  const st = defaults(); answerGen(st, 'g-rest', true); answerGen(st, 'g-rest', false); answerGen(st, 'constructor', true);
  T.eq(st.gen['g-rest'], { n: 2, ok: 1 });
  const v = validate({ gen: { 'g-rest': { n: 3, ok: 9 }, 'g-a': { n: -1, ok: 0 }, 'BAD': { n: 1, ok: 1 }, 'g-b': { n: 4, ok: 2 } } });
  T.eq(v.gen, { 'g-rest': { n: 3, ok: 0 }, 'g-b': { n: 4, ok: 2 } });
  T.eq(validate({}).gen, {});
  const many = {}; for (let i = 0; i < 150; i++) many['g-' + i] = { n: 1, ok: 1 };
  T.eq(Object.keys(validate({ gen: many }).gen).length, S.GEN_MAX, 'tak för antalet');
});
T.test('lektion läst: frågorna förfaller idag, utan att röra befintliga', () => {
  const st = defaults(), l = idx.lessons.get('sp-1');
  st.cards['sp-1-1'] = { box: 3, due: '2027-01-01', n: 3, ok: 3 };
  markDone(st, l, D);
  T.eq(st.done['sp-1'], D);
  T.eq(st.cards['sp-1-1'].box, 3, 'befintligt kort orört');
  T.eq(dueCards(st, idx, D).sort(), ['sp-1-2', 'sp-1-3']);
  markDone(st, l, addDays(D, 5)); T.eq(st.done['sp-1'], D, 'första datumet behålls');
});
T.test('repetition: rätt → nästa låda och längre bort, fel → låda 0 och imorgon', () => {
  const st = defaults(); markDone(st, idx.lessons.get('sp-2'), D);
  let c = answerCard(st, 'sp-2-1', true, D); T.eq([c.box, c.due], [1, addDays(D, BOXES[1])]);
  c = answerCard(st, 'sp-2-1', true, c.due); T.eq([c.box, c.due], [2, addDays(addDays(D, 1), BOXES[2])]);
  c = answerCard(st, 'sp-2-1', false, D); T.eq([c.box, c.due, c.n, c.ok], [0, addDays(D, 1), 3, 2]);
  for (let i = 0; i < 10; i++) c = answerCard(st, 'sp-2-2', true, D);
  T.eq(c.box, BOXES.length - 1, 'stannar i sista lådan');
  T.eq(dueCount(st, idx, D), 1, 'bara sp-2-3 kvar idag');
});
T.test('repetition: äldst först, högst n, okända frågor hoppas över', () => {
  const st = defaults();
  st.cards = { 'sp-1-1': { box: 0, due: D, n: 0, ok: 0 }, 'sp-1-2': { box: 0, due: addDays(D, -3), n: 0, ok: 0 }, 'old-q': { box: 0, due: addDays(D, -9), n: 0, ok: 0 }, 'sp-1-3': { box: 2, due: addDays(D, 2), n: 1, ok: 1 } };
  T.eq(dueCards(st, idx, D), ['sp-1-2', 'sp-1-1']); T.eq(dueCards(st, idx, D, 1), ['sp-1-2']);
});
T.test('prov: rätt antal, rätt kapitel, inga dubbletter; resultat sparas', () => {
  const q = examQuestions(idx, 'onprem', 10, rnd);
  T.eq(q.length, 10); T.eq(new Set(q).size, 10); T.ok(q.every((id) => idx.questions.get(id).ch === 'onprem'));
  T.eq(examQuestions(idx, 'all', 10, rnd).length, 10);
  const st = defaults(); addExam(st, 'all', 6, 10, D); addExam(st, 'all', 9, 10, addDays(D, 1)); addExam(st, 'sp', 3, 3, D);
  T.eq(bestExam(st, 'all').score, 9); T.eq(bestExam(st, 'ts'), null);
  for (let i = 0; i < EXAMS_MAX + 5; i++) addExam(st, 'sp', 1, 2, D);
  T.eq(st.exams.length, EXAMS_MAX);
});
T.test('framsteg: nästa olästa lektion och kapitlets andel', () => {
  const st = defaults();
  T.eq(nextLesson(st, COURSE).id, 'sp-1');
  for (const l of COURSE[0].lessons) markDone(st, l, D);
  T.eq(nextLesson(st, COURSE).id, 'diff-1'); T.eq(chapterProgress(st, COURSE[0]), { done: 3, total: 3 });
});
T.test('export/import: tur och retur, fel ger tydligt fel', () => {
  const st = defaults(); markDone(st, idx.lessons.get('ts-1'), D); addExam(st, 'ts', 2, 3, D);
  const r = importText(exportText(st, D));
  T.ok(!r.error, r.error); T.eq(r.data, st); T.eq([r.lessons, r.exported], [1, D]);
  T.ok(importText('').error && importText('{').error && importText('{"app":"power-buddy","format":1,"data":{}}').error && importText('{"app":"code-buddy","format":9,"data":{}}').error);
});
