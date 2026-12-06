// Klien Supabase.
//
// Nilai diambil dari .env.local (lihat .env.example). URL dan anon key aman
// dipakai di browser karena akses data tetap dijaga Row Level Security.
// JANGAN pernah menaruh service_role key di sini.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export function supabaseConfigHint(): string {
  return 'Supabase belum dikonfigurasi. Salin .env.example ke .env.local lalu isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.';
}
