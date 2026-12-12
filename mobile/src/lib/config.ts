export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
export const SUPABASE_ANON_KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
export const VOICE_API_URL = (process.env.EXPO_PUBLIC_VOICE_API_URL ?? '').trim();

// Identitas produk, bukan data seed.
export const DISCORD_SERVER = {
  name: 'Standalone Study Hall',
  inviteUrl: 'https://discord.gg/VvRTQs7cbM',
} as const;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function isVoiceApiConfigured(): boolean {
  return Boolean(VOICE_API_URL);
}

export function supabaseConfigHint(): string {
  return 'Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di mobile/.env.';
}

export function voiceConfigHint(): string {
  return 'Backend voice belum dikonfigurasi. Isi EXPO_PUBLIC_VOICE_API_URL di mobile/.env.';
}
