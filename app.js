// Code buddy – lär dig SharePoint och SPFx: lektioner, repetition och prov. Se CLAUDE.md och docs/SPEC.md.
// Helt lokalt: inga anrop (connect-src 'none'), data i localStorage (cb.). Vyer i views/*.js, delat tillstånd i ui.js,
// Bakåt-logik i nav.js. Samma struktur som Power buddy/Task buddy. Rendering: el()/textContent – aldrig innerHTML.
import { save, loadFailed, setSaveErrorHandler, markDone, dueCards, answerCard, answerGen, examQuestions, addExam, shuffled, PRACTICE_N, EXAM_N } from './store.js';
import { GENS, gensFor, genQuestion } from './gen.js';
import { today, S, IDX, setOpen } from './ui.js';
import { topLayer, layerDepth, closeTop } from './nav.js';
import { viewLearn, viewLesson } from './views/learn.js';
import { viewQuiz } from './views/quiz.js';
import { viewPractice } from './views/practice.js';
import { viewExam } from './views/exam.js';
import { viewSettings } from './views/settings.js';
import { initData, saveBackup, maybeAskBackup, readBackup, openImport, rememberPassword, copyPassword, ownPassword, applyTheme } from './views/data.js';

const CONFIG = { startView: 'learn' };
document.getElementById('version').textContent = 'v' + self.APP_VERSION;
const app = document.getElementById('app');
const tabbar = document.querySelector('.tabbar');

/* ---------- Statusrad – bara fasta texter ---------- */
const SAVE_MSG = 'Ändringen sparades inte – lagringen är full eller blockerad. Spara en backup-fil under Inställningar → Data.';
setSaveErrorHandler(() => status(SAVE_MSG, true));
function persist() { if (!save(S.st)) status(SAVE_MSG, true); }
function status(text, isError = false) {
  const s = document.getElementById('status');
  s.textContent = text; s.classList.toggle('error', isError);
}
const LOAD_MSG = 'Den sparade datan gick inte att läsa – appen började om från början. En kopia finns kvar i webbläsaren.';
function updateOnline() { status(loadFailed() ? LOAD_MSG : '', loadFailed()); }

/* ---------- Snackbar ---------- */
let snackTimer = null;
function snackbar(text, actionText, action, ms = 5000) {
  const bar = document.getElementById('snackbar'), btn = document.getElementById('snack-action');
  document.getElementById('snack-text').textContent = text;
  btn.hidden = !actionText; btn.textContent = actionText || '';
  btn.onclick = () => { bar.hidden = true; if (action) action(); };
  bar.hidden = false;
  clearTimeout(snackTimer);
  if (ms) snackTimer = setTimeout(() => { bar.hidden = true; }, ms);
}

/* ---------- Router ---------- */
// Övning/prov och lektion är lager ovanpå fliken de öppnades från.
const layered = (base) => () => (S.quiz ? viewQuiz() : S.lesson ? viewLesson(S.lesson) : base());
const VIEWS = { learn: layered(viewLearn), practice: layered(viewPractice), exam: layered(viewExam), settings: viewSettings };
let view = CONFIG.startView;
function render() {
  try {
    app.dataset.view = view;
    app.dataset.layer = topLayer(S) || '';
    app.replaceChildren(...[VIEWS[view]()].flat(Infinity).filter(Boolean));
  } catch (e) {   // aldrig blank skärm: felruta med väg vidare
    app.replaceChildren(errorBox(e));
  }
  for (const t of tabbar.querySelectorAll('[data-view]')) {
    const on = t.dataset.view === view;
    t.classList.toggle('on', on);
    if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
  }
  // Siffra på Öva: frågor att repetera idag.
  const tab = tabbar.querySelector('[data-view="practice"]'), n = dueCards(S.st, IDX, today(), Infinity).length;
  let bd = tab.querySelector('.tab-badge');
  if (n && !bd) { bd = document.createElement('span'); bd.className = 'tab-badge'; bd.setAttribute('data-no-tr', ''); tab.append(bd); }
  if (bd) { bd.hidden = !n; bd.textContent = n > 99 ? '99+' : String(n); }
  syncHistory();
}
function errorBox(e) {
  const box = document.createElement('section'); box.className = 'card err-box';
  const h = document.createElement('h2'); h.textContent = 'Något gick fel';
  const p = document.createElement('p'); p.textContent = 'Vyn kunde inte visas. Gå tillbaka till kursen, eller spara en backup under Inställningar.';
  const d = document.createElement('p'); d.className = 'muted small'; d.textContent = String(e?.message || e).slice(0, 200);
  const b = document.createElement('button'); b.className = 'btn-filled pill'; b.textContent = 'Till kursen'; b.dataset.act = 'golearn';
  const s = document.createElement('button'); s.className = 'btn-text'; s.textContent = 'Inställningar'; s.dataset.act = 'gosettings';
  box.append(h, p, d, b, s);
  return box;
}

/* ---------- Bakåt: flikar och lager i historiken, popstate stänger det översta (som Task buddy) ---------- */
let histDepth = 0, navTimer = 0, pendingView = null, ownNav = false;
function syncHistory() {
  if (ownNav) return;
  const d = layerDepth(S);
  if (d > histDepth) { for (let i = histDepth + 1; i <= d; i++) history.pushState({ app: 1, layer: topLayer(S), depth: i }, '', location.hash); histDepth = d; }
  else if (d < histDepth) {
    const k = histDepth - d; histDepth = d; ownNav = true;
    S.navPending = true; clearTimeout(navTimer);
    navTimer = setTimeout(() => { S.navPending = false; }, 400);
    history.go(-k);
  }
}
function closeLayers() { S.lesson = null; S.quiz = null; S.showPwd = false; }
function go(v, push = true) {
  if (!Object.hasOwn(VIEWS, v)) v = CONFIG.startView;
  if (push && ownNav) { pendingView = v; return; }
  if (push) histDepth = Math.min(histDepth, layerDepth(S));
  if (view === 'settings' && v !== 'settings') for (const k of [...setOpen]) if (!k.startsWith('ch-')) setOpen.delete(k);
  view = v;
  if (location.hash !== '#' + v) {
    if (push) history.pushState({ app: 1, depth: histDepth }, '', '#' + v); else history.replaceState({ app: 1, depth: histDepth }, '', '#' + v);
  }
  render(); scrollTo(0, 0);
}
addEventListener('popstate', (e) => {
  S.navPending = false; clearTimeout(navTimer);
  const target = e.state?.depth ?? 0;
  if (ownNav) {
    ownNav = false; histDepth = target;
    if (pendingView) { const v = pendingView; pendingView = null; go(v); } else syncHistory();
    return;
  }
  if (layerDepth(S) > target) {
    while (layerDepth(S) > target && closeTop(S));
    histDepth = layerDepth(S); render(); scrollTo(0, 0); return;
  }
  histDepth = target;
  const v = location.hash.slice(1);
  if (Object.hasOwn(VIEWS, v) && v !== view) { closeLayers(); go(v, false); }
  else syncHistory();
});
tabbar.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-view]');
  if (!t) return;
  ev.preventDefault(); closeLayers(); go(t.dataset.view);
});

/* ---------- Övning och prov ---------- */
// En omgång = items: frågeobjekt. Fasta frågor (kursen, med id → repetition) och genererade (gen → nytt exempel varje gång).
const fixed = (ids) => ids.map((id) => { const q = IDX.questions.get(id); return q && { ...q, id, multi: Array.isArray(q.ok) }; }).filter(Boolean);
function mix(rnd, a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// n genererade frågor ur generatorerna gs, så olika som möjligt (varje generator en gång innan någon tas igen).
function generated(gs, n, ch = 'all') {
  const out = [];
  while (gs.length && out.length < n) for (const g of mix(Math.random, gs)) if (out.length < n) out.push(genQuestion(g, Math.random, ch));
  return out;
}
const GEN_IN_EXAM = 4;   // av provets 10 frågor
function examItems(ch) {
  const gs = gensFor(ch), ng = Math.min(GEN_IN_EXAM, gs.length * 2);
  return mix(Math.random, [...generated(gs, ng, ch), ...fixed(examQuestions(IDX, ch, EXAM_N - ng))]);
}
function startQuiz(kind, items, ch = null) {
  if (!items.length) { snackbar('Inga frågor att öva just nu', null, null, 3000); return; }
  S.quiz = { kind, ch, items, i: 0, order: shuffled(items[0]), picked: null, sel: [], right: 0, wrong: [], done: false };
  render(); scrollTo(0, 0);
}
// Flerval (q.multi, q.ok = lista): tryck markerar/avmarkerar, Svara rättar. Rätt = exakt de rätta alternativen.
function toggle(i) {
  const z = S.quiz; if (!z || z.done || z.picked != null || !z.items[z.i]?.multi) return;
  z.sel = z.sel.includes(i) ? z.sel.filter((x) => x !== i) : [...z.sel, i];
  render();
}
function answer(i) {
  const z = S.quiz; if (!z || z.done || z.picked != null) return;
  const q = z.items[z.i]; if (!q) return;
  if (q.multi && i == null && !z.sel.length) return;
  const right = q.multi ? z.sel.length === q.ok.length && q.ok.every((k) => z.sel.includes(k)) : i === q.ok;
  z.picked = q.multi ? [...z.sel] : i;
  if (right) z.right++; else z.wrong.push(z.i);
  if (q.gen) { answerGen(S.st, q.gen, right); persist(); }
  else if (z.kind !== 'exam') { answerCard(S.st, q.id, right, today()); persist(); }   // provet påverkar inte repetitionen
  if (navigator.vibrate) try { navigator.vibrate(right ? 15 : [30, 40, 30]); } catch { /* inte tillåtet */ }
  render();
  requestAnimationFrame(() => document.querySelector('.why')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
}
function nextQuestion() {
  const z = S.quiz; if (!z || z.picked == null) return;
  if (z.i + 1 >= z.items.length) {
    z.done = true;
    if (z.kind === 'exam') { addExam(S.st, z.ch, z.right, z.items.length, today()); persist(); }
  } else { z.i++; z.picked = null; z.sel = []; z.order = shuffled(z.items[z.i]); }
  render(); scrollTo(0, 0);
}
const DRILL_N = 10;

/* ---------- Klick: en hanterare, data-act på elementet ---------- */
app.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-act]');
  if (!t || (S.navPending && ev.isTrusted)) return;
  if (t.tagName === 'INPUT' || t.tagName === 'SELECT') return;   // fält hanteras av change
  const { act, id } = t.dataset;
  switch (act) {
    case 'lesson': if (!IDX.lessons.has(id)) return; S.quiz = null; S.lesson = id; render(); scrollTo(0, 0); return;
    case 'lessonclose': S.lesson = null; render(); return;
    case 'lessondone': {
      const l = IDX.lessons.get(id); if (!l) return;
      markDone(S.st, l, today()); persist();
      startQuiz('lesson', [...fixed(l.quiz.map((q) => q.id)), ...generated(GENS.filter((g) => g.lesson === l.id), 2)]); return;
    }
    case 'practice': startQuiz('practice', fixed(dueCards(S.st, IDX, today(), PRACTICE_N))); return;
    case 'drill': startQuiz('drill', generated(GENS.filter((g) => !id || g.id === id), DRILL_N)); return;
    case 'exam': startQuiz('exam', examItems(S.examCh), S.examCh); return;
    case 'examch': S.examCh = id === 'all' || IDX.course.some((c) => c.id === id) ? id : 'all'; break;
    case 'answer': if (S.quiz?.items[S.quiz.i]?.multi) toggle(Number(t.dataset.i)); else answer(Number(t.dataset.i)); return;
    case 'msubmit': answer(null); return;
    case 'qnext': nextQuestion(); return;
    case 'quizclose': S.quiz = null; render(); scrollTo(0, 0); return;
    case 'golearn': closeLayers(); go('learn'); return;
    case 'gosettings': closeLayers(); go('settings'); return;
    case 'install':
      if (S.installPrompt) { S.installPrompt.prompt(); S.installPrompt.userChoice.finally(() => { S.installPrompt = null; render(); }); }
      return;
    case 'wipe': document.getElementById('confirm-dialog').showModal(); return;
    case 'import': openImport(document.getElementById('import-text').value); return;
    case 'backupsave': saveBackup(); return;
    case 'pwdset': rememberPassword(); return;
    case 'pwdcopy': copyPassword(); return;
    case 'pwdown': ownPassword(); return;
    case 'pwdshow': S.showPwd = !S.showPwd; break;
    default: return;
  }
  render();
});
app.addEventListener('toggle', (ev) => {
  const d = ev.target;
  if (d instanceof HTMLDetailsElement && d.dataset.sec) { if (d.open) setOpen.add(d.dataset.sec); else setOpen.delete(d.dataset.sec); }
}, true);
app.addEventListener('change', (ev) => {
  const t = ev.target, st = S.st;
  switch (t.dataset.act) {
    case 'importfile': readBackup(t); return;
    case 'glass': self.Glass?.set(t.checked); return;
    case 'theme': st.theme = ['light', 'dark'].includes(t.value) ? t.value : 'system'; applyTheme(); break;
    case 'lang': self.I18N.setLang(t.value); return;
    case 'bkremind': if (['week', 'month', 'off'].includes(t.value)) { st.backup.remind = t.value; st.backup.asked = null; } break;
    default: return;
  }
  persist(); render();
});

/* ---------- Svep i menyn byter flik (samma i alla appar) ---------- */
(function navSwipe(nav) {
  let t0 = null;
  nav.addEventListener('touchstart', (e) => { const t = e.touches[0]; t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  nav.addEventListener('touchend', (e) => {
    if (!t0) return;
    const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    const items = [...nav.querySelectorAll('.tab')];
    items[items.findIndex((x) => x.matches('.on')) + (dx > 0 ? 1 : -1)]?.click();
  }, { passive: true });
})(tabbar);

/* ---------- Installera, visas igen, service worker ---------- */
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installPrompt = e; if (view === 'settings') render(); });
let filePick = false;
app.addEventListener('click', (ev) => { if (ev.target.id === 'import-file') filePick = true; }, true);
// Rita om när appen visas igen bara om dagen eller den sparade datan ändrats (som Task buddy, D66) – aldrig mitt i en fråga.
const shownSig = () => { let s = today(); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('cb.')) s += '|' + k + '=' + localStorage.getItem(k); } } catch { return Math.random(); } return s; };
let hiddenSig = null;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { hiddenSig = shownSig(); return; }
  if (filePick) { filePick = false; return; }
  const same = hiddenSig !== null && hiddenSig === shownSig(); hiddenSig = null;
  if (!same && !S.quiz && !document.activeElement?.matches?.('input, textarea, select')) render();
  setTimeout(maybeAskBackup, 300);
});

applyTheme();
updateOnline();
go((performance.getEntriesByType('navigation')[0]?.type === 'reload') ? location.hash.slice(1) : CONFIG.startView, false);   // ny start → alltid Kurs; omladdning (språkbyte, ny version) behåller fliken
initData({ persist, render, status, snackbar, view: () => view });
setTimeout(maybeAskBackup, 800);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register(window.trustedTypes ? trustedTypes.createPolicy('sw', { createScriptURL: (u) => (u === 'sw.js' ? u : '') }).createScriptURL('sw.js') : 'sw.js', { updateViaCache: 'none' }).catch(() => { /* appen fungerar ändå */ });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) snackbar('Ny version finns', 'Ladda om', () => location.reload(), 0); });
}
