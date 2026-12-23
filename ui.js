// Delat UI-tillstånd och hjälpare för app.js och views/*.js. Rendering bara via el() (Trusted Types).
import { load, dateKey, parseKey, index } from './store.js';
const fmts = new Map();
export const dfmt = (d, o, l = 'sv-SE') => { const k = l + JSON.stringify(o); let f = fmts.get(k); if (!f) fmts.set(k, (f = new Intl.DateTimeFormat(l, o))); return f.format(d); };

export const today = () => dateKey(new Date());
export const IDX = index();   // kursen som uppslag (data/course.js)
export const S = {
  st: load(),      // data (cb.data)
  lesson: null,    // öppen lektion (lager): lektions-id
  quiz: null,      // pågående övning eller prov (lager): { kind, ch, ids, i, order, picked, right, wrong, done }
  examCh: 'all',   // Prov: valt kapitel
  showPwd: false,
  installPrompt: null,
};
export const setOpen = new Set();   // Inställningar och Kurs: öppna sektioner
const loc = () => self.I18N?.locale?.() || 'sv-SE';
export const shortDate = (k) => dfmt(parseKey(k), { day: 'numeric', month: 'short' }, loc());

/* ---------- DOM (textContent + setAttribute – Trusted Types) ---------- */
const UNSAFE = /^(on|style$|href$|src$|srcset$|action$|formaction$|xlink:href$)/i;
export function el(tag, props = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'text') n.textContent = v;
    else if (k === 'class') n.className = v;
    else if (k === 'value' && (tag === 'input' || tag === 'textarea')) n.value = v;
    else if (UNSAFE.test(k)) throw new Error('el: unsafe attribute ' + k);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat(Infinity)) if (c != null && c !== false) n.append(c);
  return n;
}
// Förloppsstapel. Bredden sätts via CSSOM (style-attribut stoppas av CSP, el() släpper inte igenom dem).
export function bar(pct) {
  const fill = el('span', { class: 'bar-fill' }); fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  return el('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(pct)) }, fill);
}
