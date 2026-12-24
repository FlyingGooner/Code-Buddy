// Vy: en övning eller ett prov (lager). En fråga i taget; efter svaret visas rätt svar och förklaringen. Sist resultatet.
import { S, IDX, el, bar } from '../ui.js';
import { blocks } from './learn.js';

const KIND = { practice: 'Övning', lesson: 'Lektionens frågor', exam: 'Prov', drill: 'Kodträning' };
export function viewQuiz() {
  const z = S.quiz;
  if (z.done) return result(z);
  const q = z.items[z.i];
  if (!q) return el('p', { text: 'Frågan finns inte.' });
  const picked = z.picked;
  return [
    el('div', { class: 'layer-top' }, el('button', { class: 'btn-text back', 'data-act': 'quizclose', text: '✕ Avbryt' }),
      el('span', { class: 'muted small', text: `${KIND[z.kind]} · fråga ${z.i + 1} av ${z.items.length}` })),
    bar(Math.round(z.i / z.items.length * 100)),
    el('section', { class: 'card question' },
      q.gen ? el('p', { class: 'gen-tag', text: '🎲 Nytt kodexempel varje gång' }) : null,
      el('h2', { class: 'q-text', 'data-no-tr': '', text: q.q }),
      q.code ? el('pre', { class: 'code', 'data-no-tr': '' }, el('code', { text: q.code })) : null,
      q.multi ? el('p', { class: 'multi-hint small', text: 'Flera kan vara rätt – markera alla som stämmer och tryck Svara.' }) : null,
      el('div', { class: 'answers' + (q.codeAns ? ' code-answers' : ''), role: 'group' }, z.order.map((o) => answerBtn(q, o, z))),
      q.multi && picked == null ? el('button', { class: 'btn-filled pill wide', 'data-act': 'msubmit', disabled: !z.sel.length, text: 'Svara' }) : null,
      picked != null ? el('div', { class: 'why ' + (isRight(q, picked) ? 'ok' : 'no') },
        el('b', { text: isRight(q, picked) ? 'Rätt!' : 'Inte riktigt' }), el('p', { 'data-no-tr': '', text: q.why }),
        q.notes?.length ? el('ul', { class: 'why-notes', 'data-no-tr': '' }, q.notes.map((n) => el('li', { text: n }))) : null) : null,
      picked != null ? el('button', { class: 'btn-filled pill wide', 'data-act': 'qnext', text: z.i + 1 < z.items.length ? 'Nästa fråga' : 'Se resultatet' }) : null),
  ];
}
const isRight = (q, p) => (q.multi ? p.length === q.ok.length && q.ok.every((k) => p.includes(k)) : p === q.ok);
const good = (q, i) => (q.multi ? q.ok.includes(i) : i === q.ok);
// Ett svarsalternativ. Flerval före svar: markerad/omarkerad (aria-pressed). Efter svar: ✓ rätt valt, ✕ fel valt, ○ rätt men missat.
function answerBtn(q, o, z) {
  const picked = z.picked, chosen = q.multi ? (picked ?? z.sel).includes(o.i) : o.i === picked;
  let cls = '', mark = '';
  if (picked == null) { if (q.multi) { cls = chosen ? ' sel' : ''; mark = chosen ? '☑' : '☐'; } }
  else if (good(q, o.i)) { cls = chosen || !q.multi ? ' right' : ' missed'; mark = chosen || !q.multi ? '✓' : '○'; }
  else if (chosen) { cls = ' wrong'; mark = '✕'; }
  else cls = ' dim';
  const text = q.codeAns ? el('code', { class: 'a-code', text: o.text }) : el('span', { text: o.text });
  return el('button', { class: 'answer' + cls, 'data-act': 'answer', 'data-i': String(o.i), disabled: picked != null, 'data-no-tr': '',
    'aria-pressed': q.multi && picked == null ? String(chosen) : null },
    el('span', { class: 'a-mark', 'aria-hidden': 'true', text: mark }), text,
    cls === ' missed' ? el('span', { class: 'sr-only', text: 'Rätt, men inte markerad' }) : cls === ' wrong' ? el('span', { class: 'sr-only', text: 'Fel' }) : null);
}
function result(z) {
  const n = z.items.length, pct = Math.round(z.right / n * 100);
  const grade = pct === 100 ? 'Alla rätt! 🎉' : pct >= 80 ? 'Mycket bra!' : pct >= 50 ? 'Bra jobbat' : 'Fortsätt öva';
  return [
    el('div', { class: 'layer-top' }, el('button', { class: 'btn-text back', 'data-act': 'quizclose', text: '‹ Klar' })),
    el('section', { class: 'card result' },
      el('p', { class: 'muted small', text: KIND[z.kind] }),
      el('b', { class: 'res-num', 'data-no-tr': '', text: `${z.right}/${n}` }),
      el('p', { class: 'res-grade', text: grade }),
      z.kind === 'drill' ? el('p', { class: 'muted small', text: 'Nästa omgång får nya kodexempel.' })
        : z.kind === 'exam' ? null : el('p', { class: 'muted small', text: 'Frågor du svarade fel på kommer tillbaka imorgon. Rätt svar flyttar frågan längre fram.' })),
    z.kind === 'drill' ? el('button', { class: 'btn-tonal pill wide', 'data-act': 'drill', text: 'Träna igen' }) : null,
    z.wrong.length ? el('section', { class: 'card' }, el('h2', { class: 'card-title', text: 'Att titta på igen' }),
      z.wrong.map((k) => { const q = z.items[k]; return q ? el('div', { class: 'miss', 'data-no-tr': '' },
        el('p', { class: 'miss-q', text: q.q }), q.code ? el('pre', { class: 'code' }, el('code', { text: q.code })) : null,
        (q.multi ? q.ok : [q.ok]).map((k) => el('p', { class: 'miss-a' + (q.codeAns ? ' a-code' : '') }, el('b', { text: '✓ ' }), q.a[k])), el('p', { class: 'muted small', text: [q.why, ...(q.notes || [])].join(' ') }),
        el('button', { class: 'btn-text', 'data-act': 'lesson', 'data-id': q.lesson }, el('span', { text: 'Läs lektionen: ' }), el('span', { text: IDX.lessons.get(q.lesson)?.title || '' }))) : null; })) : null,
    el('button', { class: 'btn-filled pill wide', 'data-act': 'quizclose', text: 'Klar' }),
  ];
}
export { blocks };
