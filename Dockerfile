# roiyan-web — Docker image for Liara (app platform: Docker).
# Liara builds it on its own servers when you deploy (CLI `liara deploy`, or the zip upload in the console).
#
# Base image and npm packages come through Liara's mirrors (Liara docs: mirrors → Docker Hub, NPM),
# because Docker Hub and the npm registry can be slow or blocked from Iran. To build elsewhere:
#   docker build --build-arg BASE_IMAGE=node:22-slim --build-arg NPM_REGISTRY=https://registry.npmjs.org/ .
#
# No environment variables are needed to build: API_URL, API_INTERNAL_KEY … are read when the
# container starts (set them in Liara → app → Settings → Environment variables).
ARG BASE_IMAGE=docker-mirror.liara.ir/node:22-slim
ARG NPM_REGISTRY=https://package-mirror.liara.ir/repository/npm/

# ── 1 · build: install packages and build the standalone server ──
FROM ${BASE_IMAGE} AS build
ARG NPM_REGISTRY
ENV NPM_CONFIG_REGISTRY=${NPM_REGISTRY} \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_AUDIT=false \
    NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# `postbuild` (scripts/prepare-standalone.mjs) copies public/ and .next/static into .next/standalone
RUN npm run build

# ── 2 · run: only the standalone server, as the unprivileged "node" user ──
FROM ${BASE_IMAGE} AS run
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
