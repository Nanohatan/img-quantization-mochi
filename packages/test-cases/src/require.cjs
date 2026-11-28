// CJS consumer of image-q (the `require` condition of its exports).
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
