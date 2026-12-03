# Changelog

Changes in this fork ([Nanohatan/img-quantization-mochi](https://github.com/Nanohatan/img-quantization-mochi)).
For the history of the original `image-q` (up to 4.0.0), see the "Changelog" and
"Breaking changes" sections of the [README](README.md).

The quantization algorithms are unchanged: the original snapshot tests still pass.

## 0.2.0

Breaking release: modern runtimes only, ES modules only, a cleaner API.

### Breaking changes

- **ES modules only.** The package is `"type": "module"` and ships `dist/index.js`
  (ES2022), built by `tsc`, one file per module. The CommonJS build and the esbuild
  bundle are gone. CommonJS code can still `require()` it on Node.js 20.19+ / 22.12+
  (`require(esm)`).
- **Browser helpers moved to `image-q/dom`.** `PointContainer.fromHTMLImageElement`
  and `PointContainer.fromHTMLCanvasElement` are now the functions
  `fromHTMLImageElement` and `fromHTMLCanvasElement` of the `image-q/dom` entry point.
  The main entry point has no DOM code.
- **`PointContainer.fromBuffer` removed.** Pass the `Buffer` to
  `PointContainer.fromUint8Array` (a `Buffer` is a `Uint8Array`).
- **`Point` factories renamed:** `createByRGBA` → `fromRGBA`, `createByUint32` →
  `fromUint32`, `createByQuadruplet` → `fromQuadruplet`. The instance method
  `point.from(other)` is now `point.copyFrom(other)`.
- **Enums are now plain objects** (`as const`): `image.ErrorDiffusionArrayKernel` and
  `constants.bt709.Y` / `x` / `y`. Property access and the numeric values are the
  same; the reverse mapping (`ErrorDiffusionArrayKernel[2] === 'Stucki'`) is gone.
- **`@types/node` is no longer a dependency** (it was only needed for `fromBuffer`).

### Fixed

- `PointContainer.fromUint8Array` read the whole underlying `ArrayBuffer` instead of
  the bytes of the given view, which gave wrong pixels for a `subarray()` or a pooled
  `Buffer`. It now reads only `byteOffset` .. `byteOffset + byteLength`.

### Changed

- The async API (`buildPalette`, `applyPalette`) schedules its steps with
  `MessageChannel` (falls back to `setTimeout(0)`) instead of `setImmediate` /
  `process.nextTick`. Same results; in browsers the steps are no longer delayed by the
  4 ms `setTimeout` clamp.
- `PointContainer.fromImageData` accepts any `{ width, height, data }`, such as the
  image data of node-canvas.

### Migration from image-q 4.x / 0.1.0

| Before                                                  | After                                                                                  |
| :------------------------------------------------------ | :------------------------------------------------------------------------------------- |
| `const iq = require('image-q')` (Node.js < 20.19)       | Node.js 20.19+ / 22.12+, or `import * as iq from 'image-q'`                            |
| `iq.utils.PointContainer.fromHTMLImageElement(img)`     | `import { fromHTMLImageElement } from 'image-q/dom'`; `fromHTMLImageElement(img)`      |
| `iq.utils.PointContainer.fromHTMLCanvasElement(canvas)` | `import { fromHTMLCanvasElement } from 'image-q/dom'`; `fromHTMLCanvasElement(canvas)` |
| `iq.utils.PointContainer.fromBuffer(buffer, w, h)`      | `iq.utils.PointContainer.fromUint8Array(buffer, w, h)`                                 |
| `iq.utils.Point.createByRGBA(r, g, b, a)`               | `iq.utils.Point.fromRGBA(r, g, b, a)`                                                  |
| `iq.utils.Point.createByUint32(n)`                      | `iq.utils.Point.fromUint32(n)`                                                         |
| `iq.utils.Point.createByQuadruplet([r, g, b, a])`       | `iq.utils.Point.fromQuadruplet([r, g, b, a])`                                          |
| `point.from(other)`                                     | `point.copyFrom(other)`                                                                |
| `ErrorDiffusionArrayKernel[2]` (name of a value)        | no replacement; use the names (`ErrorDiffusionArrayKernel.Stucki`)                     |

## 0.1.0

First checkpoint of the fork, before the breaking changes above. Same API and
output as `image-q` 4.0.0.

- Tooling updated: Node.js 26, pnpm 12, TypeScript 6, esbuild 0.28, jest 30.
- Repository restructured: the library at the root, the demo rewritten without Webix
  and published on GitHub Pages, import tests against the packed tarball.
- Not published to npm.
