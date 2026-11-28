import { test } from 'node:test';
import assert from 'node:assert/strict';

const bugURL = 'https://github.com/ibezkrovnyi/image-quantization/issues/95';

test(`Make sure bug is fixed in workspace version of image-q (see ${bugURL} for details)`, async () => {
  const iq = await import('image-q');
  const distance = new iq.distance.Euclidean();
  assert.notEqual(distance._kR, undefined);
  assert.notEqual(distance._kG, undefined);
  assert.notEqual(distance._kB, undefined);
  assert.notEqual(distance._kA, undefined);
});

test(`Reproduce bug in image-q@3.0.5 (see ${bugURL} for details)`, async () => {
  const iq = await import('image-q-bad');
  const distance = new iq.distance.Euclidean();
  assert.equal(distance._kR, undefined);
  assert.equal(distance._kG, undefined);
  assert.equal(distance._kB, undefined);
  assert.equal(distance._kA, undefined);
});
