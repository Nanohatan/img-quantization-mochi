import { test } from 'node:test';
import assert from 'node:assert/strict';
import iq from 'image-q';

test('static import default - there is no default export in image-q', () => {
  assert.equal(iq, undefined);
});
