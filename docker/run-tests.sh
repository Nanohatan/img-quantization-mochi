#!/bin/sh
# Safety net: run inside the test image (docker/test-node26.sh) and in CI
# (.github/workflows/ci.yml), from the repository root.
# Runs every step even if an earlier one fails, then prints a summary.
#   0. type check of src and tests (tsc --noEmit)
#   1. unit + snapshot tests of image-q (jest)
#   2. build every package that has a build script (image-q dist, demo, usage examples)
#   3. test-cases: pack image-q, then load the tarball via Node ESM/CJS, Vite and webpack 5
#   4. API docs: generate them with typedoc (inside the container only; nothing is published)
cd "$(dirname "$0")/.." || exit 1
RESULTS=""
step() {
  name="$1"; shift
  echo; echo "==== $name: $*"
  "$@"; code=$?
  RESULTS="$RESULTS
$name: $( [ $code -eq 0 ] && echo PASS || echo "FAIL (exit $code)" )"
}

echo "node $(node -v) / pnpm $(pnpm -v) / jest $(pnpm exec jest --version) / $(pnpm exec tsc --version)"

step "0 typecheck" pnpm typecheck
step "1 jest (image-q)" pnpm exec jest --ci --coverageReporters=text --coverageReporters=text-summary
step "2 build (all)" pnpm -r --no-bail build
step "3 test-cases" pnpm --filter test-cases test
step "4 docs (typedoc)" pnpm exec typedoc --out "${TMPDIR:-/tmp}/iq-docs"

echo; echo "==== summary$RESULTS"
case "$RESULTS" in *FAIL*) exit 1;; esac
