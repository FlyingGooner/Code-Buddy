// Vy: Inställningar – Allmänt (språk och tema), Data (backup, radera), Alla mina appar, Hjälp. Mönster från Power buddy.
import { addDays } from '../store.js';
import { S, setOpen, el, today, shortDate } from '../ui.js';
import { hasData, savedPassword } from './data.js';

// Hjälp i appen: <template id="help-tpl"> i index.html (byggd från docs/MANUAL.md), klonas – tolkas aldrig som HTML-text.
function helpCard() {
  const frag = document.importNode((document.getElementById(self.I18N.lang() === 'en' ? 'help-tpl-en' : 'help-tpl') || document.getElementById('help-tpl')).content, true);
  const sec = frag.querySelector('.help');
  const wrap = el('details', { class: 'card set-sec help help-wrap', 'data-sec': 'help', open: setOpen.has('help') },
    el('summary', { class: 'help-title' }, el('span', { class: 'set-title', text: 'Hjälp och manual' }), el('span', { class: 'set-hint', text: 'Så funkar appen' })));
  if (sec) { sec.querySelector('h2')?.remove(); wrap.append(...sec.childNodes); }
  return wrap;
}
function appsList() {
  return el('div', { class: 'dl-src' }, self.appsRows('Code-Buddy'),
    el('p', { class: 'small', text: 'Spara som app: Android (Chrome) – tryck ⋮ och välj Installera app. iPhone (Safari) – tryck Dela och välj Lägg till på hemskärmen.' }),
    el('p', { class: 'muted small', text: 'Ladda ner (HTML) ger hela appen i en enda fil som fungerar utan nät.' }));
}
function pwdBox() {
  const p = savedPassword();
  return el('div', { class: 'pwd-card' },
    el('div', { class: 'pwd-head' }, el('span', { text: '🔑 Din kod' }),
      el('button', { class: 'link', 'data-act': 'pwdshow', 'aria-pressed': S.showPwd ? 'true' : 'false', text: S.showPwd ? 'Dölj' : 'Visa' }),
      el('button', { class: 'link', 'data-act': 'pwdcopy', text: 'Kopiera' }),
      el('button', { class: 'link', 'data-act': 'pwdset', text: 'Ny kod' })),
    S.showPwd && p ? el('p', { class: 'pwd-show', 'data-no-tr': '', text: p }) : null,
    el('p', { class: 'muted small pwd-note', text: 'Backupen låses med koden. Spara den i din lösenordshanterare.' }));
}
const sel = (act, label, opts, val) => el('label', { class: 'goal-row' }, el('span', { text: label }),
  el('select', { 'data-act': act, 'aria-label': label }, opts.map(([v, l]) => el('option', { value: v, selected: String(v) === String(val), text: l }))));
export function viewSettings() {
  const st = S.st;
  const sec = (id, title, hint, ...kids) => el('details', { class: 'card set-sec', 'data-sec': id, open: setOpen.has(id) },
    el('summary', {}, el('span', { class: 'set-title', text: title }), hint ? el('span', { class: 'set-hint', text: hint }) : null),
    el('div', { class: 'set-body' }, kids));
  const last = st.backup.last, old = !last || addDays(last, 30) <= today();
  let installed = false;
  try { installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { /* old browser */ }
  return [
    el('h1', { class: 'view-title', text: 'Inställningar' }),
    sec('lang', 'Språk och tema', self.I18N.LANGS[self.I18N.lang()],
      el('label', { class: 'goal-row' }, el('span', { text: 'Språk' }),
        el('select', { 'data-act': 'lang', 'aria-label': 'Språk' },
          Object.entries(self.I18N.LANGS).map(([v, l]) => el('option', { value: v, selected: self.I18N.lang() === v, text: l, 'data-no-tr': '' })))),
      el('p', { class: 'muted small', text: 'Lektionerna och frågorna är på svenska, med facktermer och kommandon på engelska.' }),
      sel('theme', 'Tema', [['system', 'Som telefonen'], ['light', 'Ljust'], ['dark', 'Mörkt']], st.theme),
      el('label', { class: 'goal-row' }, el('span', { text: 'Genomskinligt glas' }),
        el('input', { type: 'checkbox', role: 'switch', 'data-act': 'glass', checked: self.Glass ? self.Glass.on : true, 'aria-label': 'Genomskinligt glas' }))),
    sec('data', 'Data', 'Backup, radera',
      installed ? null : el('p', { class: 'small bk-warn', text: 'Appen är inte installerad. På iPhone kan Safari rensa datan för sidor du inte besökt på ett tag – lägg appen på hemskärmen och spara backup ibland.' }),
      el('p', { class: 'bk-status' + (old && hasData() ? ' bk-old' : '') }, last ? `Senaste backup: ${shortDate(last)}` : 'Ingen backup sparad än',
        el('small', { text: 'Backupen innehåller lästa lektioner, repetitionen, kodträningen och provresultat.' })),
      el('div', { class: 'data-actions' },
        el('button', { class: 'btn-file btn-filled', 'data-act': 'backupsave', text: 'Spara backup-fil' }),
        el('label', { class: 'btn-file' }, 'Läs in backup-fil', el('input', { type: 'file', id: 'import-file', accept: '.txt,.json', 'data-act': 'importfile' }))),
      pwdBox(),
      el('p', { class: 'import-error small', id: 'import-error', role: 'alert' }),
      el('details', { class: 'data-more', 'data-sec': 'data-more', open: setOpen.has('data-more') }, el('summary', { text: 'Fler val' }),
        el('details', { class: 'data-text' }, el('summary', { text: 'Klistra in text' }),
          el('label', { class: 'data-box' }, el('span', { class: 'small', text: 'Importera (ersätter din data)' }),
            el('textarea', { id: 'import-text', rows: 3, autocomplete: 'off', spellcheck: 'false', placeholder: self.I18N.tr('Klistra in innehållet i en backup-fil') })),
          el('button', { class: 'link', 'data-act': 'import', text: 'Importera' })),
        sel('bkremind', 'Påminn om backup', [['week', 'Varje vecka'], ['month', 'Varje månad'], ['off', 'Aldrig']], st.backup.remind),
        el('button', { class: 'link pwd-own', 'data-act': 'pwdown', text: 'Välj egen kod' }),
        el('p', { class: 'muted small', text: 'Din data finns bara i den här webbläsaren. Läs in backup-filen på en annan enhet för att flytta den.' }),
        el('button', { class: 'link danger', 'data-act': 'wipe', text: 'Radera all data' }))),
    S.installPrompt ? el('section', { class: 'card' }, el('button', { class: 'primary', 'data-act': 'install', text: 'Installera appen' })) : null,
    sec('apps', 'Alla mina appar', 'Öppna, ladda ner, GitHub', appsList()),
    helpCard(),
    el('p', { class: 'muted small center', text: 'Fakta om versioner kommer från Microsofts dokumentation för SharePoint Framework.' }),
    el('p', { class: 'muted small center', text: `Code buddy v${self.APP_VERSION} · inget konto, skickar inget om dig` }),
  ];
}
