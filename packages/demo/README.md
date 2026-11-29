# image-q demo

Try the quantizers in the browser: pick a sample image (or drop your own), choose the
options, and compare the result with the original. Plain HTML, CSS and DOM, no UI library.

Published at https://nanohatan.github.io/img-quantization-mochi/demo/ (by `.github/workflows/pages.yml`).

Run locally (image-q must be built first, the demo bundles it):

```
pnpm build                         # at the repo root
pnpm --filter image-q-demo start   # http://localhost:8080
```
