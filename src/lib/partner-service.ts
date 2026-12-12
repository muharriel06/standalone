// Data study partner dari Supabase.
//
// Partner adalah pengguna lain, bukan entitas terpisah: sumbernya view
// `study_partners` (turunan tabel profiles). Tanpa Supabase, daftar partner
// kosong — tidak ada data contoh yang ditampilkan.

import { getSupabase } from '@/lib/supabase';
import type { StudyPartner } from '@/lib/types';

type PartnerRow = {
  id: string;
  handle: string;
  display_name: string;
  bio: string | null;
  topics: string[] | null;
  location: string | null;
  availability: string | null;
  distance_km: number | string | null;
};

function rowToPartner(row: PartnerRow): StudyPartner {
  return {
    id: row.handle,
    name: row.display_name,
    handle: `@${row.handle}`,
    location: row.location ?? '',
    topics: row.topics ?? [],
    availability: row.availability ?? '',
    // Rating belum punya sumber nyata; ditampilkan netral sampai ada tabel review partner.
    rating: 0,
    distanceKm: row.distance_km === null ? 0 : Number(row.distance_km),
  };
}

export async function fetchPartners(): Promise<{
  ok: boolean;
  partners: StudyPartner[];
  message?: string;
}> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, partners: [], message: 'Supabase belum dikonfigurasi' };

  const { data, error } = await supabase
    .from('study_partners')
    .select('id, handle, display_name, bio, topics, location, availability, distance_km')
    .order('display_name', { ascending: true });

  if (error) return { ok: false, partners: [], message: error.message };
  const session = await supabase.auth.getSession();
  const me = session.data.session?.user.id;
  const rows = (data as PartnerRow[]).filter((row) => row.id !== me);
  return { ok: true, partners: rows.map(rowToPartner) };
}
