// Penautan akun Discord.
//
// Dua jalur:
//  A. OAuth lewat Supabase (butuh provider Discord aktif di dashboard Supabase
//     + Client ID/Secret dari Discord Developer Portal). Ini yang dipakai bila
//     provider tersedia.
//  B. Manual: user menempel Discord User ID-nya. Tetap disediakan karena
//     OAuth butuh konfigurasi dashboard yang tidak selalu tersedia saat demo.
//
// Discord User ID bukan rahasia, tapi tetap divalidasi bentuknya sebelum
// disimpan agar tidak ada sampah di database.

import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

const SNOWFLAKE = /^\d{17,20}$/;

export function isValidDiscordId(value: string): boolean {
  if (!SNOWFLAKE.test(value)) return false;
  // Batas atas snowflake Discord.
  return Number(value) <= 9223372036854775807;
}

export type LinkResult = { ok: boolean; message?: string; discordId?: string };

async function currentUserId(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function linkDiscordManually(discordId: string): Promise<LinkResult> {
  const trimmed = discordId.trim();

  if (!isValidDiscordId(trimmed)) {
    return {
      ok: false,
      message: 'Discord User ID harus 17–20 digit angka. Klik kanan namamu di Discord → Copy User ID.',
    };
  }

  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const userId = await currentUserId();
  if (!userId) return { ok: false, message: 'Sesi berakhir, silakan masuk ulang' };

  const { error } = await supabase
    .from('profiles')
    .update({ discord_id: trimmed, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    // unique constraint: satu akun Discord hanya boleh terhubung ke satu profil.
    if (error.code === '23505') {
      return { ok: false, message: 'Discord ID itu sudah dipakai akun lain.' };
    }
    return { ok: false, message: error.message };
  }

  return { ok: true, discordId: trimmed };
}

export async function unlinkDiscord(): Promise<LinkResult> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, message: 'Supabase belum dikonfigurasi' };

  const userId = await currentUserId();
  if (!userId) return { ok: false, message: 'Sesi berakhir, silakan masuk ulang' };

  const { error } = await supabase
    .from('profiles')
    .update({ discord_id: null, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

// OAuth: mendaftarkan provider 'discord' pada akun Supabase yang sedang login.
// Bila provider belum diaktifkan di dashboard, Supabase mengembalikan error
// yang kita teruskan apa adanya supaya konfigurasinya jelas.
export async function linkDiscordViaOAuth(): Promise<LinkResult> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase belum dikonfigurasi' };
  }

  const { error } = await supabase.auth.linkIdentity({
    provider: 'discord',
    options: { redirectTo: `${window.location.origin}/app` },
  });

  if (error) {
    if (error.message.includes('provider is not enabled')) {
      return {
        ok: false,
        message:
          'Provider Discord belum aktif: Supabase → Authentication → Sign In / Providers → Discord.',
      };
    }
    if (error.message.includes('Manual linking is disabled')) {
      return {
        ok: false,
        message:
          'Manual linking belum aktif: Supabase → Authentication → Sign In / Providers → "Allow manual linking".',
      };
    }
    if (error.message.toLowerCase().includes('already') || error.message.includes('identity_already_exists')) {
      return {
        ok: false,
        message: 'Akun Discord-mu sudah tertaut ke profil ini. Tidak perlu menghubungkan ulang.',
      };
    }
    return { ok: false, message: error.message };
  }

  // Alur berlanjut lewat redirect; status akhir dibaca saat kembali.
  return { ok: true, message: 'Mengalihkan ke Discord…' };
}
