FROM node:26-slim AS builder

RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*
# `vite-plus` is pinned to the version the workspace catalog pins, as in CI.
# Installed from npm, `vp` 1.x does not manage pnpm itself, so pnpm is
# installed beside it at the version `packageManager` names.
RUN npm install -g vite-plus@1.10.0 pnpm@10.32.1

ENV CI=true
WORKDIR /app
COPY . .
RUN vp install
ENV PATH=/app/node_modules/.bin:$PATH
RUN vp run vxasr#build && vp run backend#build

FROM node:26-slim
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=builder /app/apps/backend/dist/server.mjs ./apps/backend/dist/
COPY --from=builder /app/apps/backend/dist/server.mjs.map ./apps/backend/dist/
COPY --from=builder /app/packages/vxasr/package.json ./packages/vxasr/
COPY --from=builder /app/packages/vxasr/dist/ ./packages/vxasr/dist/
COPY --from=builder /app/packages/vxasr/node_modules/ ./packages/vxasr/node_modules/
EXPOSE 8787
CMD ["node", "--enable-source-maps", "apps/backend/dist/server.mjs"]
