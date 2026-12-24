// Code buddy – datamodell, repetition och prov. ES-modul; bara localStorage (prefix cb.). Se CLAUDE.md och docs/DATA.md.
// Data: defaults() → validate(raw) (opålitligt → giltigt, kastar aldrig) → load()/save(). Kursen finns i data/course.js (self.COURSE).
export const KEY = 'cb.data';
export const EXPORT_APP = 'code-buddy', EXPORT_FORMAT = 1, VERSION = 1;
export const MAX_IMPORT_CHARS = 500000;
export const BOXES = [0, 1, 3, 7, 14, 30];   // dagar till nästa repetition per låda (Leitner): fel → låda 0, rätt → nästa låda
export const PRACTICE_N = 10, EXAM_N = 10, EXAMS_MAX = 200, GEN_MAX = 100;   // GEN_MAX: högst så många generatorer i gen
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/, ID_RE = /^[a-z0-9-]{1,40}$/;

export const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const p2 = (n) => String(n).padStart(2, '0');
export const dateKey = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); }
export function addDays(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
export function validDate(k) { return typeof k === 'string' && DATE_RE.test(k) && dateKey(parseKey(k)) === k; }

/* ---------- Kursen ---------- */
// Kursen (från data/course.js) som uppslag. course kan ges för tester.
export function index(course = globalThis.COURSE || []) {
  const lessons = new Map(), questions = new Map();
  for (const ch of course) for (const l of ch.lessons) {
    lessons.set(l.id, { ...l, ch });
    for (const q of l.quiz || []) questions.set(q.id, { ...q, lesson: l.id, ch: ch.id });
  }
  return { course, lessons, questions };
}

/* ---------- Data ---------- */
export function defaults() {
  return { version: VERSION, done: {}, cards: {}, gen: {}, exams: [], theme: 'system', backup: { remind: 'month' } };
}
// Opålitligt objekt → giltig data. Okända lektioner och frågor behålls (id-format kontrolleras) så att en äldre app inte tappar framsteg.
export function validate(raw) {
  const s = defaults();
  if (!isObj(raw)) return s;
  if (isObj(raw.done)) for (const [id, d] of Object.entries(raw.done)) if (ID_RE.test(id) && validDate(d)) s.done[id] = d;
  if (isObj(raw.cards)) for (const [id, c] of Object.entries(raw.cards)) {
    if (!ID_RE.test(id) || !isObj(c)) continue;
    const box = Number.isInteger(c.box) && c.box >= 0 && c.box < BOXES.length ? c.box : 0;
    const n = Number.isInteger(c.n) && c.n >= 0 && c.n <= 1e6 ? c.n : 0, ok = Number.isInteger(c.ok) && c.ok >= 0 && c.ok <= n ? c.ok : 0;
    if (validDate(c.due)) s.cards[id] = { box, due: c.due, n, ok };
  }
  if (isObj(raw.gen)) for (const [id, g] of Object.entries(raw.gen)) {   // kodträning: svar per generator (gen.js)
    if (Object.keys(s.gen).length >= GEN_MAX) break;
    if (!ID_RE.test(id) || !isObj(g) || !Number.isInteger(g.n) || g.n < 0 || g.n > 1e6) continue;
    s.gen[id] = { n: g.n, ok: Number.isInteger(g.ok) && g.ok >= 0 && g.ok <= g.n ? g.ok : 0 };
  }
  if (Array.isArray(raw.exams)) for (const e of raw.exams.slice(-EXAMS_MAX)) {
    if (!isObj(e) || !validDate(e.d) || !(e.ch === 'all' || ID_RE.test(e.ch))) continue;
    const total = Number.isInteger(e.total) && e.total > 0 && e.total <= 100 ? e.total : 0;
    if (total && Number.isInteger(e.score) && e.score >= 0 && e.score <= total) s.exams.push({ d: e.d, ch: e.ch, score: e.score, total });
  }
  if (['system', 'light', 'dark'].includes(raw.theme)) s.theme = raw.theme;
  if (isObj(raw.backup)) {
    if (['week', 'month', 'off'].includes(raw.backup.remind)) s.backup.remind = raw.backup.remind;
    if (validDate(raw.backup.last)) s.backup.last = raw.backup.last;
    if (validDate(raw.backup.asked)) s.backup.asked = raw.backup.asked;
  }
  return s;
}
let failed = false, onSaveError = null;
export const loadFailed = () => failed;
export const setSaveErrorHandler = (fn) => { onSaveError = fn; };
export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { return defaults(); }
  if (raw == null) return defaults();
  try { return validate(JSON.parse(raw)); } catch { failed = true; try { localStorage.setItem(KEY + '.broken', raw); } catch { /* full */ } return defaults(); }
}
export function save(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch { if (onSaveError) onSaveError(); return false; }
}
// Alla appens nycklar (cb.*) – Radera all data tar bara bort dessa.
export function ownKeys(prefix = 'cb.') {
  const out = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(prefix)) out.push(k); } } catch { /* blocked */ }
  return out;
}

/* ---------- Framsteg ---------- */
export const lessonDone = (st, id) => Object.hasOwn(st.done, id);
// Lektion läst: dess frågor läggs i repetitionen (förfaller idag), utan att röra frågor som redan finns där.
export function markDone(st, lesson, today) {
  if (!Object.hasOwn(st.done, lesson.id)) st.done[lesson.id] = today;
  for (const q of lesson.quiz || []) if (!Object.hasOwn(st.cards, q.id)) st.cards[q.id] = { box: 0, due: today, n: 0, ok: 0 };
}
export function chapterProgress(st, ch) {
  const n = ch.lessons.length, d = ch.lessons.filter((l) => lessonDone(st, l.id)).length;
  return { done: d, total: n };
}
// Nästa olästa lektion i kursordning, eller null.
export function nextLesson(st, course) {
  for (const ch of course) for (const l of ch.lessons) if (!lessonDone(st, l.id)) return { ...l, ch };
  return null;
}

/* ---------- Repetition (Leitner) ---------- */
// Frågor att öva idag: kort som förfallit (bara frågor som finns i kursen), äldst först, högst n.
export function dueCards(st, idx, today, n = PRACTICE_N) {
  return Object.entries(st.cards).filter(([id, c]) => idx.questions.has(id) && c.due <= today)
    .sort((a, b) => (a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].box - b[1].box)).slice(0, n).map(([id]) => id);
}
export const dueCount = (st, idx, today) => dueCards(st, idx, today, Infinity).length;
// Svar i övningen: rätt → nästa låda, fel → låda 0 (igen imorgon).
export function answerCard(st, id, right, today) {
  const c = Object.hasOwn(st.cards, id) ? st.cards[id] : { box: 0, due: today, n: 0, ok: 0 };
  c.n++; if (right) c.ok++;
  c.box = right ? Math.min(BOXES.length - 1, c.box + 1) : 0;
  c.due = addDays(today, right ? BOXES[c.box] : 1);
  st.cards[id] = c;
  return c;
}
// Hur väl en fråga sitter: 0 ny … 5 säker.
export const strength = (st, id) => (Object.hasOwn(st.cards, id) ? st.cards[id].box : 0);

// Svar på en genererad fråga (kodträning): räknas per generator, ingen repetition – frågan blir ny nästa gång.
export function answerGen(st, gid, right) {
  const g = Object.hasOwn(st.gen, gid) ? st.gen[gid] : { n: 0, ok: 0 };
  g.n++; if (right) g.ok++;
  st.gen[gid] = g;
  return g;
}

/* ---------- Prov ---------- */
// Slumpvisa frågor ur ett kapitel ('all' = hela kursen). rnd ges för tester.
export function examQuestions(idx, ch, n = EXAM_N, rnd = Math.random) {
  const pool = [...idx.questions.values()].filter((q) => ch === 'all' || q.ch === ch).map((q) => q.id);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}
export function addExam(st, ch, score, total, today) {
  st.exams.push({ d: today, ch, score, total });
  if (st.exams.length > EXAMS_MAX) st.exams.splice(0, st.exams.length - EXAMS_MAX);
}
export const bestExam = (st, ch) => st.exams.filter((e) => e.ch === ch).reduce((b, e) => (!b || e.score / e.total > b.score / b.total ? e : b), null);
// Svarsalternativen i blandad ordning (samma ordning så länge frågan visas). → [{ text, i }]
export function shuffled(q, rnd = Math.random) {
  const a = q.a.map((text, i) => ({ text, i }));
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------- Export/import (U5) ---------- */
export function importText(text) {
  if (typeof text !== 'string' || !text.trim()) return { error: 'Klistra in en exporterad text först.' };
  if (text.length > MAX_IMPORT_CHARS) return { error: 'Texten är för lång.' };
  let env;
  try { env = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return { error: 'Texten är inte en giltig export (trasig JSON). Kopiera hela texten igen.' }; }
  if (!isObj(env) || env.app !== EXPORT_APP) return { error: 'Texten kommer inte från Code buddy.' };
  if (env.format !== EXPORT_FORMAT) return { error: 'Okänt exportformat – uppdatera appen och försök igen.' };
  if (!isObj(env.data)) return { error: 'Exporten saknar data.' };
  const data = validate(env.data);
  return { data, lessons: Object.keys(data.done).length, exported: typeof env.exported === 'string' && DATE_RE.test(env.exported) ? env.exported : '' };
}
export const EXPORT_README = 'Backup från Code buddy: lästa lektioner, repetitionen, kodträningen och provresultat. Ändra bara inom "data". Ogiltiga delar hoppas över vid import.';
export const EXPORT_SCHEMA = {
  version: `tal, ${VERSION}`,
  done: '{ lektions-id: datum då den lästes }',
  gen: '{ generator-id: { n: antal svar, ok: antal rätt } } (kodträning med genererade frågor)',
  cards: `{ fråge-id: { box: 0–${BOXES.length - 1} (låda i repetitionen), due: datum för nästa repetition, n: antal svar, ok: antal rätt } }`,
  exams: `[{ d: datum, ch: kapitel-id eller "all", score: rätt, total: antal frågor }] (högst ${EXAMS_MAX})`,
  theme: '"system" | "light" | "dark"',
  backup: '{ remind: "week" | "month" | "off", last?: datum, asked?: datum }',
};
export const EXPORT_EXAMPLE = { version: VERSION, done: { 'sp-1': '2026-12-23' }, cards: { 'sp-1-1': { box: 1, due: '2026-12-24', n: 1, ok: 1 } }, exams: [] };
export function exportText(st, today) {
  const J = JSON.stringify;
  return `{\n "app": ${J(EXPORT_APP)},\n "format": ${EXPORT_FORMAT},\n "exported": ${J(today)},\n "appVersion": ${J(globalThis.APP_VERSION ?? null)},\n` +
    ` "readme": ${J(EXPORT_README)},\n "schema": ${J(EXPORT_SCHEMA, null, 1).replace(/\n/g, '\n ')},\n "example": ${J(EXPORT_EXAMPLE)},\n "data": ${J(st)}\n}\n`;
}
