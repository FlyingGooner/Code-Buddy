// nav.js – ren navigeringslogik för Bakåt (samma mönster som Task buddy). Ingen DOM, ingen lagring: testas i Node
// (tools/tests/nav.node.mjs). Lager, översta först: övning/prov (quiz), lektion (lesson).
export function topLayer(S) {
  if (S.quiz) return 'quiz';
  if (S.lesson) return 'lesson';
  return null;
}
export const layerDepth = (S) => (S.quiz ? 1 : 0) + (S.lesson ? 1 : 0);
// Stänger det översta lagret. true om något stängdes.
export function closeTop(S) {
  const l = topLayer(S);
  if (l === 'quiz') S.quiz = null;
  else if (l === 'lesson') S.lesson = null;
  return l !== null;
}
