import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as iq from 'image-q';

test('static import as namespace', () => {
  assert.notEqual(iq.distance.Euclidean, undefined);
});
