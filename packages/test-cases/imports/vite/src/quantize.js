import tap from 'tap';
import { buildPaletteSync, applyPaletteSync, utils } from 'image-q';

// Run the basic API end to end on a 4x4 gradient, to check the bundled code works,
// not only that its exports resolve.
const width = 4;
const height = 4;
const rgba = new Uint8Array(width * height * 4);
for (let i = 0; i < width * height; i++) {
  rgba.set([i * 16, 255 - i * 16, (i * 37) % 256, 255], i * 4);
}
const input = utils.PointContainer.fromUint8Array(rgba, width, height);
const palette = buildPaletteSync([input], { colors: 4 });
const output = applyPaletteSync(input, palette).toUint8Array();

tap.ok(
  palette.getPointContainer().getPointArray().length <= 4,
  'palette has at most 4 colors',
);
tap.equal(output.length, rgba.length, 'output has the same size as the input');
