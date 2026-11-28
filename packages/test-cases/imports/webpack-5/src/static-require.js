import { test } from 'node:test';
import assert from 'node:assert/strict';
const iq = require('image-q');

test('static require', () => {
  assert.notEqual(iq.distance.Euclidean, undefined);
});
