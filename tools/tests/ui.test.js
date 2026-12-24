// UI-flöden (T-API) i single-HTML-bygget. "Idag" = today.txt kl. 10:00, tom data (ui-seed.json). Inget nät.
// Kör: node ../template/tools/ui-run.js $PWD code-buddy.html
const q = (s) => document.querySelector(s);
const qa = (s) => [...document.querySelectorAll(s)];
const stored = () => JSON.parse(localStorage.getItem('cb.data') || '{}');
const tab = async (v) => { q(`.tabbar [data-view="${v}"]`).click(); await T.wait(150); };
const back = async () => { history.back(); await T.real(250); };
// Svara på aktuell fråga med första alternativet (flerval: markera och tryck Svara), sedan Nästa.
const answerFirst = async (ms = 40) => { qa('.answer')[0].click(); await T.wait(ms); if (q('[data-act="msubmit"]')) { q('[data-act="msubmit"]').click(); await T.wait(ms); } q('[data-act="qnext"]').click(); await T.wait(ms); };

T.test('startar i Kurs: översikt och kapitel, inget att öva', async () => {
  T.ok(/^v\d+\.\d+\.\d+$/.test(q('#version').textContent), 'version');
  T.ok(q('main .hero') && /0\/\d+/.test(q('.hero .big-num').textContent), 'lektioner lästa 0/n');
  T.ok(qa('.chapter').length >= 7, 'kapitlen');
  T.ok(q('.chapter[open]'), 'första kapitlet öppet');
  T.ok(!q('.tabbar .tab-badge:not([hidden])'), 'ingen siffra på Öva');
});
T.test('lektion: öppnas som lager, Bakåt stänger den', async () => {
  q('.hero [data-act="lesson"]').click(); await T.wait(150);
  T.ok(q('.lesson .ls-title') && q('.lesson .ls-title').textContent === 'Vad är SharePoint?', 'första lektionen');
  T.ok(q('.lesson [data-no-tr]') || q('.lesson[data-no-tr]'), 'kursens text översätts inte');
  await back();
  T.ok(q('.hero') && !q('.lesson'), 'tillbaka i Kurs');
});
T.test('Klar – öva frågorna: tre frågor, svar visar förklaring, resultatet sparas i repetitionen', async () => {
  q('.hero [data-act="lesson"]').click(); await T.wait(150);
  q('[data-act="lessondone"]').click(); await T.wait(150);
  T.ok(stored().done['sp-1'], 'lektionen markerad läst');
  T.ok(/fråga 1 av 3/.test(q('.layer-top').textContent), q('.layer-top').textContent);
  for (let i = 0; i < 3; i++) {
    const btns = qa('.answer'); T.ok(btns.length >= 2 && btns.every((b) => !b.disabled), 'svarsknappar');
    btns[0].click(); await T.wait(100);
    T.ok(q('.why') && q('.answer.right'), 'rätt svar och förklaring visas');
    T.ok(qa('.answer').every((b) => b.disabled), 'kan inte svara två gånger');
    q('[data-act="qnext"]').click(); await T.wait(100);
  }
  T.ok(q('.result .res-num') && /\d\/3/.test(q('.res-num').textContent), 'resultatet');
  const cards = stored().cards;
  T.eq(Object.keys(cards).sort(), ['sp-1-1', 'sp-1-2', 'sp-1-3']);
  T.ok(Object.values(cards).every((c) => c.n === 1), 'ett svar per fråga');
  q('.result ~ button[data-act="quizclose"], button.wide[data-act="quizclose"]').click(); await T.wait(150);
  T.ok(q('.lesson'), 'tillbaka i lektionen');
  q('[data-act="lessonclose"]').click(); await T.wait(150);
  T.ok(q('.ls-row.done'), 'bocken i kapitlet');
});
T.test('Öva: frågor som svarades fel finns imorgon, inte idag; rutorna visar lådorna', async () => {
  await tab('practice');
  T.ok(q('.boxes') && qa('.box').length === 6, 'sex lådor');
  const due = Number(q('.hero .big-num').textContent);
  T.eq(due, 0, 'inget att öva samma dag efter svaren');
});
T.test('Prov: välj kapitel, tio frågor, resultatet i historiken; repetitionen orörd', async () => {
  await tab('exam');
  const before = JSON.stringify(stored().cards);
  q('[data-act="examch"][data-id="onprem"]').click(); await T.wait(100);
  T.ok(q('[data-act="examch"][data-id="onprem"]').classList.contains('on'), 'kapitlet valt');
  q('[data-act="exam"]').click(); await T.wait(150);
  T.ok(/Prov · fråga 1 av 10/.test(q('.layer-top').textContent), q('.layer-top').textContent);
  for (let i = 0; i < 10; i++) await answerFirst(50);
  T.ok(q('.result'), 'resultatet');
  T.eq(JSON.stringify(stored().cards), before, 'provet ändrar inte repetitionen');
  q('button.wide[data-act="quizclose"]').click(); await T.wait(150);
  T.ok(q('.hist li') && /\d+\/10/.test(q('.hist li').textContent), 'provet i historiken');
  T.eq(stored().exams.length, 1);
});
T.test('Avbryt mitt i ett prov: inget sparas', async () => {
  q('[data-act="exam"]').click(); await T.wait(150);
  qa('.answer')[0].click(); await T.wait(50);
  q('.layer-top [data-act="quizclose"]').click(); await T.wait(150);
  T.ok(!q('.question'), 'provet stängt'); T.eq(stored().exams.length, 1);
});
T.test('Kodträning: tio genererade frågor, nya exempel nästa omgång, räknas per ämne', async () => {
  await T.real(450);   // förra testets Bakåt (history.go) hinner klart
  await tab('practice');
  T.ok(q('.drill') && qa('.gen-row').length >= 9, 'kortet Kodträning med ämnen');
  const total = () => Object.values(stored().gen || {}).reduce((s, x) => s + x.n, 0), before = total();
  q('.drill > [data-act="drill"]').click(); await T.wait(150);
  T.ok(/Kodträning · fråga 1 av 10/.test(q('.layer-top').textContent) && q('.gen-tag') && q('.question .code'), 'genererad fråga med kod');
  const first = [];
  for (let i = 0; i < 10; i++) { first.push(q('.question .code').textContent); await answerFirst(); }
  T.ok(q('.result') && q('.result ~ [data-act="drill"]'), 'resultat och Träna igen');
  T.eq(total() - before, 10, 'tio svar räknade');
  q('.result ~ [data-act="drill"]').click(); await T.wait(150);
  const again = []; for (let i = 0; i < 3; i++) { again.push(q('.question .code').textContent); await answerFirst(30); }
  T.ok(again.some((c) => !first.includes(c)), 'nya kodexempel');
  q('.layer-top [data-act="quizclose"]').click(); await T.real(450);
  q('.gen-row[data-id="g-semver"]').click(); await T.wait(150);
  T.ok(/package\.json/.test(q('.question .code').textContent), 'ett ämne i taget');
  q('.layer-top [data-act="quizclose"]').click(); await T.real(450);
  T.ok(qa('.gen-stat').some((s) => /\d+\/\d+/.test(s.textContent)), 'resultat per ämne');
});
T.test('Flerval: markera flera, Svara rättar, missade visas', async () => {
  await T.real(450);
  await tab('practice');
  q('.gen-row[data-id="g-same-if"]').click(); await T.wait(150);
  T.ok(q('.multi-hint') && q('.code-answers') && q('[data-act="msubmit"]').disabled, 'flerval med kodsvar, Svara avstängd utan val');

  qa('.answer')[0].click(); await T.wait(60); qa('.answer')[1].click(); await T.wait(60);
  T.eq(qa('.answer[aria-pressed="true"]').length, 2, 'två markerade');
  q('.answer[aria-pressed="true"]').click(); await T.wait(60);
  T.eq(qa('.answer[aria-pressed="true"]').length, 1, 'avmarkera');
  T.ok(!q('[data-act="msubmit"]').disabled, 'Svara går');
  q('[data-act="msubmit"]').click(); await T.wait(100);
  T.ok(q('.why') && qa('.answer').every((b) => b.disabled), 'rättat');
  const rights = qa('.answer.right, .answer.missed').length;
  T.ok(rights >= 1 && rights <= 3, 'rätta alternativ visas (valda eller missade)');
  T.ok(qa('.answer.sel').length === 0, 'inga kvar i markerat läge');
  q('.layer-top [data-act="quizclose"]').click(); await T.real(450);
});
T.test('Inställningar: tema och backup-kort; Radera all data', async () => {
  await tab('settings');
  T.ok(q('[data-act="theme"]') && q('[data-act="backupsave"]') && q('.dl-app'), 'tema, backup och Alla mina appar');
  q('[data-act="wipe"]').click(); await T.wait(100);
  q('#cd-ok').click(); await T.wait(150);
  T.eq(localStorage.getItem('cb.data'), null, 'datan borta');
  await tab('learn');
  T.ok(/^0\//.test(q('.hero .big-num').textContent), 'börjar om');
});
