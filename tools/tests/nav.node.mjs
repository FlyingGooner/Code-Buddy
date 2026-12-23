// Node-tester (node:test) för nav.js – den rena Bakåt-logiken. Kör: node --test tools/tests/nav.node.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { topLayer, layerDepth, closeTop } from '../../nav.js';

test('bakåt: övningen ligger över lektionen', () => {
  assert.equal(topLayer({ quiz: { ids: [] }, lesson: 'sp-1' }), 'quiz');
  assert.equal(topLayer({ lesson: 'sp-1' }), 'lesson');
  assert.equal(topLayer({}), null);
});
test('bakåt: ett lager i taget, sedan inget mer', () => {
  const S = { quiz: { ids: [] }, lesson: 'sp-1' };
  assert.equal(layerDepth(S), 2);
  assert.equal(closeTop(S), true); assert.equal(S.quiz, null); assert.equal(S.lesson, 'sp-1');
  assert.equal(closeTop(S), true); assert.equal(S.lesson, null);
  assert.equal(closeTop(S), false, 'dubbeltryck på Bakåt stänger inget mer');
  assert.equal(layerDepth(S), 0);
});
