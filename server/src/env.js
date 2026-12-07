// Memuat variabel dari server/.env tanpa dependensi tambahan.
// Node 20.6+ punya process.loadEnvFile, tetapi kita tangani manual agar
// perilakunya sama di semua versi dan mudah dibaca.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(here, '..', '.env');

export function loadEnv() {
  if (!fs.existsSync(envPath)) {
    console.warn(`[env] ${envPath} tidak ditemukan — memakai variabel lingkungan proses`);
    return;
  }

  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    // Buang kutip pembungkus bila ada.
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    // Jangan menimpa variabel yang sudah diset dari shell.
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnv();
