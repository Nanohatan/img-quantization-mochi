# Phase 0 baseline: run the ORIGINAL test suite in the toolchain it was written for,
# without installing old Node / pnpm on the host.
#   build: docker build -f docker/phase0.Dockerfile -t iq-phase0 .
#   run:   docker run --rm iq-phase0 2>&1 | tee phase0-test.log
FROM node:18-bookworm-slim

# pnpm 6 reads the repo's lockfile (v5.3) as-is; pnpm 6 breaks on Node 20+, hence Node 18.
RUN npm install -g pnpm@6.35.1

WORKDIR /repo
COPY . .

# --frozen-lockfile: fail instead of rewriting pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# --ci: never write or update snapshots, only compare against the committed ones
CMD ["sh", "-c", "node -v && pnpm -v && pnpm --filter image-q exec jest --version && pnpm --filter image-q test -- --ci"]
