#!/usr/bin/env bash
# Deploy backend Standalone ke Railway (Dockerfile di server/).
#
# Pakai: bash scripts/deploy-backend.sh
# Prasyarat: `railway login` sudah dilakukan sekali di mesin ini.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER_DIR="$ROOT/server"

echo "== 1. Cek login Railway =="
if ! railway whoami >/dev/null 2>&1; then
  echo "Belum login. Jalankan:"
  echo "  railway login"
  echo "lalu ulangi skrip ini."
  exit 1
fi
echo "login OK: $(railway whoami 2>/dev/null | head -1)"

echo
echo "== 2. Cek berkas deploy =="
for f in Dockerfile railway.json .env.example; do
  if [ ! -f "$SERVER_DIR/$f" ]; then
    echo "Hilang: server/$f"
    exit 1
  fi
done
echo "Dockerfile, railway.json, .env.example ada"

echo
echo "== 3. Pastikan project Railway tertaut =="
cd "$SERVER_DIR"
if ! railway status >/dev/null 2>&1; then
  echo "Belum ada project tertaut. Membuat project baru 'standalone-backend'..."
  railway init --name standalone-backend
fi
railway status 2>/dev/null | head -5 || true

echo
echo "== 4. Kirim variabel lingkungan dari server/.env =="
if [ ! -f .env ]; then
  echo "server/.env tidak ada — isi dulu dari server/.env.example"
  exit 1
fi
# Hanya variabel yang dibutuhkan runtime; nilai tidak dicetak.
while IFS='=' read -r key value; do
  case "$key" in
    ''|\#*) continue ;;
    DISCORD_TOKEN|DISCORD_GUILD_ID|DISCORD_TEMP_ROLE_ID|DISCORD_CHANNELS|ACCESS_WINDOW_MINUTES|ALLOWED_ORIGINS)
      railway variables --set "$key=$value" >/dev/null
      echo "  set $key"
      ;;
  esac
done < .env

echo
echo "== 5. Deploy =="
railway up --detach

echo
echo "== 6. Domain publik =="
railway domain 2>/dev/null || echo "Buat domain di dashboard Railway → Settings → Networking → Generate Domain"

echo
echo "Setelah domain muncul, uji:"
echo "  curl https://<domain-railway>/api/health"
echo
echo "Lalu isi VITE_VOICE_API_URL=https://<domain-railway> di Vercel dan"
echo "tambahkan https://<domain-vercel> ke ALLOWED_ORIGINS:"
echo "  railway variables --set 'ALLOWED_ORIGINS=https://<domain-vercel>'"
