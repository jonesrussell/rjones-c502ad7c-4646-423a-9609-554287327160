FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts

COPY . .
RUN npx nx build dashboard --skip-nx-cache --configuration=production

FROM caddy:2-alpine AS runner
COPY --from=builder /app/dist/apps/dashboard/browser /srv
COPY docker/dashboard.Caddyfile /etc/caddy/Caddyfile
EXPOSE 80

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
