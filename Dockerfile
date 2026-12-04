# ---- Build Stage ----
FROM node:24-alpine AS builder

WORKDIR /app

COPY server/package.json server/package-lock.json ./server/
RUN npm --prefix server ci

COPY client/package.json client/package-lock.json ./client/
RUN npm --prefix client ci

COPY server/tsconfig.json server/tsconfig.build.json server/nest-cli.json ./server/
COPY server/src ./server/src
COPY client ./client

RUN npm --prefix server run build && npm --prefix client run build && npm --prefix server prune --omit=dev

# ---- Production Stage ----
FROM node:24-alpine AS production

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY --chown=node:node server/package.json ./server/
COPY --chown=node:node --from=builder /app/server/node_modules ./server/node_modules
COPY --chown=node:node --from=builder /app/server/dist ./server/dist
COPY --chown=node:node --from=builder /app/client/dist ./client/dist

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/' + (process.env.API_PREFIX || 'api/v1')).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/dist/main.js"]
