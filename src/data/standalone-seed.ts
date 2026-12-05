import type { StandaloneEntry, TimelineNode } from '@/types/standalone';

export const FIVE_FOUNDATIONS = [
  {
    step: '01',
    name: 'Learn',
    description: 'Menjelajahi kursus dan topik yang ingin kamu kuasai, dari bahasa hingga skill kreatif.',
  },
  {
    step: '02',
    name: 'Match',
    description: 'Menemukan study partner dengan minat dan lokasi yang sama lewat pencarian topik.',
  },
  {
    step: '03',
    name: 'Schedule',
    description: 'Mengatur sesi belajar bersama—online atau offline—agar tetap konsisten tiap minggu.',
  },
  {
    step: '04',
    name: 'Connect',
    description: 'Berdiskusi, bertukar progres, dan saling menjaga semangat dengan partner belajarmu.',
  },
  {
    step: '05',
    name: 'Grow',
    description: 'Melacak jam belajar, menyelesaikan kursus, dan merayakan kemajuan dari waktu ke waktu.',
  },
] as const;

export const JOURNAL_CATEGORIES = [
  'Personal Journal',
  'Daily Thoughts',
  'Life Stories',
  'Ideas',
  'Reflections',
  'Lessons Learned',
  'Dreams & Goals',
  'Experiences',
  'Creative Works',
] as const;

export const LIFE_CHAPTERS = [
  'Awal Perjalanan',
  'Membangun Mandiri',
  'Refleksi Malam',
  'Arsip Karya',
] as const;

export const INITIAL_ENTRIES: StandaloneEntry[] = [
  {
    id: 'entry-1',
    slug: 'menulis-untuk-diri-sendiri-di-tengah-bising',
    kind: 'journal',
    title: 'Menulis untuk Diri Sendiri di Tengah Dunia yang Terlalu Bising',
    excerpt:
      'Mengapa arsip pemikiran pribadi jauh lebih berharga daripada sekadar mengejar angka tayangan harian.',
    content:
      'Banyak dari kita menulis hanya ketika ingin dilihat orang lain. Padahal tulisan yang paling jujur justru lahir saat kita tidak peduli seberapa banyak orang yang membaca.\n\nDi Standalone, setiap catatan diberi ruang untuk bernapas: apakah ia disimpan privat hanya untuk dirimu, dibagikan diam-diam lewat tautan unlisted, atau diterbitkan agar suatu hari menginspirasi seseorang yang sedang melewati fase serupa.\n\nMenulis bukan soal terlihat pintar hari ini—melainkan meninggalkan jejak agar dirimu lima tahun ke depan tahu bagaimana cara berpikirmu bertumbuh.',
    category: 'Reflections',
    chapter: 'Refleksi Malam',
    visibility: 'public',
    tags: ['jurnal', 'ketenangan', 'arsip'],
    authorName: 'Muhe',
    authorHandle: '@muhe',
    publishedAt: '2026-12-01',
    eventDate: '2026-11-28',
    coverImage:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Puncak gunung bersalju di bawah langit malam berbintang',
    likes: 42,
    comments: [
      {
        id: 'c-1',
        authorHandle: '@nadia',
        authorName: 'Nadia Kirana',
        body: 'Kalimat terakhirnya kena banget. Arsip jujur itu hadiah untuk diri di masa depan.',
        createdAt: '2 hari lalu',
      },
    ],
  },
  {
    id: 'entry-2',
    slug: 'arsitektur-tenang-nextjs-supabase',
    kind: 'work',
    title: 'Karya Sistem: Arsitektur Ringan untuk Platform Penulisan Mandiri',
    excerpt:
      'Mendokumentasikan pendekatan BaaS serverless dengan Next.js, PostgreSQL Row Level Security, dan Storage terpisah.',
    content:
      'Merancang platform journaling berarti menjaga dua hal sekaligus: kecepatan halaman publik untuk pembaca dan keamanan mutlak untuk tulisan privat.\n\nDengan memisahkan bucket publik dan privat serta menegakkan Row Level Security langsung di PostgreSQL, jurnal berstatus private tidak pernah bocor ke endpoint Explore maupun pencarian.\n\nKesederhanaan arsitektur memungkinkan satu kreator merawat produk yang stabil tanpa beban infrastruktur berlebihan.',
    category: 'Creative Works',
    chapter: 'Membangun Mandiri',
    visibility: 'public',
    tags: ['engineering', 'supabase', 'rls', 'arsitektur'],
    authorName: 'Muhe',
    authorHandle: '@muhe',
    publishedAt: '2026-11-24',
    coverImage:
      'https://images.unsplash.com/photo-1572438264891-4678aa238688?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Pegunungan Kangaroo Ridge saat senja',
    workCredit: 'Sistem & Dokumentasi oleh Muhe',
    likes: 31,
    comments: [],
  },
  {
    id: 'entry-3',
    slug: 'catatan-pendakian-pelajaran-tentang-ritme',
    kind: 'journal',
    title: 'Pelajaran dari Jalur Malam: Bergerak Pelan Tetap Sampai',
    excerpt:
      'Tentang konsistensi langkah kecil saat puncak belum terlihat di balik kabut dan gelap.',
    content:
      'Ketika mendaki sebelum fajar, jarak pandang hanya sebatas sorot lampu kepala. Kamu tidak bisa melihat puncak, dan justru itu yang membuatmu fokus pada satu langkah di depan.\n\nProses berkarya juga begitu. Tidak semua ide harus selesai dalam satu malam. Cukup dokumentasikan fragmen hari ini—sebuah refleksi, sketsa, atau pelajaran gagal—lalu biarkan waktu merangkainya menjadi bab kehidupan yang utuh.',
    category: 'Lessons Learned',
    chapter: 'Awal Perjalanan',
    visibility: 'public',
    tags: ['perjalanan', 'konsistensi', 'life-stories'],
    authorName: 'Raka Pratama',
    authorHandle: '@raka',
    publishedAt: '2026-11-18',
    coverImage:
      'https://images.unsplash.com/photo-1502800535574-504b47810f39?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Langit malam bertabur bintang di atas pegunungan gelap',
    likes: 27,
    comments: [],
  },
  {
    id: 'entry-4',
    slug: 'draf-rahasia-rencana-tahun-depan',
    kind: 'journal',
    title: 'Catatan Pribadi: Evaluasi 2026 & Rencana Bab Baru',
    excerpt:
      'Jurnal privat yang hanya dapat dilihat pemilik melalui kebijakan kepemilikan RLS.',
    content:
      'Ini adalah contoh entri berstatus private. Di arsitektur Standalone, catatan seperti ini dilindungi Row Level Security di level database sehingga tidak pernah muncul di feed Explore, sitemap, atau hasil pencarian publik.',
    category: 'Dreams & Goals',
    chapter: 'Refleksi Malam',
    visibility: 'private',
    tags: ['privat', 'evaluasi', '2027'],
    authorName: 'Muhe',
    authorHandle: '@muhe',
    publishedAt: '2026-12-03',
    likes: 0,
    comments: [],
  },
];

export const THOUGHT_TIMELINE_NODES: TimelineNode[] = [
  {
    id: 'tl-1',
    year: '2024',
    quarter: 'Bab I',
    chapter: 'Awal Perjalanan',
    title: 'Sekadar Catatan Acak',
    shift: 'Dari catatan tercecer menjadi kebiasaan menulis harian.',
    reflection:
      'Menyadari bahwa ide paling jujur sering hilang hanya karena tidak punya satu rumah yang tenang.',
  },
  {
    id: 'tl-2',
    year: '2025',
    quarter: 'Bab II',
    chapter: 'Arsip Karya',
    title: 'Menyatukan Tulisan & Karya',
    shift: 'Foto, kode, dan esai mulai terhubung dalam konteks cerita.',
    reflection:
      'Setiap karya selalu punya cerita di baliknya—mengapa dibuat, apa yang gagal, dan apa yang dipelajari.',
  },
  {
    id: 'tl-3',
    year: '2026',
    quarter: 'Bab III',
    chapter: 'Membangun Mandiri',
    title: 'Lahirnya Standalone',
    shift: 'Membangun rumah publikasi mandiri yang menghargai privasi.',
    reflection:
      'Kontrol penuh atas visibilitas: private untuk diri sendiri, unlisted untuk lingkar dekat, public untuk dunia.',
  },
];
