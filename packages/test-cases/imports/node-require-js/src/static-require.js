const { test } = require('node:test');
const assert = require('node:assert/strict');
const iq = require('image-q');

test('static require', () => {
  assert.notEqual(iq.distance.Euclidean, undefined);
});
