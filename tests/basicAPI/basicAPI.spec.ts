import {
  buildPalette,
  applyPalette,
  buildPaletteSync,
  applyPaletteSync,
  utils,
} from '../../src';

// Deterministic pseudo-random numbers in [0, 1) (mulberry32), so a failing run
// can be reproduced with the same input image. Change SEED to try another image.
const SEED = 0x1a2b3c4d;
function createRandom(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let pointContainer: utils.PointContainer;
beforeEach(function () {
  const random = createRandom(SEED);
  const width = 16;
  const height = 16;
  const imageArray = [];
  for (var i = 0; i < width * height * 4; i++) {
    imageArray[i] = (random() * 256) | 0;
  }
  pointContainer = utils.PointContainer.fromUint8Array(
    imageArray,
    width,
    height,
  );
});

test(`Simple API`, async function () {
  // test async
  const buildPaletteProgressMarks: number[] = [];
  const palette = await buildPalette([pointContainer], {
    onProgress: (progress) => buildPaletteProgressMarks.push(progress),
  });
  expect(palette).toBeInstanceOf(utils.Palette);

  const applyPaletteProgressMarks: number[] = [];
  const outPointContainer = await applyPalette(pointContainer, palette, {
    onProgress: (progress) => applyPaletteProgressMarks.push(progress),
  });
  expect(outPointContainer).toBeInstanceOf(utils.PointContainer);

  // test sync
  const paletteSync = buildPaletteSync([pointContainer]);
  expect(palette.getPointContainer()).toEqual(paletteSync.getPointContainer());
  const outPointContainerSync = applyPaletteSync(pointContainer, paletteSync);
  expect(outPointContainer).toEqual(outPointContainerSync);

  // test progress notifications
  expect(buildPaletteProgressMarks.length).toBeGreaterThan(0);
  buildPaletteProgressMarks.reduce((prev, cur, index, array) => {
    expect(cur).toEqual(expect.any(Number));
    expect(cur).toBeGreaterThanOrEqual(prev);
    if (index === array.length - 1) expect(cur).toBe(100);
    return cur;
  }, 0);
  expect(applyPaletteProgressMarks.length).toBeGreaterThan(0);
  applyPaletteProgressMarks.reduce((prev, cur, index, array) => {
    expect(cur).toEqual(expect.any(Number));
    expect(cur).toBeGreaterThanOrEqual(prev);
    if (index === array.length - 1) expect(cur).toBe(100);
    return cur;
  }, 0);
}, 60000);
