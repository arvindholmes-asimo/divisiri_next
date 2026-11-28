# Medusa image, used by both the server and the worker.
# Build from the repository root with scripts/build-images.sh.
FROM node:24-bookworm-slim AS build
WORKDIR /repo/backend
COPY backend/package.json backend/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --fetch-retries=5 --fetch-retry-maxtimeout=120000
COPY backend/ ./
# The build needs no secrets.
RUN npx medusa build

FROM node:24-bookworm-slim AS runtime-deps
WORKDIR /app/server
COPY --from=build /repo/backend/.medusa/server/ ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --fetch-retries=5 --fetch-retry-maxtimeout=120000

FROM node:24-bookworm-slim
ENV NODE_ENV=production MEDUSA_DISABLE_TELEMETRY=true
WORKDIR /app/server
COPY --from=runtime-deps --chown=node:node /app/server ./
# The seed reads ../catalog from the server folder.
COPY catalog /app/catalog

USER node
EXPOSE 9000
CMD ["node_modules/.bin/medusa", "start"]
