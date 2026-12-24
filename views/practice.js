// Vy: Öva – repetition med lådor (Leitner). Frågor från lästa lektioner kommer tillbaka med längre och längre mellanrum.
import { dueCount, BOXES, PRACTICE_N } from '../store.js';
import { S, IDX, el, today, shortDate } from '../ui.js';
import { GENS } from '../gen.js';

export function viewPractice() {
  const due = dueCount(S.st, IDX, today());
  const cards = Object.entries(S.st.cards).filter(([id]) => IDX.questions.has(id));
  const box = BOXES.map((_, b) => cards.filter(([, c]) => c.box === b).length);
  const n = cards.reduce((s, [, c]) => s + c.n, 0), ok = cards.reduce((s, [, c]) => s + c.ok, 0);
  const nextDue = cards.map(([, c]) => c.due).filter((d) => d > today()).sort()[0];
  return [
    el('h1', { class: 'view-title', text: 'Öva' }),
    el('section', { class: 'card hero' },
      cards.length ? [
        el('b', { class: 'big-num', 'data-no-tr': '', text: String(due) }), el('span', { class: 'muted small', text: 'frågor att öva idag' }),
        due ? el('button', { class: 'btn-filled pill wide', 'data-act': 'practice', text: `Öva ${Math.min(due, PRACTICE_N)} frågor` })
          : el('p', { class: 'small', text: nextDue ? `Inget att öva idag. Nästa repetition: ${shortDate(nextDue)}.` : 'Inget att öva idag.' })]
        : [el('p', { text: 'Läs en lektion under Kurs. Frågorna hamnar sedan här och kommer tillbaka tills du kan dem.' }),
          el('button', { class: 'btn-filled pill wide', 'data-act': 'golearn', text: 'Till kursen' })]),
    cards.length ? el('section', { class: 'card' },
      el('h2', { class: 'card-title', text: 'Så sitter frågorna' }),
      el('div', { class: 'boxes' }, box.map((c, b) => el('div', { class: 'box b' + b },
        el('b', { 'data-no-tr': '', text: String(c) }), el('span', { class: 'small', text: b === 0 ? 'Nya/fel' : b === BOXES.length - 1 ? 'Säkra' : `${BOXES[b]} d` })))),
      el('p', { class: 'muted small', text: 'Rätt svar flyttar frågan ett steg åt höger, och den kommer tillbaka efter 1, 3, 7, 14 och 30 dagar. Fel svar flyttar den till början igen.' }),
      n ? el('p', { class: 'small', text: `${n} svar totalt, ${Math.round(ok / n * 100)} % rätt.` }) : null) : null,
    drillCard(),
  ];
}
// Kodträning: genererade frågor med nya kodexempel varje gång, per ämne. Fungerar utan lästa lektioner.
function drillCard() {
  const st = S.st.gen;
  return el('section', { class: 'card drill' },
    el('h2', { class: 'card-title', text: '🎲 Kodträning' }),
    el('p', { class: 'muted small', text: 'Nya kodexempel varje gång – samma begrepp, andra namn, tal och varianter. Räknas inte in i repetitionen.' }),
    el('button', { class: 'btn-filled pill wide', 'data-act': 'drill', text: 'Träna 10 kodfrågor' }),
    el('div', { class: 'gen-rows' }, GENS.map((g) => {
      const r = Object.hasOwn(st, g.id) ? st[g.id] : null;
      return el('button', { class: 'gen-row', 'data-act': 'drill', 'data-id': g.id },
        el('span', { class: 'gen-name', 'data-no-tr': '', text: g.title }),
        el('span', { class: 'gen-stat' + (r && r.n >= 3 ? (r.ok / r.n >= 0.8 ? ' good' : r.ok / r.n < 0.5 ? ' weak' : '') : ''), 'data-no-tr': '', text: r ? `${r.ok}/${r.n}` : '–' }),
        el('span', { class: 'gen-go', 'aria-hidden': 'true', text: '›' }));
    })));
}
