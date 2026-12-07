import { ACCESS_WINDOW_MINUTES } from './config.js';

// State sesi disimpan in-memory. Cukup untuk satu instance backend.
// Pindahkan ke Postgres/Redis begitu ada lebih dari satu instance.

const accessWindows = new Map();

export function accessKey(discordUserId, channelLabel) {
  return `${discordUserId}:${channelLabel}`;
}

export function openAccess(discordUserId, channelLabel, startedAt = Date.now()) {
  const key = accessKey(discordUserId, channelLabel);
  const expiresAt = startedAt + ACCESS_WINDOW_MINUTES * 60 * 1000;
  accessWindows.set(key, {
    discordUserId,
    channelLabel,
    expiresAt,
    // Diisi saat user benar-benar masuk voice. Dipakai untuk menutup celah
    // "keluar lalu masuk lagi lewat Discord".
    connectedAt: null,
  });
  return { key, expiresAt };
}

export function hasAccess(discordUserId, channelLabel) {
  const key = accessKey(discordUserId, channelLabel);
  const entry = accessWindows.get(key);
  if (!entry) return false;
  if (entry.expiresAt <= Date.now()) {
    accessWindows.delete(key);
    return false;
  }
  return true;
}

export function revokeAccess(discordUserId, channelLabel) {
  const key = accessKey(discordUserId, channelLabel);
  const existed = accessWindows.has(key);
  accessWindows.delete(key);
  return existed;
}

export function listActive() {
  const now = Date.now();
  const active = [];
  for (const [key, entry] of accessWindows) {
    if (entry.expiresAt <= now) {
      accessWindows.delete(key);
      continue;
    }
    active.push({ ...entry, remainingMs: entry.expiresAt - now });
  }
  return active;
}

export function getEntry(discordUserId, channelLabel) {
  const entry = accessWindows.get(accessKey(discordUserId, channelLabel));
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    accessWindows.delete(accessKey(discordUserId, channelLabel));
    return null;
  }
  return entry;
}

export function markConnected(discordUserId, channelLabel) {
  const entry = getEntry(discordUserId, channelLabel);
  if (!entry) return false;
  // Pertahankan timestamp pertama supaya jendela tetap dihitung dari pembukaan akses.
  if (!entry.connectedAt) entry.connectedAt = Date.now();
  return true;
}

export function isConnected(discordUserId, channelLabel) {
  const entry = getEntry(discordUserId, channelLabel);
  return Boolean(entry?.connectedAt);
}

// Jendela yang sudah kedaluwarsa tetapi masih ada di map. Dipakai penjadwal
// untuk mencabut role tanpa menunggu user memanggil /leave.
export function takeExpired() {
  const now = Date.now();
  const expired = [];
  for (const [key, entry] of accessWindows) {
    if (entry.expiresAt <= now) {
      expired.push({ ...entry });
      accessWindows.delete(key);
    }
  }
  return expired;
}
