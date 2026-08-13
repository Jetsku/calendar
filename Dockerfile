# syntax=docker/dockerfile:1.7

FROM node:22.23.1-alpine3.24 AS builder

WORKDIR /app

RUN corepack enable \
    && corepack prepare pnpm@11.19.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm exec vinext build \
    && node scripts/build-self-hosted.mjs

FROM nginxinc/nginx-unprivileged:1.31.3-alpine

LABEL org.opencontainers.image.title="SIK Orientation Week Calendar" \
      org.opencontainers.image.description="Embeddable SIK orientation timetable and linked calendar feeds" \
      org.opencontainers.image.url="https://sahkoinsinoorikilta.fi"

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=101:101 /app/work/self-hosted/sik-orientation-calendar/ /usr/share/nginx/html/

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
