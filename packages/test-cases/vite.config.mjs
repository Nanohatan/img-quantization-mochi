// Bundle the ESM cases the way a Vite app would consume image-q
// (client-side resolution, so the `import` condition of image-q's exports is used),
// then run the bundle with node:test in Node.
import { defineConfig } from 'vite';

export default defineConfig({
  logLevel: 'warn',
  build: {
    outDir: 'dist/vite',
    emptyOutDir: true,
    minify: false,
    target: 'esnext',
    lib: {
      entry: 'src/cases.mjs',
      formats: ['es'],
      fileName: () => 'cases.mjs',
    },
    rolldownOptions: {
      // Node built-ins used by the tests (node:test, node:assert) stay outside the bundle
      external: [/^node:/],
    },
  },
});
