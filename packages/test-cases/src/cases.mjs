// ESM consumer of image-q. Run directly by Node, and bundled by Vite and webpack.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as iq from 'image-q';
import { distance } from 'image-q';
import * as dom from 'image-q/dom';
import './quantize.mjs';

test('static import as namespace', () => {
  assert.notEqual(iq.distance.Euclidean, undefined);
});

test('static import of named export', () => {
  assert.notEqual(distance.Euclidean, undefined);
});

test('the image-q/dom entry point resolves', () => {
  // Only checks the export: the functions need a DOM, which Node.js does not have
  assert.equal(typeof dom.fromHTMLImageElement, 'function');
  assert.equal(typeof dom.fromHTMLCanvasElement, 'function');
});

test('dynamic import', async () => {
  const dynamic = await import('image-q');
  assert.notEqual(dynamic.distance.Euclidean, undefined);
});

// Regression for upstream issue 95 (image-q 3.0.5):
// https://github.com/ibezkrovnyi/image-quantization/issues/95
// The base class constructor calls _setDefaults(), which sets these fields on the
// subclass. If the build emits them as class fields, they are reset to undefined
// after the constructor, every distance becomes NaN and the output is broken.
// Only the built dist can show this; jest runs src through ts-jest and cannot.
test('distance coefficients survive the build (issue 95)', () => {
  const euclidean = new iq.distance.Euclidean();
  for (const key of ['_kR', '_kG', '_kB', '_kA']) {
    assert.equal(typeof euclidean[key], 'number', key);
  }
});
