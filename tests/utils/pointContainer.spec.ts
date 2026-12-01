import { utils } from '../../src';

describe('PointContainer.fromUint8Array', () => {
  // A Node.js Buffer (fromBuffer was removed in favor of this) or a subarray
  // is a view into a larger ArrayBuffer; only the viewed bytes must be read.
  test('reads only the bytes of a view with an offset', () => {
    const bytes = new Uint8Array([1, 2, 3, 4, 10, 20, 30, 40]);
    for (const view of [bytes.subarray(4), Buffer.from(bytes).subarray(4)]) {
      const point = utils.PointContainer.fromUint8Array(
        view,
        1,
        1,
      ).getPointArray()[0];
      expect([point.r, point.g, point.b, point.a]).toEqual([10, 20, 30, 40]);
    }
  });

  test('copies a view whose offset is not 4-byte aligned', () => {
    const bytes = new Uint8Array([0, 10, 20, 30, 40]);
    const point = utils.PointContainer.fromUint8Array(
      bytes.subarray(1),
      1,
      1,
    ).getPointArray()[0];
    expect([point.r, point.g, point.b, point.a]).toEqual([10, 20, 30, 40]);
  });
});
