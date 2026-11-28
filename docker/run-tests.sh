#!/bin/sh
# Safety net run inside the test image (see docker/node26-pnpm12.Dockerfile).
# Runs every step even if an earlier one fails, then prints a summary.
#   1. unit + snapshot tests of image-q (jest)
#   2. build every package that has a build script (image-q dist, demo, usage examples)
#   3. test-cases: load the built image-q via Node ESM/CJS, webpack 5 and Vite, plus issue-95
#   4. API docs: generate them with typedoc (inside the container only; nothing is published)
cd /repo || exit 1
RESULTS=""
step() {
  name="$1"; shift
  echo; echo "==== $name: $*"
  "$@"; code=$?
  RESULTS="$RESULTS
$name: $( [ $code -eq 0 ] && echo PASS || echo "FAIL (exit $code)" )"
}

echo "node $(node -v) / pnpm $(pnpm -v) / jest $(pnpm --filter image-q exec jest --version) / $(pnpm --filter image-q exec tsc --version) / esbuild $(pnpm --filter image-q exec esbuild --version)"

step "1 jest (image-q)" pnpm --filter image-q exec jest --ci --coverageReporters=text --coverageReporters=text-summary
step "2 build (all)" pnpm -r --no-bail build
step "3 test-cases" pnpm -r --no-bail --filter "./packages/test-cases/**" test
step "4 docs (typedoc)" pnpm --filter image-q exec typedoc --out /tmp/iq-docs

echo; echo "==== summary$RESULTS"
case "$RESULTS" in *FAIL*) exit 1;; esac
