// Katalog kursus dari Supabase (tabel `courses`).
// Tidak ada fallback data contoh: bila tabel kosong, UI menampilkan empty state.

import { getSupabase } from '@/lib/supabase';
import type { CourseIconId, StudyCourse } from '@/lib/types';

type CourseRow = {
  id: string;
  title: string;
  author: string;
  topic: string;
  icon: string;
  duration: string;
  rating: number | string;
  students: number;
};

const ICONS: CourseIconId[] = ['figma', 'camera', 'instagram', 'pencil', 'photoshop', 'spanish'];

function toIcon(value: string): CourseIconId {
  return ICONS.includes(value as CourseIconId) ? (value as CourseIconId) : 'pencil';
}

export async function fetchCourses(): Promise<{
  ok: boolean;
  courses: StudyCourse[];
  message?: string;
}> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, courses: [], message: 'Supabase belum dikonfigurasi' };

  const { data, error } = await supabase
    .from('courses')
    .select('id, title, author, topic, icon, duration, rating, students')
    .order('title', { ascending: true });

  if (error) return { ok: false, courses: [], message: error.message };

  return {
    ok: true,
    courses: (data as CourseRow[]).map((row) => ({
      id: row.id,
      title: row.title,
      author: row.author,
      topic: row.topic,
      icon: toIcon(row.icon),
      duration: row.duration,
      rating: Number(row.rating),
      students: row.students,
    })),
  };
}
