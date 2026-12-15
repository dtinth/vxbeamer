FROM node:24-slim AS builder

RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*
# Pinned to the version the workspace catalog pins `vite-plus` to, as in CI.
# Unpinned, a newer global `vp` no longer finds pnpm and `vp install` fails.
RUN npm install -g vite-plus@0.2.4

ENV CI=true
WORKDIR /app
COPY . .
RUN vp install
ENV PATH=/app/node_modules/.bin:$PATH
RUN vp run vxasr#build && vp run backend#build

FROM node:24-slim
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
