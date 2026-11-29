import { getFile } from './utils';
import * as iq from '../../src';

// Alpha support: an image with fully transparent, semi-transparent and opaque pixels,
// quantized with the Basic API defaults (WuQuant + Floyd-Steinberg + EuclideanBT709).
const colors = 64;
const file = 'AlphaEdge.png';

test(`file: ${file} (alpha), distance: EuclideanBT709, paletteQuantizer: WuQuant, imageQuantizer: ErrorDiffusionArray-FloydSteinberg, colors: ${colors}`, function () {
  const { pointContainer } = getFile(file);
  const input = pointContainer.toUint8Array().slice();

  const distance = new iq.distance.EuclideanBT709();
  const palette = new iq.palette.WuQuant(distance, colors);
  palette.sample(pointContainer);
  const image = new iq.image.ErrorDiffusionArray(
    distance,
    iq.image.ErrorDiffusionArrayKernel.FloydSteinberg,
  );
  const output = image
    .quantizeSync(pointContainer, palette.quantizeSync())
    .toUint8Array();

  // Transparency must survive quantization: the mean alpha difference per pixel
  // stays small (about 10 today; dropping alpha would push it far above 100).
  let alphaDiff = 0;
  for (let i = 3; i < output.length; i += 4) {
    alphaDiff += Math.abs(output[i] - input[i]);
  }
  expect(alphaDiff / (output.length / 4)).toBeLessThan(16);

  expect(output).toMatchSnapshot();
});
