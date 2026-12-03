// Test image-q the way users get it: pack it (same tarball as `npm publish`),
// unpack it into ./node_modules/image-q, then load it
//   1. from Node directly (ESM `import`, and `require(esm)` from CommonJS)
//   2. from an app bundled with Vite
//   3. from an app bundled with webpack
// image-q (the repo root package) must be built first (`pnpm build` at the root).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..');
const run = (cmd, args, cwd = here) => {
  console.log(`\n$ ${cmd} ${args.join(' ')}`);
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
};

const packDir = mkdtempSync(join(tmpdir(), 'image-q-pack-'));
try {
  run('pnpm', ['pack', '--pack-destination', packDir], repoRoot);
  const tarball = readdirSync(packDir).find((f) => f.endsWith('.tgz'));
  const target = join(here, 'node_modules', 'image-q');
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  // npm tarballs put everything under package/
  run('tar', [
    '-xzf',
    join(packDir, tarball),
    '-C',
    target,
    '--strip-components=1',
  ]);
} finally {
  rmSync(packDir, { recursive: true, force: true });
}

rmSync(join(here, 'dist'), { recursive: true, force: true });
run('node', ['--test', 'src/cases.mjs', 'src/require.cjs']);
run('vite', ['build', '--config', 'vite.config.mjs']);
run('node', ['--test', 'dist/vite/cases.mjs']);
run('webpack', ['--config', 'webpack.config.js']);
run('node', ['--test', 'dist/webpack/main.js']);
