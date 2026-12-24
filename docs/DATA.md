# Code buddy – data

## I telefonen (localStorage, prefix `cb.`)
| Nyckel | Innehåll | Backup |
|---|---|---|
| `cb.data` | `{ version, done: {lektions-id: datum}, cards: {fråge-id: {box 0–5, due, n, ok}}, gen: {generator-id: {n, ok}} (högst 100), exams: [{d, ch, score, total}] (högst 200), theme, backup }` – se `validate()` och `EXPORT_SCHEMA` i `store.js` | Ja (krypterad, U5) |
| `cb.lang`, `cb.pwd`, `cb.pwdoff`, `cb.install` | språk, backup-koden, installera-raden | Nej |

`sessionStorage` bara för startskyddets flagga `cb.bootfix`. Radera all data tar bort alla `cb.`-nycklar och inget annat. Ingen data lämnar telefonen: inga anrop (`connect-src 'none'`).

## Validering
Id med fel form (inte `[a-z0-9-]`) tas bort vid inläsning; kort för frågor som tagits bort ur kursen ignoreras vid övning. Datum `ÅÅÅÅ-MM-DD`. Import högst 500 000 tecken; fel app eller format → tydligt fel, inget ändras.
