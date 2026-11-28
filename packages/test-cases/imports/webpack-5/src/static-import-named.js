import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distance } from 'image-q';

test('static import of named export', () => {
  assert.notEqual(distance.Euclidean, undefined);
});
