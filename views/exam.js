// Vy: Prov – blandade frågor ur ett kapitel eller hela kursen, med resultat och historik. Påverkar inte repetitionen.
import { EXAM_N, bestExam } from '../store.js';
import { S, IDX, el, shortDate } from '../ui.js';

const chName = (id) => (id === 'all' ? null : IDX.course.find((c) => c.id === id)?.title || id);
export function viewExam() {
  const pick = S.examCh, pool = [...IDX.questions.values()].filter((q) => pick === 'all' || q.ch === pick).length;
  const hist = S.st.exams.slice(-10).reverse();
  return [
    el('h1', { class: 'view-title', text: 'Prov' }),
    el('section', { class: 'card' },
      el('h2', { class: 'card-title', text: 'Välj område' }),
      el('div', { class: 'chips', role: 'group', 'aria-label': 'Område' },
        el('button', { class: 'chip' + (pick === 'all' ? ' on' : ''), 'data-act': 'examch', 'data-id': 'all', 'aria-pressed': String(pick === 'all'), text: 'Hela kursen' }),
        IDX.course.map((c) => el('button', { class: 'chip' + (pick === c.id ? ' on' : ''), 'data-act': 'examch', 'data-id': c.id, 'aria-pressed': String(pick === c.id), 'data-no-tr': '' }, `${c.icon} ${c.title}`))),
      el('button', { class: 'btn-filled pill wide', 'data-act': 'exam', text: `Starta prov (${Math.min(EXAM_N, pool)} frågor)` }),
      el('p', { class: 'muted small', text: 'Frågorna väljs slumpvis, även från lektioner du inte läst. Upp till 4 är kodexempel som är nya varje gång. Provet påverkar inte repetitionen.' }),
      (() => { const b = bestExam(S.st, pick); return b ? el('p', { class: 'small', text: `Bästa resultat: ${b.score}/${b.total} (${shortDate(b.d)})` }) : null; })()),
    hist.length ? el('section', { class: 'card' }, el('h2', { class: 'card-title', text: 'Senaste proven' }),
      el('ul', { class: 'hist' }, hist.map((e) => el('li', {},
        el('span', { class: 'muted small', 'data-no-tr': '', text: shortDate(e.d) }),
        chName(e.ch) ? el('span', { 'data-no-tr': '', text: chName(e.ch) }) : el('span', { text: 'Hela kursen' }),
        el('b', { class: e.score / e.total >= 0.8 ? 'good' : '', 'data-no-tr': '', text: `${e.score}/${e.total}` }))))) : null,
  ];
}
