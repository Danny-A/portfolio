FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat && npm install --global pnpm@10
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Used in the prerendered HTML, so needed at build time as well as at runtime
ARG NEXT_PUBLIC_SITE_URL
ARG GA_TRACKING_ID
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Uploads: mount a persistent volume here
RUN mkdir -p media .next && chown nextjs:nodejs media .next
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
