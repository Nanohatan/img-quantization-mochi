#!/bin/sh
# Regenerate the lockfile, build and run the tests on Node 26 + pnpm 12.
# Output goes to the terminal and to node26-test.log in the repo root.
cd "$(dirname "$0")/.." || exit 1
F=docker/node26-pnpm12.Dockerfile
{
  echo "== $(date '+%F %T') lockfile" &&
  docker build --progress=plain -f "$F" --target lockfile --output type=local,dest=. . &&
  echo "== build" &&
  docker build --progress=plain -f "$F" --target test -t iq-node26 . &&
  echo "== test" &&
  docker run --rm iq-node26
  echo "== exit $?"
} 2>&1 | tee node26-test.log
