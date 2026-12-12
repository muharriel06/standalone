#!/usr/bin/env bash
# Deploy frontend Standalone ke Vercel (build Vite, output dist/).
#
# Pakai: bash scripts/deploy-frontend.sh
# Prasyarat: `npx vercel login` sudah dilakukan sekali di mesin ini.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "== 1. Cek konfigurasi build =="
if [ ! -f vercel.json ]; then
  echo "vercel.json hilang"; exit 1
fi
if [ ! -f .env.example ]; then
  echo ".env.example hilang"; exit 1
fi

echo
echo "== 2. Build lokal dulu (gagal di sini = gagal di Vercel) =="
npm run build

echo
echo "== 3. Cek login Vercel =="
if ! npx --yes vercel whoami >/dev/null 2>&1; then
  echo "Belum login. Jalankan:"
  echo "  npx vercel login"
  echo "lalu ulangi skrip ini."
  exit 1
fi
echo "login OK: $(npx --yes vercel whoami 2>/dev/null | tail -1)"

echo
echo "== 4. Pastikan environment variable terpasang =="
echo "Wajib ada di project Vercel (Production + Preview):"
echo "  VITE_SUPABASE_URL"
echo "  VITE_SUPABASE_ANON_KEY"
echo "  VITE_VOICE_API_URL"
echo
echo "Tambah lewat CLI (sekali per variabel):"
echo "  npx vercel env add VITE_SUPABASE_URL production"
echo "  npx vercel env add VITE_SUPABASE_ANON_KEY production"
echo "  npx vercel env add VITE_VOICE_API_URL production"
echo
read -r -p "Lanjut deploy produksi sekarang? [y/N] " answer
case "$answer" in
  y|Y) ;;
  *) echo "Dibatalkan."; exit 0 ;;
esac

echo
echo "== 5. Deploy produksi =="
npx --yes vercel --prod --yes

echo
echo "Selesai. Cek checklist di docs/PANDUAN-DEPLOY.md bagian 5."
