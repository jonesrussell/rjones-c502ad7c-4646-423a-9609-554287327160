FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts

COPY . .
RUN npx nx build api --skip-nx-cache

FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=builder /app/dist/apps/api .
COPY --from=builder /app/apps/api/config ./config

# Install runtime deps (tslib etc.) from the generated package.json
RUN npm install --omit=dev

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "main.js"]
