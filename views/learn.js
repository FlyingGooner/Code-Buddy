// Vy: Kurs – kapitel och lektioner, och lektionen (lager). Kursens text är data (data-no-tr): den översätts inte.
import { lessonDone, chapterProgress, nextLesson, dueCount } from '../store.js';
import { S, IDX, el, bar, today, setOpen } from '../ui.js';

// Lektionens block → element. Bara textContent.
export function blocks(body) {
  return body.map(([k, v]) => {
    if (k === 'h') return el('h3', { class: 'ls-h', text: v });
    if (k === 'code') return el('pre', { class: 'code' }, el('code', { text: v }));
    if (k === 'tip') return el('p', { class: 'tip' }, el('b', { text: '💡 ' }), v);
    if (k === 'list') return el('ul', { class: 'ls-list' }, v.map((x) => el('li', { text: x })));
    if (k === 'table') return el('div', { class: 'tbl-wrap' }, el('table', { class: 'tbl' },
      el('thead', {}, el('tr', {}, v[0].map((x) => el('th', { text: x })))),
      el('tbody', {}, v.slice(1).map((r) => el('tr', {}, r.map((x) => el('td', { text: x })))))));
    return el('p', { text: v });
  });
}
function overview() {
  const all = [...IDX.lessons.values()], done = all.filter((l) => lessonDone(S.st, l.id)).length, due = dueCount(S.st, IDX, today());
  const next = nextLesson(S.st, IDX.course);
  return el('section', { class: 'card hero' },
    el('div', { class: 'hero-row' },
      el('div', {}, el('b', { class: 'big-num', text: `${done}/${all.length}`, 'data-no-tr': '' }), el('span', { class: 'muted small', text: 'lektioner lästa' })),
      el('div', {}, el('b', { class: 'big-num', text: String(due), 'data-no-tr': '' }), el('span', { class: 'muted small', text: 'frågor att öva' }))),
    bar(Math.round(done / all.length * 100)),
    next ? el('button', { class: 'btn-filled pill wide', 'data-act': 'lesson', 'data-id': next.id }, el('span', { text: done ? 'Fortsätt: ' : 'Börja: ' }), el('span', { 'data-no-tr': '', text: next.title }))
      : el('p', { class: 'small', text: 'Du har läst alla lektioner. Öva och gör prov för att hålla kunskaperna levande.' }),
    due ? el('button', { class: 'btn-tonal pill wide', 'data-act': 'practice' }, `Öva nu (${due})`) : null);
}
export function viewLearn() {
  return [
    el('h1', { class: 'view-title', text: 'Kurs' }),
    el('p', { class: 'muted small lead', text: 'SharePoint och SPFx – on‑prem och Online, vad som skiljer och hur du kommer igång.' }),
    overview(),
    IDX.course.map((ch) => {
      const p = chapterProgress(S.st, ch), open = setOpen.has('ch-' + ch.id) || (!p.done && ch === nextLesson(S.st, IDX.course)?.ch);
      return el('details', { class: 'card chapter', 'data-sec': 'ch-' + ch.id, open },
        el('summary', {}, el('span', { class: 'ch-ico', 'aria-hidden': 'true', text: ch.icon }),
          el('span', { class: 'ch-title', 'data-no-tr': '', text: ch.title }),
          el('span', { class: 'ch-prog' + (p.done === p.total ? ' all' : ''), text: `${p.done}/${p.total}`, 'data-no-tr': '' })),
        el('div', { class: 'ls-rows' }, ch.lessons.map((l) => el('button', { class: 'ls-row' + (lessonDone(S.st, l.id) ? ' done' : ''), 'data-act': 'lesson', 'data-id': l.id },
          el('span', { class: 'ls-check', 'aria-hidden': 'true', text: lessonDone(S.st, l.id) ? '✓' : '' }),
          el('span', { class: 'ls-name', 'data-no-tr': '', text: l.title }),
          el('span', { class: 'muted small', text: `${l.quiz.length} frågor` })))));
    }),
  ];
}
// Lektionen (lager): text, sedan Klar → frågorna på lektionen.
export function viewLesson(id) {
  const l = IDX.lessons.get(id);
  if (!l) return el('p', { text: 'Lektionen finns inte.' });
  const all = [...IDX.lessons.values()], i = all.findIndex((x) => x.id === id), next = all[i + 1];
  const done = lessonDone(S.st, id);
  return [
    el('div', { class: 'layer-top' }, el('button', { class: 'btn-text back', 'data-act': 'lessonclose', 'aria-label': 'Tillbaka till kursen', text: '‹ Kurs' })),
    el('article', { class: 'card lesson', 'data-no-tr': '' },
      el('p', { class: 'muted small', text: `${l.ch.icon} ${l.ch.title}` }),
      el('h1', { class: 'ls-title', text: l.title }),
      blocks(l.body)),
    el('section', { class: 'card ls-end' },
      el('button', { class: 'btn-filled pill wide', 'data-act': 'lessondone', 'data-id': id, text: done ? 'Öva frågorna igen' : 'Klar – öva frågorna' }),
      el('p', { class: 'muted small', text: done ? 'Frågorna finns i repetitionen under Öva.' : 'Frågorna läggs sedan i repetitionen under Öva, så att de kommer tillbaka tills du kan dem.' }),
      next ? el('button', { class: 'btn-text', 'data-act': 'lesson', 'data-id': next.id }, el('span', { text: 'Nästa lektion: ' }), el('span', { 'data-no-tr': '', text: next.title })) : null),
  ];
}
