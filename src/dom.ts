/**
 * Browser (DOM) helpers, published as the separate entry point `image-q/dom`,
 * so the main entry point has no DOM code and works the same everywhere.
 *
 * ```ts
 * import { buildPaletteSync } from 'image-q';
 * import { fromHTMLImageElement } from 'image-q/dom';
 * ```
 *
 * @module dom
 */
import { PointContainer } from './utils/pointContainer.js';

/** Read the pixels of a loaded image (drawn at its natural size). */
export function fromHTMLImageElement(img: HTMLImageElement) {
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, width, height, 0, 0, width, height);

  return fromHTMLCanvasElement(canvas);
}

/** Read the pixels of a canvas. */
export function fromHTMLCanvasElement(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  return PointContainer.fromImageData(
    ctx.getImageData(0, 0, canvas.width, canvas.height),
  );
}
