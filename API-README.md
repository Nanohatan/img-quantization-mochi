> **This is a personal fork of [ibezkrovnyi/image-quantization](https://github.com/ibezkrovnyi/image-quantization) (`image-q`).**
> I'm updating its tooling and dependencies to my own preferences
> (current Node/pnpm/TypeScript, fewer dependencies). The quantization
> algorithms are unchanged and covered by the original snapshot tests.
>
> - Source: [Nanohatan/img-quantization-mochi](https://github.com/Nanohatan/img-quantization-mochi), changes: [CHANGELOG.md](https://github.com/Nanohatan/img-quantization-mochi/blob/main/CHANGELOG.md)
> - Not published to npm. `npm install image-q` installs the upstream package, whose API differs (see the changelog).
> - All credit for the library goes to the original author. See [LICENSE](https://github.com/Nanohatan/img-quantization-mochi/blob/main/LICENSE).

Reduce the number of colors in an image, with alpha support: RGBQuant, NeuQuant and Xiaolin Wu's
algorithms, Euclidean, Manhattan, CIEDE2000 and other color distance formulas, and error-diffusion
dithering. Written in TypeScript.

- **ES modules only** (ES2022). CommonJS code can `require()` it on Node.js 20.19+ / 22.12+.
- **Two entry points:** `image-q` works anywhere; `image-q/dom` adds helpers for `<img>` and
  `<canvas>` in browsers.
- **Pixels in, pixels out.** image-q works on RGBA pixel data. Decoding and encoding image files
  (PNG, JPEG, …) is up to you: the browser (`<img>`, canvas) or a library such as `pngjs` or `sharp`.

# Table of Contents

- [Basic API](#basic-api)
  - [Tutorial](#tutorial)
  - [Build a palette](#build-a-palette)
  - [Apply a palette to an image](#apply-a-palette-to-an-image)
  - [Options](#options)
- [Advanced API](#advanced-api)
  - [Image input](#image-input)
  - [Color distance](#color-distance)
  - [Palette quantizers](#palette-quantizers)
  - [Image quantizers (dithering)](#image-quantizers-dithering)
  - [Output](#output)
  - [Full example in a browser](#full-example-in-a-browser)
- [Misc API](#misc-api)
  - [Color conversion](#color-conversion)
  - [Structural similarity](#structural-similarity)

# Basic API

Two steps: build a palette from one or more images, then apply it to an image.
Each step has a sync function and an async one (returns a Promise and reports progress).

## Tutorial

### Reduce a PNG to 256 colors (Node.js)

```ts
import fs from 'node:fs';
import { PNG } from 'pngjs';
import { applyPaletteSync, buildPaletteSync, utils } from 'image-q';

// read the file into RGBA pixels
const png = PNG.sync.read(fs.readFileSync('in.png'));
const input = utils.PointContainer.fromUint8Array(
  png.data,
  png.width,
  png.height,
);

// quantize (defaults: 256 colors, wuquant, floyd-steinberg, euclidean-bt709)
const palette = buildPaletteSync([input]);
const output = applyPaletteSync(input, palette);

// write the result: the pixels now use only the palette colors (still RGBA)
png.data = Buffer.from(output.toUint8Array());
fs.writeFileSync('out.png', PNG.sync.write(png));
```

## Build a palette

Samples the colors of one or more images and returns a `Palette`.
Several images give one palette shared by all of them.

### Async

```ts
import { buildPalette } from 'image-q';

const palette = await buildPalette([pointContainer], {
  colorDistanceFormula: 'euclidean', // optional
  paletteQuantization: 'neuquant', // optional
  colors: 128, // optional
  onProgress: (progress) => console.log('buildPalette', progress), // optional, 0 to 100
});
```

### Sync

```ts
import { buildPaletteSync } from 'image-q';

const palette = buildPaletteSync([pointContainer], {
  colorDistanceFormula: 'euclidean', // optional
  paletteQuantization: 'neuquant', // optional
  colors: 128, // optional
});
```

> The async functions run the work in about 100 steps and let other work (such as page
> rendering) run between them. Steps are scheduled with `MessageChannel`
> (`setTimeout(0)` where it is missing).

## Apply a palette to an image

Maps every pixel of a `PointContainer` to a palette color (with dithering, by default)
and returns a new `PointContainer`.

### Async

```ts
import { applyPalette } from 'image-q';

const outPointContainer = await applyPalette(pointContainer, palette, {
  colorDistanceFormula: 'euclidean', // optional
  imageQuantization: 'floyd-steinberg', // optional
  onProgress: (progress) => console.log('applyPalette', progress), // optional, 0 to 100
});
```

### Sync

```ts
import { applyPaletteSync } from 'image-q';

const outPointContainer = applyPaletteSync(pointContainer, palette, {
  colorDistanceFormula: 'euclidean', // optional
  imageQuantization: 'floyd-steinberg', // optional
});
```

## Options

All options are optional. The classes behind each value are described in the
[Advanced API](#advanced-api) section.

| Option                 | Default             | Values                                                                                                                                                                                                                |
| :--------------------- | :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `colors`               | `256`               | number of palette colors                                                                                                                                                                                              |
| `colorDistanceFormula` | `'euclidean-bt709'` | `'euclidean'`, `'euclidean-bt709'`, `'euclidean-bt709-noalpha'`, `'manhattan'`, `'manhattan-bt709'`, `'manhattan-nommyde'`, `'cie94-textiles'`, `'cie94-graphic-arts'`, `'ciede2000'`, `'color-metric'`, `'pngquant'` |
| `paletteQuantization`  | `'wuquant'`         | `'neuquant'`, `'neuquant-float'`, `'rgbquant'`, `'wuquant'`                                                                                                                                                           |
| `imageQuantization`    | `'floyd-steinberg'` | `'nearest'`, `'riemersma'`, `'floyd-steinberg'`, `'false-floyd-steinberg'`, `'stucki'`, `'atkinson'`, `'jarvis'`, `'burkes'`, `'sierra'`, `'two-sierra'`, `'sierra-lite'`                                             |
| `onProgress`           |                     | `(progress: number) => void`, async functions only                                                                                                                                                                    |

The value types are exported as `ColorDistanceFormula`, `PaletteQuantization` and `ImageQuantization`.

# Advanced API

Use the classes directly for settings the Basic API does not expose (such as the `RGBQuant`
method or serpentine scanning in dithering), or to plug in your own algorithm by extending
`AbstractDistanceCalculator`, `AbstractPaletteQuantizer` or `AbstractImageQuantizer`.

```ts
import * as iq from 'image-q';
```

## Image input

An image is a `PointContainer` (RGBA pixels plus width and height).

| API                                                   | Input                                                                                                   |
| :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| `iq.utils.PointContainer.fromUint8Array(data, w, h)`  | RGBA bytes: `Uint8Array`, `Uint8ClampedArray` (`ctx.getImageData().data`), Node.js `Buffer`, `number[]` |
| `iq.utils.PointContainer.fromUint32Array(data, w, h)` | one `Uint32Array` element per pixel                                                                     |
| `iq.utils.PointContainer.fromImageData(imageData)`    | anything with `{ width, height, data }`, such as `ImageData` from `ctx.getImageData()`                  |
| `fromHTMLCanvasElement(canvas)` from `image-q/dom`    | [HTMLCanvasElement](https://developer.mozilla.org/docs/Web/API/HTMLCanvasElement)                       |
| `fromHTMLImageElement(img)` from `image-q/dom`        | [HTMLImageElement](https://developer.mozilla.org/docs/Web/API/HTMLImageElement), loaded                 |

The data must be 4 bytes per pixel (R, G, B, A). Convert RGB or grayscale data to RGBA first.

```ts
// browser helpers live in a separate entry point, so the main one has no DOM code
import { fromHTMLCanvasElement } from 'image-q/dom';

const canvas = document.querySelector('canvas');
const pointContainer = fromHTMLCanvasElement(canvas);
```

## Color distance

How far apart two colors are. Both steps (palette and dithering) take a distance calculator.

| Class (`iq.distance.*`) | Description                                                                                        | Originally used by |
| :---------------------- | :------------------------------------------------------------------------------------------------- | :----------------- |
| `Euclidean`             | coefficients 1/1/1/1                                                                               | WuQuant            |
| `EuclideanBT709`        | BT.709 sRGB coefficients                                                                           |                    |
| `EuclideanBT709NoAlpha` | BT.709 sRGB coefficients, alpha ignored                                                            | RGBQuant           |
| `Manhattan`             | coefficients 1/1/1/1                                                                               | NeuQuant           |
| `ManhattanBT709`        | BT.709 sRGB coefficients                                                                           |                    |
| `ManhattanNommyde`      | [discussion](https://github.com/igor-bezkrovny/image-quantization/issues/4#issuecomment-234527620) |                    |
| `CIEDE2000`             | CIEDE2000 (most accurate, very slow)                                                               |                    |
| `CIE94Textiles`         | CIE94 for textiles                                                                                 |                    |
| `CIE94GraphicArts`      | CIE94 for graphic arts                                                                             |                    |
| `CMetric`               | [compuphase "colour metric"](http://www.compuphase.com/cmetric.htm)                                |                    |
| `PNGQuant`              | the formula used by pngquant                                                                       |                    |

```ts
const distanceCalculator = new iq.distance.EuclideanBT709();
distanceCalculator.calculateNormalized(pointA, pointB); // 0 (same) to 1
```

## Palette quantizers

Build a palette from sampled images.

| Class (`iq.palette.*`)                                               | Description                                        |
| :------------------------------------------------------------------- | :------------------------------------------------- |
| `NeuQuant(distance, colors = 256)`                                   | neural network, original code ported, integer math |
| `NeuQuantFloat(distance, colors = 256)`                              | the same with floating-point math                  |
| `RGBQuant(distance, colors = 256, { method = 2 })`                   | histogram and hue statistics (RgbQuant.js)         |
| `WuQuant(distance, colors = 256, { significantBitsPerChannel = 5 })` | Xiaolin Wu's color quantizer                       |

Sync:

```ts
const paletteQuantizer = new iq.palette.WuQuant(distanceCalculator, 256);
paletteQuantizer.sample(pointContainer1);
paletteQuantizer.sample(pointContainer2); // optional: one palette for several images
const palette = paletteQuantizer.quantizeSync();
```

Step by step: `quantize()` is a generator. Each step yields `{ progress }`;
the palette comes with the last one.

```ts
let palette;
for (const step of paletteQuantizer.quantize()) {
  if (step.palette) palette = step.palette;
  console.log(`${step.progress}% done`);
}
```

## Image quantizers (dithering)

Apply a palette to an image.

| Class (`iq.image.*`)                                                                                                             | Description                                                                                                        |
| :------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| `NearestColor(distance)`                                                                                                         | nearest palette color, no dithering                                                                                |
| `ErrorDiffusionArray(distance, kernel, { serpentine = true, minimumColorDistanceToDither = 0, calculateErrorLikeGIMP = false })` | error diffusion with a kernel (below); error is propagated like XnView, or like GIMP with `calculateErrorLikeGIMP` |
| `ErrorDiffusionRiemersma(distance, { errorQueueSize = 16, errorPropagation = 1 })`                                               | error diffusion along a Hilbert curve                                                                              |

Optional settings are passed as an options object; leave out the ones you keep at their defaults:

```ts
new iq.image.ErrorDiffusionArray(distanceCalculator, kernel, {
  calculateErrorLikeGIMP: true,
});
new iq.palette.RGBQuant(distanceCalculator, 256, { method: 1 });
```

The option types are exported: `ErrorDiffusionArrayOptions`, `ErrorDiffusionRiemersmaOptions`,
`RGBQuantOptions` and `WuQuantOptions`.

Kernels, in `iq.image.ErrorDiffusionArrayKernel`: `FloydSteinberg`, `FalseFloydSteinberg`, `Stucki`,
`Atkinson`, `Jarvis`, `Burkes`, `Sierra`, `TwoSierra`, `SierraLite`.

Sync:

```ts
const imageQuantizer = new iq.image.ErrorDiffusionArray(
  distanceCalculator,
  iq.image.ErrorDiffusionArrayKernel.Jarvis,
);
const outPointContainer = imageQuantizer.quantizeSync(
  inPointContainer,
  palette,
);
```

Step by step: `quantize(pointContainer, palette)` is a generator. Each step yields `{ progress }`;
the result comes with the last one as `pointContainer`.

```ts
let outPointContainer;
for (const step of imageQuantizer.quantize(inPointContainer, palette)) {
  if (step.pointContainer) outPointContainer = step.pointContainer;
  console.log(`${step.progress}% done`);
}
```

## Output

| API                              | Returns                                                      |
| :------------------------------- | :----------------------------------------------------------- |
| `pointContainer.toUint8Array()`  | RGBA bytes (`Uint8Array`), 4 per pixel                       |
| `pointContainer.toUint32Array()` | one `Uint32Array` element per pixel                          |
| `palette.getPointContainer()`    | the palette colors as a `PointContainer` (one row of pixels) |

The output is RGBA with only the palette colors. To save an indexed image (PNG-8, GIF), use an
encoder that takes a palette.

```ts
// draw the result on a canvas
const imageData = new ImageData(
  new Uint8ClampedArray(outPointContainer.toUint8Array()),
  outPointContainer.getWidth(),
  outPointContainer.getHeight(),
);
canvas.getContext('2d').putImageData(imageData, 0, 0);
```

## Full example in a browser

```ts
import * as iq from 'image-q';
import { fromHTMLImageElement } from 'image-q/dom';

const img = new Image();
img.src = 'image.png'; // same origin, or a CORS-enabled image: canvas cannot read other images
await img.decode();

const pointContainer = fromHTMLImageElement(img);

// palette
const distanceCalculator = new iq.distance.Euclidean();
const paletteQuantizer = new iq.palette.RGBQuant(distanceCalculator, 256);
paletteQuantizer.sample(pointContainer); // sample more images for a shared palette
const palette = paletteQuantizer.quantizeSync();

// apply it
const imageQuantizer = new iq.image.NearestColor(distanceCalculator);
const result = imageQuantizer.quantizeSync(pointContainer, palette);

const rgba = result.toUint8Array();
```

More examples: the [sample tests](https://github.com/Nanohatan/img-quantization-mochi/blob/main/tests/samples/utils.ts)
and the [demo](https://nanohatan.github.io/img-quantization-mochi/demo/).

# Misc API

## Color conversion

Functions in `iq.conversion`:

| Function  | Conversion              |
| :-------- | :---------------------- |
| `lab2rgb` | CIE L\*a\*b\* → RGB     |
| `lab2xyz` | CIE L\*a\*b\* → CIE XYZ |
| `rgb2hsl` | RGB → HSL               |
| `rgb2lab` | RGB → CIE L\*a\*b\*     |
| `rgb2xyz` | RGB → CIE XYZ           |
| `xyz2lab` | CIE XYZ → CIE L\*a\*b\* |
| `xyz2rgb` | CIE XYZ → RGB           |

Background: [CIE Lab, CIE RGB, CIE xyY and CIE XYZ](https://wolfcrow.com/blog/what-is-the-difference-between-cie-lab-cie-rgb-cie-xyy-and-cie-xyz/)

## Structural similarity

`iq.quality.ssim(a, b)` compares two images of the same size
([SSIM](https://en.wikipedia.org/wiki/Structural_similarity)). Useful to measure how close the
quantized image is to the original.

```ts
const similarity = iq.quality.ssim(originalPointContainer, outPointContainer);
```

---

Library and original documentation by Igor Bezkrovnyi.
