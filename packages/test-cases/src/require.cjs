// CJS consumer of image-q. image-q is ESM only, so this checks `require(esm)`
// (Node.js 20.19+ / 22.12+).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const iq = require('image-q');

test('static require', () => {
  assert.notEqual(iq.distance.Euclidean, undefined);
});

test('distance coefficients survive the build in the CJS build (issue 95)', () => {
  const euclidean = new iq.distance.Euclidean();
  for (const key of ['_kR', '_kG', '_kB', '_kA']) {
    assert.equal(typeof euclidean[key], 'number', key);
  }
});
