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
      el('div', { class: 'answers', role: 'group' }, z.order.map((o) => {
        const cls = picked == null ? '' : o.i === q.ok ? ' right' : o.i === picked ? ' wrong' : ' dim';
        return el('button', { class: 'answer' + cls, 'data-act': 'answer', 'data-i': String(o.i), disabled: picked != null, 'data-no-tr': '' },
          el('span', { class: 'a-mark', 'aria-hidden': 'true', text: picked == null ? '' : o.i === q.ok ? '✓' : o.i === picked ? '✕' : '' }), el('span', { text: o.text }));
      })),
      picked != null ? el('div', { class: 'why ' + (picked === q.ok ? 'ok' : 'no') },
        el('b', { text: picked === q.ok ? 'Rätt!' : 'Inte riktigt' }), el('p', { 'data-no-tr': '', text: q.why })) : null,
      picked != null ? el('button', { class: 'btn-filled pill wide', 'data-act': 'qnext', text: z.i + 1 < z.items.length ? 'Nästa fråga' : 'Se resultatet' }) : null),
  ];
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
        el('p', { class: 'miss-a' }, el('b', { text: '✓ ' }), q.a[q.ok]), el('p', { class: 'muted small', text: q.why }),
        el('button', { class: 'btn-text', 'data-act': 'lesson', 'data-id': q.lesson }, el('span', { text: 'Läs lektionen: ' }), el('span', { text: IDX.lessons.get(q.lesson)?.title || '' }))) : null; })) : null,
    el('button', { class: 'btn-filled pill wide', 'data-act': 'quizclose', text: 'Klar' }),
  ];
}
export { blocks };
