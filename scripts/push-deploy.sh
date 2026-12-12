#!/usr/bin/env bash
# Push + deploy otomatis ke Vercel dalam satu perintah.
#
# Pakai: bash scripts/push-deploy.sh ["pesan commit"]
#
# Ini pengganti push-to-deploy bawaan Vercel selama repo dimiliki akun lain
# (muharriel06) dan GitHub App Vercel belum dipasang di sana.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

BRANCH="$(git rev-parse --abbrev-ref HEAD)"
TARGET="origin"
UPSTREAM="$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null || true)"

echo "== Branch: $BRANCH =="
if [ -n "$UPSTREAM" ]; then
  echo "== Upstream: $UPSTREAM =="
fi

if [ -n "$(git status --porcelain)" ]; then
  echo
  echo "Ada perubahan belum di-commit:"
  git status --short
  if [ -n "${1:-}" ]; then
    git add -A
    git commit -m "$1"
    echo "commit dibuat: $1"
  else
    echo
    echo "Commit dulu, atau jalankan: bash scripts/push-deploy.sh \"pesan commit\""
    exit 1
  fi
fi

echo
echo "== 1. Push =="
if [ -n "$UPSTREAM" ]; then
  git push "$TARGET" "HEAD:${UPSTREAM#origin/}"
else
  git push "$TARGET" "HEAD:${BRANCH}"
fi

echo
echo "== 2. Deploy produksi =="
if ! npx --yes vercel whoami >/dev/null 2>&1; then
  echo "Belum login Vercel. Jalankan: npx vercel login"
  exit 1
fi
OUT="$(npx --yes vercel --prod --yes 2>&1)"
echo "$OUT" | tail -3

echo
echo "== 3. Verifikasi cepat =="
# Ambil alias produksi (bukan URL deployment yang bisa terproteksi).
URL="$(printf '%s' "$OUT" | grep -oE 'Production URL: *https://[a-z0-9.-]+' | grep -oE 'https://[a-z0-9.-]+' | head -1)"
if [ -n "$URL" ]; then
  for path in / /login /app; do
    CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 25 "${URL}${path}" 2>/dev/null)"
    [ -z "$CODE" ] && CODE="000"
    echo "  ${path} -> HTTP ${CODE}"
  done
  echo "  produksi: $URL"
else
  echo "URL produksi tidak terdeteksi; cek dashboard Vercel."
fi
