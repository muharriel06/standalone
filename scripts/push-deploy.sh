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
npx --yes vercel --prod --yes

echo
echo "== 3. Verifikasi cepat =="
URL="$(npx --yes vercel ls --prod 2>/dev/null | grep -oE 'https://[a-z0-9.-]+\.vercel\.app' | head -1 || true)"
if [ -n "$URL" ]; then
  CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$URL" || echo 000)"
  echo "$URL -> HTTP $CODE"
else
  echo "URL tidak terdeteksi otomatis; cek dashboard Vercel."
fi
