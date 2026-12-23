FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false
COPY package.json package-lock.json prisma.config.mjs ./
COPY prisma ./prisma
# postinstall runs `prisma generate`, which only needs a syntactically valid URL
RUN DATABASE_URL=postgresql://placeholder npm ci
COPY . .
RUN npm run build
# Leave only what `next start`, `prisma db push` and the seed load:
# - devDependencies (eslint) go.
# - The lockfile records no libc for native packages, so npm ci on Alpine also
#   installs the glibc builds. This image only ever runs on musl.
# - The SWC compiler is build-time only; .next/next-server.js.nft.json, the
#   server's own trace, never reaches it.
# - .next/cache holds build caches; the image optimiser recreates its own.
RUN npm prune --omit=dev \
 && rm -rf node_modules/@img/sharp-linux-* \
           node_modules/@img/sharp-libvips-linux-* \
           node_modules/@next/*-gnu \
           node_modules/@next/swc-* \
           .next/cache

FROM node:22-alpine
WORKDIR /app
# Boot makes no outbound calls: the npm setting stops npx and npm start asking
# registry.npmjs.org for a newer npm each time, and CHECKPOINT_DISABLE keeps
# the Prisma CLI's version check off too.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false \
    CHECKPOINT_DISABLE=1
# Code and dependencies stay root-owned, so the app cannot rewrite them.
# node, not root, runs it: db push and the seed only talk to Postgres, and
# Next's only runtime writes (the image cache) go under .next, which node owns.
COPY --from=build /app/package.json /app/next.config.mjs /app/prisma.config.mjs ./
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/public ./public
COPY --from=build /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
USER node
EXPOSE 3000
# Same probe as docker-compose.yml, which overrides it there; this one covers a
# bare `docker run`. It loads /, so it also fails when Postgres is down.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/ || exit 1
# db push keeps the schema current; the seed only fills tables that are empty,
# so redeploys never overwrite content edited in /admin.
CMD ["sh", "-c", "npx prisma db push && node prisma/seed.mjs && npm start"]
