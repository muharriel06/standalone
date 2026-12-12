# Backend Standalone (API voice gate + bot Discord)
# Deploy: Railway / Fly.io / VPS dengan Docker.
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Dependensi dulu agar layer cache efisien.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# Railway memberi PORT lewat env; kode memakai PORT atau 8787.
EXPOSE 8787

CMD ["node", "src/index.js"]
