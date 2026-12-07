# img-quantization-mochi

> **A personal fork of [ibezkrovnyi/image-quantization](https://github.com/ibezkrovnyi/image-quantization) (`image-q`).**
> I'm updating its tooling and dependencies to my own preferences (current Node/pnpm/TypeScript,
> fewer dependencies) and cleaning up the API. The quantization algorithms are unchanged and
> covered by the original snapshot tests. All credit for the library goes to the original author.

[![API docs](https://img.shields.io/badge/API-docs-blue.svg)](https://nanohatan.github.io/img-quantization-mochi/)
[![Demo](https://img.shields.io/badge/demo-online-brightgreen.svg)](https://nanohatan.github.io/img-quantization-mochi/demo/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Reduce the number of colors in an image, with alpha support, in TypeScript: RGBQuant, NeuQuant
and Xiaolin Wu's palette quantizers, 11 color distance formulas (Euclidean, Manhattan, CIEDE2000,
CIE94, …) and error-diffusion dithering.

![quantization](quantization.png)

- [API documentation](https://nanohatan.github.io/img-quantization-mochi/)
- [Demo](https://nanohatan.github.io/img-quantization-mochi/demo/): try it with your own images in the browser
- [Changelog](CHANGELOG.md): changes in this fork, with a migration guide from `image-q` 4.x

## Status

- **Not published to npm yet.** The package is still named `image-q` inside this repository;
  `npm install image-q` installs the **upstream** package, whose API differs (see the changelog).
  It will be published under a new name.
- Current version: 0.2.0 (git tags and GitHub releases only).

## Features

- **Basic API**: four functions, sync and Promise-based (with progress)
- **Advanced API**: the classes themselves, sync and generator-based (step by step)
- **Palette quantizers**: `NeuQuant` (integer, as in the original), `NeuQuantFloat`, `RGBQuant`, `WuQuant`
- **Dithering**: `NearestColor` (none), `ErrorDiffusionArray` with 9 kernels (Floyd–Steinberg,
  False Floyd–Steinberg, Stucki, Atkinson, Jarvis, Burkes, Sierra, Two-Sierra, Sierra Lite),
  `ErrorDiffusionRiemersma` (Hilbert curve)
- **Color distance**: `Euclidean`, `EuclideanBT709`, `EuclideanBT709NoAlpha`, `Manhattan`,
  `ManhattanBT709`, `ManhattanNommyde`, `CIEDE2000`, `CIE94Textiles`, `CIE94GraphicArts`,
  `CMetric`, `PNGQuant`
- **Extras**: color space conversion (RGB, HSL, XYZ, L\*a\*b\*), SSIM image similarity

## Requirements

- **ES modules only** (ES2022), with type declarations.
- **Node.js 20.19+ / 22.12+** to `import` it, or to `require()` it from CommonJS (`require(esm)`).
- **Browsers**: current Chrome, Edge, Firefox and Safari, through a bundler (Vite, webpack, …)
  or native ES modules.
- **No runtime dependencies.**

image-q works on RGBA pixels: it does not read or write image files. Decode and encode them
with the browser (`<img>`, canvas) or a library such as `pngjs` or `sharp`.

## Usage

```ts
import { applyPaletteSync, buildPaletteSync, utils } from 'image-q';

// RGBA pixels, 4 bytes per pixel (e.g. canvas ImageData.data, or a decoded PNG)
const input = utils.PointContainer.fromUint8Array(rgba, width, height);

const palette = buildPaletteSync([input], { colors: 16 });
const output = applyPaletteSync(input, palette, {
  imageQuantization: 'atkinson',
});

const result = output.toUint8Array(); // RGBA, using only the 16 palette colors
```

In a browser, read pixels straight from an image or a canvas with the `image-q/dom` entry point:

```ts
import { fromHTMLImageElement } from 'image-q/dom';

const input = fromHTMLImageElement(img); // a loaded <img>
```

Options, async versions, the classes and more examples: see the
[API documentation](https://nanohatan.github.io/img-quantization-mochi/).

## Development

The toolchain runs in Docker, so nothing is installed on the host.

```sh
# tests (jest + snapshots), build, import tests against the packed tarball, API docs
sh docker/test-node26.sh

# run the demo at http://localhost:8080
docker build -f docker/node26-pnpm12.Dockerfile --target test -t iq-node26 .
docker run --rm -p 8080:8080 iq-node26 sh -c "pnpm build && pnpm --filter image-q-demo start"
```

| Path                       | What                                                                     |
| :------------------------- | :----------------------------------------------------------------------- |
| `src/`, `tests/`           | the library and its tests                                                |
| `packages/demo/`           | browser demo, plain HTML/DOM (published on GitHub Pages)                 |
| `packages/test-cases/`     | loads the packed package from Node.js (ESM and `require`), Vite, webpack |
| `packages/usage-examples/` | Node.js examples                                                         |
| `docker/`                  | the Docker environment and the test script                               |

## Credits

Thanks to Leon Sorokin for information share and his original RGBQuant!

## References

- Palette Quantization Algorithms

  1.  [RGBQuant (Leon Sorokin)](https://github.com/leeoniya/RgbQuant.js) `JavaScript`
  2.  [NeuQuant (Johan Nordberg)](https://github.com/jnordberg/gif.js/blob/master/src/TypedNeuQuant.js) `TypeScript`
  3.  [NeuQuant (Tim Oxley)](https://github.com/timoxley/neuquant) `JavaScript`
  4.  [NeuQuant (Devon Govett)](https://github.com/devongovett/neuquant) `JavaScript`
  5.  [NeuQuant32 (Stuart Coyle)](https://github.com/stuart/pngnq/blob/master/src/neuquant32.c) `C`
  6.  [Xiaolin Wu (Xiaolin Wu)](http://www.ece.mcmaster.ca/~xwu/cq.c) `C`
  7.  [Xiaolin Wu (Smart-K8)](http://www.codeproject.com/Articles/66341/A-Simple-Yet-Quite-Powerful-Palette-Quantizer-in-C) `C#`
  8.  Xiaolin Wu w/ Alpha (Matt Wrock) [How to add Alpha](https://code.msdn.microsoft.com/windowsdesktop/Convert-32-bit-PNGs-to-81ef8c81/view/SourceCode#content), [Source Code](https://nquant.codeplex.com) `C#`
  9.  [MedianCut (mwcz)](https://github.com/mwcz/median-cut-js) `GPLv3`

- Image Quantization Algorithms

  1.  [All (ImageMagik doc)](http://www.imagemagick.org/Usage/quantize/#dither)
  2.  [Error Diffusion dithering (Tanner Helland)](http://www.tannerhelland.com/4660/dithering-eleven-algorithms-source-code)
  3.  [Riemersma dithering](http://www.compuphase.com/riemer.htm) `TODO: Check License`
  4.  [Ordered dithering (Joel Yliluoma)](http://bisqwit.iki.fi/story/howto/dither/jy)

- Color Distance Formulas

  [Calculator + Info](http://colorizer.org/)

  1.  Euclidean Distance
  2.  Manhattan Distance
  3.  CIE94 Distance
      - [Source Code (Iulius Curt)](https://github.com/iuliux/CIE94.js)
  4.  CIEDE2000
      - [Math and Test Data Table (PDF)](http://www.ece.rochester.edu/~gsharma/ciede2000/ciede2000noteCRNA.pdf)
      - [Info](http://www.ece.rochester.edu/~gsharma/ciede2000/)
      - [Source Code (Greg Fiumara)](https://github.com/gfiumara/CIEDE2000) `C`
      - [Source Code (THEjoezack)](https://github.com/THEjoezack/ColorMine/blob/master/ColorMine/ColorSpaces/Comparisons/CieDe2000Comparison.cs) `C#`
      - [Online Calculator](http://colormine.org/delta-e-calculator/cie2000)
  5.  Euclidean Distance w/o Alpha (RGBQuant)
  6.  Euclidean Distance w/o sRGB coefficients (Xiaolin Wu Quant)
  7.  Manhattan Distance w/o sRGB coefficients (NeuQuant)
  8.  [CMetric](http://www.compuphase.com/cmetric.htm) `DRAFT!`

- Color conversion formulas

  1.  [Pseudo-code](http://www.easyrgb.com/?X=MATH)

> Be sure to fix rgb2xyz/xyz2lab. Issue is with strange part of code: `r = r > 0.04045 ? ...`. Check http://en.wikipedia.org/wiki/Lab_color_space

- Image Quality Assessment

  1.  [SSIM info](http://en.wikipedia.org/wiki/Structural_similarity)
  2.  [SSIM (Rhys-e)](https://github.com/rhys-e/structural-similarity) `Java` `License: MIT`
  3.  PSNR ? TBD
  4.  MSE ? TBD

- Other

  1.  [HUSL (Boronine) - info](http://www.husl-colors.org)
  2.  [HUSL (Boronine) - code](https://github.com/husl-colors/husl)
  3.  [Color Image Quantization for Frame Buffer Display](https://www.cs.cmu.edu/~ph/ciq_thesis)
  4.  [K-Means](http://arxiv.org/pdf/1101.0395.pdf)
  5.  [Efficient Color Quantization by Hierarchical Clustering Algorithms](ftp://cs.joensuu.fi/pub/Theses/2005_MSc_Hautamaki_Ville.pdf)
  6.  http://www.codeproject.com/Articles/66341/A-Simple-Yet-Quite-Powerful-Palette-Quantizer-in-C

## License

[MIT](LICENSE). Copyright (c) 2015 Igor Bezkrovnyi. The ported algorithms keep their own
notices; see [LICENSE](LICENSE).
