# Run the test suite on Node 26 + pnpm 12, without installing them on the host.
# Everything at once (writes node26-test.log):  sh docker/test-node26.sh
#
# Steps it runs:
# 1) Regenerate pnpm-lock.yaml for pnpm 12 (writes pnpm-lock.yaml in the repo root):
#      docker build -f docker/node26-pnpm12.Dockerfile --target lockfile --output type=local,dest=. .
# 2) Build the test image from that lockfile:
#      docker build -f docker/node26-pnpm12.Dockerfile --target test -t iq-node26 .
# 3) Run the tests:
#      docker run --rm iq-node26   (runs docker/run-tests.sh)
ARG NODE_VERSION=26.13.1
FROM node:${NODE_VERSION}-slim AS base
ARG PNPM_VERSION=12.23.0
# corepack is no longer bundled with Node 25+, so install pnpm with npm
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /repo

# --- lockfile: re-resolve dependencies for the current pnpm (no node_modules) ---
FROM base AS lock
COPY . .
RUN pnpm install --lockfile-only

FROM scratch AS lockfile
COPY --from=lock /repo/pnpm-lock.yaml /pnpm-lock.yaml

# --- test: install from the committed lockfile and run the original tests ---
FROM base AS test
COPY . .
# --frozen-lockfile: fail instead of silently changing pnpm-lock.yaml
RUN pnpm install --frozen-lockfile
# Safety net: jest (unit + snapshots, --ci so snapshots are never written),
# build of every package, and the test-cases (ESM/CJS/webpack loading of the built dist).
# Note: call jest via exec; pnpm 12 forwards a literal "--" ("pnpm test -- --ci" -> "jest -- --ci"),
# which makes jest treat "--ci" as a test path pattern and find no tests.
CMD ["sh", "docker/run-tests.sh"]
