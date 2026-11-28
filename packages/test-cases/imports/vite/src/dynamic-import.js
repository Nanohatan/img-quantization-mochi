import { test } from 'node:test';
import assert from 'node:assert/strict';

test('dynamic import', async () => {
  const iq = await import('image-q');
  assert.notEqual(iq.distance.Euclidean, undefined);
});
