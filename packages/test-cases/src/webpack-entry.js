// webpack entry: the ESM cases, plus what webpack allows and Vite does not
// (a default import of a module without a default export, and `require` in ESM).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import iq from 'image-q';
import './cases.mjs';

test('static import default - there is no default export in image-q', () => {
  assert.equal(iq, undefined);
});

test('static require', () => {
  const required = require('image-q');
  assert.notEqual(required.distance.Euclidean, undefined);
});
