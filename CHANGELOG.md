# Changelog

Changes in this fork ([Nanohatan/img-quantization-mochi](https://github.com/Nanohatan/img-quantization-mochi)).
For the history of the original `image-q` (up to 4.0.0), see
[Upstream image-q history](#upstream-image-q-history-up-to-400) at the end.

The quantization algorithms are unchanged: the original snapshot tests still pass.

## Unreleased

### Breaking changes

- **Optional constructor arguments are now an options object.** Required arguments stay
  positional (the distance calculator, the kernel, the number of colors).

  | Before                                                                  | After                                                                                                      |
  | :---------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
  | `new ErrorDiffusionArray(d, kernel, serpentine, minDistance, likeGIMP)` | `new ErrorDiffusionArray(d, kernel, { serpentine, minimumColorDistanceToDither, calculateErrorLikeGIMP })` |
  | `new ErrorDiffusionRiemersma(d, errorQueueSize, errorPropagation)`      | `new ErrorDiffusionRiemersma(d, { errorQueueSize, errorPropagation })`                                     |
  | `new RGBQuant(d, colors, method)`                                       | `new RGBQuant(d, colors, { method })`                                                                      |
  | `new WuQuant(d, colors, significantBitsPerChannel)`                     | `new WuQuant(d, colors, { significantBitsPerChannel })`                                                    |

  Calls that use only the required arguments do not change. The option types are exported
  (`ErrorDiffusionArrayOptions`, `ErrorDiffusionRiemersmaOptions`, `RGBQuantOptions`,
  `WuQuantOptions`).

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

## Upstream image-q history (up to 4.0.0)

Copied from the original README by Igor Bezkrovnyi. Issue and PR numbers refer to the
upstream repository.

### Breaking changes

#### 2.1.1

    + PaletteQuantizer#quantize => PaletteQuantizer#quantizeSync
    + ImageQuantizer#quantize => ImageQuantizer#quantizeSync

#### 2.0.1 - 2.0.4 (2018-02-22)

    + EuclideanRgbQuantWOAlpha => EuclideanBT709NoAlpha
    + EuclideanRgbQuantWithAlpha => EuclideanBT709
    	+ ManhattanSRGB => ManhattanBT709
    	+ IImageDitherer => AbstractImageQuantizer
    	+ IPaletteQuantizer => AbstractPaletteQuantizer
    	+ PointContainer.fromNodeCanvas => PointContainer.fromHTMLCanvasElement
    	+ PointContainer.fromArray => PointContainer.fromUint8Array
    + PointContainer.fromBuffer (Node.js, new)
    	+ CMETRIC => CMetric
    	+ PNGQUANT => PNGQuant
    	+ SSIM Class => ssim function

### Changelog

##### 4.0.0

    + Test cases for different types of imports and requres added

##### 4.0.0-alpha

    + Try to solve exported bundle types problem. 'umd' bundle removed.

##### 3.0.8

    + Test case for issue #95 added

##### 3.0.7

    + Fixes #96: Fix minimumColorDistanceToDither (PR #97 by @pixelplanetdev)

##### 3.0.6

    + Fixes #95: "Always empty result in certain webpack / babel configs" (PR #98)

##### 3.0.4

    + Fixes issue "Module not found: Can't resolve 'core-js/fn/set-immediate' in ..."

##### 3.0.0

    + pnpm monorepo, esbuild for faster builds, typescript upgraded

##### 2.1.1

    + Basic (Simple) API implemented
    + see breaking changes

##### 2.0.5 (2018-02-23)

    + @types/node moved to 'dependencies'

##### 2.0.4 (2018-02-23)

    + documentation added
    + some refactorings/renames, see breaking changes

##### 2.0.3 (2018-02-22)

    + circular dependency removed

##### 2.0.2 (2018-02-22)

    + readme updated

##### 2.0.1 (2018-02-22)

    + progress tracking api (using es6 generators) added
    + strinct lint rules (+code cleanup/renames)
    + rollup (3 different versions - umd, cjs, esm + source maps + d.ts)
    + latest TypeScript
    + jest
    + snapshot tests
    + coverage (+coveralls)
    + greenkeeper

##### 1.1.1 (2016-08-28)

    + CIEDE2000 - incorrect calculation fixed
    + CIEDE2000 - alpha channel now has only 25% impact on color distance instead of 66%
    + CIE94 - added 2 types (textiles and graphics art) according to spec
    + CIE94 - alpha support added
    + rgb2xyz, lab2xyz, xyz2rgb, xyz2lab - gamma correction
    + lab2xyz, xyz2lab - refY should be 100 (1.00000) instead of 10 (0.10000)
    + manhattan with new (Nommyde) coefficients added
    + mocha tests added
    + webpack integration
    + image-q is now UMD module
    + travis-ci integration
    + typescript 2.0
    + indentation with 4 spaces

##### 0.1.4 (2015-06-24)

    + Refactoring
    + Riemersma dithering added (Hilbert Curve)
    + Readme.md updated
    + build.cmd updated

##### 0.1.3 (2015-06-16)

    + NeuQuant is fixed (again) according to original Anthony Dekker source code (all values should be integer)
    + Error Diffusion Dithering is now calculates error like XNVIEW
    + Refactoring

##### 0.1.2 (2015-06-16)

    + Documentation generation fixed
    + File name case problem fixed

##### 0.1.1 (2015-06-16)

    + Auto-generated documentation added
    + Refactoring

##### 0.1.0 (2015-06-16)

    + Code cleanup, removed unnecessary files

##### 0.0.5 (2015-06-16)

    + PNGQuant color distance added, need to check its quality
    + CIEDE2000 and CIE94 fixed for use in NeuQuant
    + NeuQuant is fixed according to original Anthony Dekker source code (all values should be integer)
    + Code refactoring and cleanup
    * We have some slowdown because of red/green/blue/alpha normalization according to white point per each calculateRaw/calculateNormalized call

##### 0.0.4 (2015-06-15)

    + CIEDE2000 color distance equation optimized (original CIEDE2000 equation is available as class `CIEDE2000_Original`)

##### 0.0.3b (2015-06-11)

    + CMetric color distance fixed

##### 0.0.3a (2015-06-11)

    + Cleanup
    + Draft of CMetric color distance added

##### 0.0.2 (2015-06-10)

    + rgb2xyz & xyz2lab fixed. CIEDE2000 works much better now.
    + CIE94 distance formula added. More investigation is needed.

##### 0.0.1

    + Initial
