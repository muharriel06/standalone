import { getSupabase } from '@/lib/supabase';

const SNOWFLAKE = /^\d{17,20}$/;

export function isValidDiscordId(value: string): boolean {
  if (!SNOWFLAKE.test(value)) return false;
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
