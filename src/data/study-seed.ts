export type CourseIconId = 'figma' | 'camera' | 'instagram' | 'pencil' | 'photoshop' | 'spanish';

export interface StudyCourse {
  id: string;
  title: string;
  author: string;
  topic: string;
  icon: CourseIconId;
  duration: string;
  rating: number;
  students: number;
  progress?: number;
}

export interface StudyPartner {
  id: string;
  name: string;
  handle: string;
  location: string;
  topics: string[];
  availability: string;
  rating: number;
  distanceKm: number;
}

export interface StudySession {
  id: string;
  topic: string;
  partnerId: string;
  partnerName: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  location: string;
}

export const CURRENT_COURSES: StudyCourse[] = [
  {
    id: 'spanish-b2',
    title: 'Spanish B2',
    author: 'Alejandro Velasquez',
    topic: 'Spanish',
    icon: 'spanish',
    duration: '8h 20min',
    rating: 4.8,
    students: 2140,
    progress: 25,
  },
  {
    id: 'learn-figma',
    title: 'Learn Figma',
    author: 'Christopher Morgan',
    topic: 'Figma',
    icon: 'figma',
    duration: '6h 30min',
    rating: 4.9,
    students: 5120,
    progress: 60,
  },
  {
    id: 'analog-photography',
    title: 'Analog photography',
    author: 'Gordon Norman',
    topic: 'Photography',
    icon: 'camera',
    duration: '3h 15min',
    rating: 4.7,
    students: 1870,
    progress: 40,
  },
];

export const COURSES: StudyCourse[] = [
  {
    id: 'learn-figma',
    title: 'Learn Figma',
    author: 'Christopher Morgan',
    topic: 'Figma',
    icon: 'figma',
    duration: '6h 30min',
    rating: 4.9,
    students: 5120,
    progress: 72,
  },
  {
    id: 'analog-photography',
    title: 'Analog photography',
    author: 'Gordon Norman',
    topic: 'Photography',
    icon: 'camera',
    duration: '3h 15min',
    rating: 4.7,
    students: 1870,
    progress: 48,
  },
  {
    id: 'master-instagram',
    title: 'Master Instagram',
    author: 'Sophie Gill',
    topic: 'Instagram Marketing',
    icon: 'instagram',
    duration: '7h 40min',
    rating: 4.6,
    students: 3410,
    progress: 33,
  },
  {
    id: 'basics-of-drawing',
    title: 'Basics of drawing',
    author: 'Jean Tate',
    topic: 'Drawing',
    icon: 'pencil',
    duration: '1h 30min',
    rating: 4.8,
    students: 2260,
    progress: 61,
  },
  {
    id: 'photoshop-essence',
    title: 'Photoshop - Essence',
    author: 'David Green',
    topic: 'Photoshop',
    icon: 'photoshop',
    duration: '5h 35min',
    rating: 4.7,
    students: 2980,
    progress: 25,
  },
];

export const PARTNERS: StudyPartner[] = [
  {
    id: 'maya-putri',
    name: 'Maya Putri',
    handle: '@mayaputri',
    location: 'Jakarta Selatan',
    topics: ['Figma', 'UI Design', 'Drawing'],
    availability: 'Mon–Wed · 18.00–21.00',
    rating: 4.9,
    distanceKm: 2.4,
  },
  {
    id: 'rizky-aditya',
    name: 'Rizky Aditya',
    handle: '@rizkyad',
    location: 'Bandung',
    topics: ['Photography', 'Photoshop', 'Lightroom'],
    availability: 'Tue & Thu · 19.00–22.00',
    rating: 4.8,
    distanceKm: 3.1,
  },
  {
    id: 'clara-wijaya',
    name: 'Clara Wijaya',
    handle: '@claraw',
    location: 'Jakarta Selatan',
    topics: ['Instagram Marketing', 'Content Strategy', 'Figma'],
    availability: 'Weekend · 09.00–12.00',
    rating: 4.7,
    distanceKm: 1.8,
  },
  {
    id: 'bagas-pratama',
    name: 'Bagas Pratama',
    handle: '@bagasp',
    location: 'Yogyakarta',
    topics: ['Spanish', 'English', 'Drawing'],
    availability: 'Wed & Fri · 17.00–20.00',
    rating: 4.9,
    distanceKm: 4.2,
  },
  {
    id: 'nadia-salsabila',
    name: 'Nadia Salsabila',
    handle: '@nadias',
    location: 'Surabaya',
    topics: ['Spanish', 'Photography'],
    availability: 'Daily · 20.00–22.00',
    rating: 4.6,
    distanceKm: 5.5,
  },
  {
    id: 'kevin-tan',
    name: 'Kevin Tan',
    handle: '@kevintan',
    location: 'Jakarta Pusat',
    topics: ['Photoshop', 'Drawing', 'Figma'],
    availability: 'Mon & Thu · 18.30–21.30',
    rating: 4.8,
    distanceKm: 6.3,
  },
  {
    id: 'sinta-maharani',
    name: 'Sinta Maharani',
    handle: '@sintam',
    location: 'Bandung',
    topics: ['Drawing', 'Instagram Marketing'],
    availability: 'Tue & Sat · 10.00–13.00',
    rating: 4.7,
    distanceKm: 2.9,
  },
  {
    id: 'dimas-saputra',
    name: 'Dimas Saputra',
    handle: '@dimass',
    location: 'Jakarta Selatan',
    topics: ['Figma', 'Photoshop', 'Photography'],
    availability: 'Thu–Sat · 19.00–22.00',
    rating: 4.8,
    distanceKm: 1.2,
  },
];

function dayOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const INITIAL_SESSIONS: StudySession[] = [
  {
    id: 'session-1',
    topic: 'Spanish',
    partnerId: 'nadia-salsabila',
    partnerName: 'Nadia Salsabila',
    date: dayOffset(1),
    time: '19:00',
    mode: 'Online',
    location: 'Language Exchange',
  },
  {
    id: 'session-2',
    topic: 'Figma',
    partnerId: 'maya-putri',
    partnerName: 'Maya Putri',
    date: dayOffset(2),
    time: '18:30',
    mode: 'Offline',
    location: 'Kemang Coffee, Jakarta Selatan',
  },
  {
    id: 'session-3',
    topic: 'Photography',
    partnerId: 'rizky-aditya',
    partnerName: 'Rizky Aditya',
    date: dayOffset(4),
    time: '16:00',
    mode: 'Offline',
    location: 'Braga, Bandung',
  },
];

export interface WeeklyHour {
  day: string;
  label: string;
  value: number;
}

export const WEEKLY_HOURS: WeeklyHour[] = [
  { day: 'mon', label: '0h', value: 0 },
  { day: 'tue', label: '1,5h', value: 1.5 },
  { day: 'wed', label: '2,5h', value: 2.5 },
  { day: 'thu', label: '1h', value: 1 },
  { day: 'fri', label: '4h', value: 4 },
  { day: 'sat', label: '3h', value: 3 },
  { day: 'sun', label: '2h', value: 2 },
];

export const MONTHLY_HOURS: WeeklyHour[] = [
  { day: 'w1', label: '6h', value: 3.2 },
  { day: 'w2', label: '9h', value: 4.5 },
  { day: 'w3', label: '5h', value: 2.6 },
  { day: 'w4', label: '11h', value: 5 },
];

export const COURSE_TOPICS = Array.from(new Set(COURSES.map((course) => course.topic)));

export const STANDALONE_DISCORD = {
  name: 'Standalone Study Hall',
  inviteUrl: 'https://discord.gg/VvRTQs7cbM',
  channels: [
    'General Study',
    'Figma Lab',
    'Language Exchange',
    'Photography Room',
    'Design Critique',
    'Quiet Focus',
  ],
} as const;

export interface ClassReview {
  userId: string;
  userName: string;
  rating: number;
  comment?: string;
}

export interface CommunityClass {
  id: string;
  topic: string;
  hostId: string;
  hostName: string;
  hostHandle: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  channel?: string;
  location?: string;
  seats: number;
  // userId peserta. Nama tampilan diambil lewat displayNameFor().
  participants: string[];
  note?: string;
  reviews?: ClassReview[];
  cycleStartedAt?: string;
  // userId anggota siklus mingguan.
  weeklyMembers?: string[];
}

export const PARTNER_ROOM: Record<string, { mode: 'Online' | 'Offline'; channel?: string }> = {
  'maya-putri': { mode: 'Online', channel: 'Figma Lab' },
  'rizky-aditya': { mode: 'Offline' },
  'clara-wijaya': { mode: 'Online', channel: 'General Study' },
  'bagas-pratama': { mode: 'Online', channel: 'Language Exchange' },
  'nadia-salsabila': { mode: 'Online', channel: 'Language Exchange' },
  'kevin-tan': { mode: 'Offline' },
  'sinta-maharani': { mode: 'Online', channel: 'Design Critique' },
  'dimas-saputra': { mode: 'Online', channel: 'Figma Lab' },
};

export const INITIAL_CLASSES: CommunityClass[] = [
  {
    id: 'class-figma-sprint',
    topic: 'Figma',
    hostId: 'maya-putri',
    hostName: 'Maya Putri',
    hostHandle: '@mayaputri',
    date: dayOffset(2),
    time: '19:00',
    mode: 'Online',
    channel: 'Figma Lab',
    seats: 8,
    participants: ['maya-putri', 'clara-wijaya', 'dimas-saputra', 'muhe'],
    note: 'Design system sprint A� bring one component you want to polish together.',
    cycleStartedAt: `${dayOffset(-1)}T09:00:00`,
    weeklyMembers: ['maya-putri', 'clara-wijaya', 'dimas-saputra', 'muhe'],
  },
  {
    id: 'class-spanish-circle',
    topic: 'Spanish',
    hostId: 'bagas-pratama',
    hostName: 'Bagas Pratama',
    hostHandle: '@bagasp',
    date: dayOffset(3),
    time: '20:00',
    mode: 'Online',
    channel: 'Language Exchange',
    seats: 6,
    participants: ['bagas-pratama', 'nadia-salsabila', 'muhe'],
    note: 'Casual DELE B2 speaking circle. All levels welcome.',
    cycleStartedAt: `${dayOffset(-2)}T09:00:00`,
    weeklyMembers: ['bagas-pratama', 'nadia-salsabila', 'muhe'],
  },
  {
    id: 'class-photo-walk',
    topic: 'Photography',
    hostId: 'rizky-aditya',
    hostName: 'Rizky Aditya',
    hostHandle: '@rizkyad',
    date: dayOffset(5),
    time: '16:00',
    mode: 'Offline',
    location: 'Braga, Bandung',
    seats: 10,
    participants: ['rizky-aditya', 'sinta-maharani', 'kevin-tan', 'muhe'],
    note: 'Golden hour photo walk. Bring any camera, film or digital.',
    cycleStartedAt: `${dayOffset(-3)}T09:00:00`,
    weeklyMembers: ['rizky-aditya', 'sinta-maharani', 'kevin-tan', 'muhe'],
  },
  {
    id: 'class-design-critique',
    topic: 'Figma',
    hostId: 'maya-putri',
    hostName: 'Maya Putri',
    hostHandle: '@mayaputri',
    date: dayOffset(-8),
    time: '19:00',
    mode: 'Online',
    channel: 'Design Critique',
    seats: 8,
    participants: ['muhe', 'maya-putri', 'rizky-aditya'],
    note: 'Weekly design critique - share a screen and get feedback.',
    cycleStartedAt: `${dayOffset(-8)}T19:00:00`,
    weeklyMembers: [],
    reviews: [
      { userId: 'rizky-aditya', userName: 'Rizky Aditya', rating: 5, comment: 'Feedback-nya jelas dan suportif.' },
      { userId: 'maya-putri', userName: 'Maya Putri', rating: 4 },
    ],
  },
];
