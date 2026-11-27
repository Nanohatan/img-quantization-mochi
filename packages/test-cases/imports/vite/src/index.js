// Unlike webpack, Vite (Rolldown) fails the build on a missing default export and
// does not support `require` in ESM sources, so the "default import" and
// "static require" cases of the webpack tests are not repeated here.
import './dynamic-import';
import './static-import-named';
import './static-import-namespace';
import './quantize';
