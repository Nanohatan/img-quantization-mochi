// TODO(oklab): not implemented yet, and not exported or used anywhere.
// When done: export it from ./index.ts, add 'oklab' to ColorDistanceFormula in
// ../basicAPI.ts, and add it to the demo. See the implementation guide.
import { AbstractDistanceCalculator } from './distanceCalculator.js';

/** Euclidean distance in the OKLab color space (ΔEOK), with alpha. Not implemented yet. */
export class OKLab extends AbstractDistanceCalculator {
  // `declare`: the base constructor calls _setDefaults() before field initializers
  // would run, so a plain field declaration would reset it to undefined (issue 95)
  declare private _kA: number;

  protected _setDefaults() {
    this._kA = 0.25 / 255; // weight of the alpha difference (same idea as CIE94)
  }

  calculateRaw(
    _r1: number,
    _g1: number,
    _b1: number,
    _a1: number,
    _r2: number,
    _g2: number,
    _b2: number,
    _a2: number,
  ): number {
    // 1. multiply by this._whitePoint, clamp with inRange0to255, convert with rgb2oklab
    // 2. dL, da, db, and dAlpha = (a2 - a1) * this._whitePoint.a * this._kA
    // 3. return the square root of the sum of squares
    throw new Error('OKLab distance: not implemented yet');
  }
}
