// OKLab: Björn Ottosson, "A perceptual color space for image processing" (2020)
// https://bottosson.github.io/posts/oklab/ (public domain)
//
// TODO(oklab): not implemented yet, and not exported or used anywhere.
// Steps: 0-255 -> 0-1 -> linear (sRGB gamma) -> LMS (matrix) -> cube root -> L, a, b (matrix)
// See the implementation guide (OKLab 色距離 実装ガイド).

/** Convert sRGB (0 to 255 per channel) to OKLab. Not implemented yet. */
export function rgb2oklab(
  _r: number,
  _g: number,
  _b: number,
): {
  L: number;
  a: number;
  b: number;
} {
  throw new Error('rgb2oklab: not implemented yet');
}
