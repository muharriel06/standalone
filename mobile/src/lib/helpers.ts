import type {
  CommunityClass,
  StudyCourse,
  StudyPartner,
  StudySession,
  WeeklyHour,
} from '@/lib/types';
import type { StandaloneLearningStyle } from '@/lib/models';

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const CLASS_JOIN_CUTOFF_HOURS = 24;
export const CLASS_DURATION_HOURS = 2;

export function toLocalISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function classStartTime(cls: CommunityClass): number {
  return new Date(`${cls.date}T${cls.time || '00:00'}:00`).getTime();
}

export function hoursUntilClass(cls: CommunityClass): number {
  return (classStartTime(cls) - Date.now()) / 36e5;
}

export function classJoinState(cls: CommunityClass): { open: boolean; label: string } {
  const hours = hoursUntilClass(cls);
  if (Number.isNaN(hours)) return { open: false, label: 'Invalid date' };
  if (hours < 0) return { open: false, label: 'Class ended' };
  if (hours < CLASS_JOIN_CUTOFF_HOURS) return { open: false, label: 'Enrollment closed' };
  return { open: true, label: 'Open for joining' };
}

export function classHasStarted(cls: CommunityClass): boolean {
  const start = classStartTime(cls);
  return !Number.isNaN(start) && Date.now() >= start;
}

export function classIsCompleted(cls: CommunityClass): boolean {
  const start = classStartTime(cls);
  return !Number.isNaN(start) && Date.now() > start + CLASS_DURATION_HOURS * 36e5;
}

export function classReviewStats(cls: CommunityClass): { avg: number; count: number } {
  const reviews = cls.reviews ?? [];
  if (reviews.length === 0) return { avg: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { avg: total / reviews.length, count: reviews.length };
}

export function partnerFor(userId: string, partners: StudyPartner[] = []): StudyPartner | undefined {
  const clean = userId.replace(/^@/, '').toLowerCase();
  return partners.find(
    (item) =>
      item.id === userId ||
      item.handle === `@${userId}` ||
      item.handle.replace(/^@/, '').toLowerCase() === clean
  );
}

export function displayNameFor(userId: string, partners: StudyPartner[] = []): string {
  const partner = partnerFor(userId, partners);
  if (partner) return partner.name;
  return (
    userId
      .replace(/^@/, '')
      .split(/[-_.]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Learner'
  );
}

export function findUserReview(cls: CommunityClass, userId: string) {
  return (cls.reviews ?? []).find((review) => review.userId === userId);
}

export function classCycleStart(cls: CommunityClass): number {
  if (cls.cycleStartedAt) {
    const parsed = new Date(cls.cycleStartedAt).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  return classStartTime(cls);
}

export function classWeekProgress(cls: CommunityClass): number {
  const start = classCycleStart(cls);
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.min(1, (Date.now() - start) / WEEK_MS));
}

export function classWeekComplete(cls: CommunityClass): boolean {
  return classWeekProgress(cls) >= 1;
}

export function isWeeklyMember(cls: CommunityClass, userId: string): boolean {
  return (cls.weeklyMembers ?? cls.participants).includes(userId);
}

export function courseForTopic(topic: string, catalog: StudyCourse[]): StudyCourse | undefined {
  return catalog.find((item) => item.topic === topic);
}

// Jam belajar dari sesi nyata, bukan angka contoh.
export function buildStudyHours(sessions: StudySession[], range: 'week' | 'month'): WeeklyHour[] {
  const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const hoursByDate = new Map<string, number>();
  sessions.forEach((session) => {
    const key = session.date.slice(0, 10);
    hoursByDate.set(key, (hoursByDate.get(key) ?? 0) + 1);
  });

  if (range === 'week') {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const value = hoursByDate.get(toLocalISODate(date)) ?? 0;
      return { day: dayLabels[date.getDay()], label: `${value}h`, value };
    });
  }

  const today = new Date();
  return Array.from({ length: 4 }, (_, index) => {
    let value = 0;
    for (let offset = 0; offset < 7; offset += 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - (27 - index * 7 - offset));
      value += hoursByDate.get(toLocalISODate(date)) ?? 0;
    }
    return { day: `M${index + 1}`, label: `${value}h`, value };
  });
}

export function formatSessionDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return {
    weekday: parsed.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: parsed.getDate(),
    month: parsed.toLocaleDateString('en-US', { month: 'short' }),
  };
}

export function formatLongDate(date: string, time?: string): string {
  const parsed = new Date(`${date}T${time || '00:00'}:00`);
  const day = parsed.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return time ? `${day} · ${time}` : day;
}

/* ------------------------------- AI layer -------------------------------- */

type SearchIntent = {
  topic?: string;
  mode?: 'Online' | 'Offline';
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
};

export type TopicSources = {
  classes?: CommunityClass[];
  partners?: StudyPartner[];
  courses?: StudyCourse[];
};

// Kosakata topik dari data nyata, bukan daftar statis.
export function topicVocabulary(sources: TopicSources = {}): string[] {
  const raw = [
    ...(sources.courses ?? []).map((course) => course.topic),
    ...(sources.classes ?? []).map((cls) => cls.topic),
    ...(sources.partners ?? []).flatMap((partner) => partner.topics),
  ];
  return Array.from(new Set(raw.map((topic) => topic.trim()).filter(Boolean))).sort(
    (a, b) => b.length - a.length
  );
}

function hourOf(time: string): number {
  const hour = Number.parseInt(time.split(':')[0] ?? '', 10);
  return Number.isNaN(hour) ? 19 : hour;
}

function slotFor(time: string): SearchIntent['timeOfDay'] {
  const hour = hourOf(time);
  if (hour < 11) return 'morning';
  if (hour < 15) return 'afternoon';
  if (hour < 19) return 'evening';
  return 'night';
}

const SLOT_LABEL: Record<NonNullable<SearchIntent['timeOfDay']>, string> = {
  morning: 'pagi',
  afternoon: 'siang',
  evening: 'sore',
  night: 'malam',
};

function keywordsFor(query: string, vocab: string[]): SearchIntent {
  const q = query.toLowerCase();
  const topic = vocab.find((item) => q.includes(item.toLowerCase()));
  const mode = /\b(online|discord|remote|daring)\b/.test(q)
    ? 'Online'
    : /\b(offline|tatap|onsite|luring)\b/.test(q)
      ? 'Offline'
      : undefined;
  const timeOfDay = /\b(pagi|morning)\b/.test(q)
    ? 'morning'
    : /\b(siang|afternoon)\b/.test(q)
      ? 'afternoon'
      : /\b(sore|evening)\b/.test(q)
        ? 'evening'
        : /\b(malam|night)\b/.test(q)
          ? 'night'
          : undefined;
  return { topic, mode, timeOfDay };
}

type StyleMatch = { score: number; reasons: string[] };

function styleMatch(cls: CommunityClass, styles: StandaloneLearningStyle[]): StyleMatch {
  const reasons: string[] = [];
  let score = 0;
  const hour = hourOf(cls.time);
  const note = cls.note ?? '';

  styles.forEach((style) => {
    if (style === 'morning' && hour < 11) {
      score += 1;
      reasons.push('cocok jadwal pagi');
    }
    if (style === 'evening' && hour >= 17) {
      score += 1;
      reasons.push('cocok jadwal malam');
    }
    if (style === 'deep-focus' && (cls.channel === 'Quiet Focus' || cls.mode === 'Offline')) {
      score += 1;
      reasons.push('ruang fokus');
    }
    if (
      style === 'discussion' &&
      (cls.channel === 'Language Exchange' ||
        cls.channel === 'Design Critique' ||
        (cls.reviews?.length ?? 0) > 0)
    ) {
      score += 1;
      reasons.push('banyak diskusi');
    }
    if (style === 'structured' && note.length > 20) {
      score += 1;
      reasons.push('terarah');
    }
    if (style === 'casual' && note.length <= 20) {
      score += 1;
      reasons.push('santai');
    }
  });

  return { score, reasons };
}

export type RankedClass = {
  cls: CommunityClass;
  score: number;
  reason: string;
};

export function rankClasses(
  classes: CommunityClass[],
  query: string,
  styles: StandaloneLearningStyle[] = [],
  vocab: string[] = []
): RankedClass[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const intent = keywordsFor(trimmed, vocab);
  const q = trimmed.toLowerCase();

  return classes
    .map((cls) => {
      const reasons: string[] = [];
      let score = 0;
      const haystack = [
        cls.topic,
        cls.hostName,
        cls.location ?? '',
        cls.channel ?? '',
        cls.note ?? '',
      ]
        .join(' ')
        .toLowerCase();

      if (intent.topic && cls.topic.toLowerCase().includes(intent.topic.toLowerCase())) {
        score += 4;
        reasons.push(`topik ${cls.topic}`);
      } else if (haystack.includes(q)) {
        score += 2;
        reasons.push('cocok kata kunci');
      }

      if (intent.mode && cls.mode === intent.mode) {
        score += 2;
        reasons.push(intent.mode === 'Online' ? 'online' : 'tatap muka');
      }

      if (intent.timeOfDay && slotFor(cls.time) === intent.timeOfDay) {
        score += 1;
        reasons.push(SLOT_LABEL[intent.timeOfDay]);
      }

      if (score === 0) {
        return { cls, score: 0, reason: 'relevan dengan pencarianmu' };
      }

      const seatsLeft = cls.seats - cls.participants.length;
      if (seatsLeft > 0) score += 0.5;

      const style = styleMatch(cls, styles);
      score += style.score;
      reasons.push(...style.reasons);

      return {
        cls,
        score,
        reason: reasons.join(' · ') || 'relevan dengan pencarianmu',
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.cls.topic.localeCompare(b.cls.topic));
}

export function recommendClasses(
  classes: CommunityClass[],
  styles: StandaloneLearningStyle[] = [],
  limit = 3
): RankedClass[] {
  return classes
    .map((cls) => {
      const style = styleMatch(cls, styles);
      const seatsLeft = cls.seats - cls.participants.length;
      const score = style.score + (seatsLeft > 0 ? 1 : 0.2) + (cls.reviews?.length ? 0.5 : 0);
      return {
        cls,
        score,
        reason:
          style.reasons.join(' · ') ||
          (seatsLeft > 0 ? `${seatsLeft} kursi tersisa` : 'kelas populer'),
      };
    })
    .sort((a, b) => b.score - a.score || a.cls.topic.localeCompare(b.cls.topic))
    .slice(0, limit);
}

export function nextReminder(
  classes: CommunityClass[],
  userId: string
): { title: string; detail: string } | null {
  const now = Date.now();
  const upcoming = classes
    .filter((cls) => (cls.weeklyMembers ?? cls.participants).includes(userId))
    .filter((cls) => {
      const start = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
      return !Number.isNaN(start.getTime()) && start.getTime() > now;
    })
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))[0];

  if (!upcoming) return null;
  const day = new Date(`${upcoming.date}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return {
    title: `Kelas ${upcoming.topic}`,
    detail: `${day} · ${upcoming.time} · ${
      upcoming.mode === 'Online' ? `#${upcoming.channel}` : upcoming.location
    }`,
  };
}

export function suggestTopics(
  openClasses: CommunityClass[],
  limit = 4,
  vocab: string[] = []
): string[] {
  const coverage = new Map<string, number>();
  openClasses.forEach((cls) => {
    coverage.set(cls.topic, (coverage.get(cls.topic) ?? 0) + 1);
  });

  return vocab
    .filter((topic) => !coverage.has(topic))
    .slice(0, limit)
    .concat(vocab.filter((topic) => coverage.has(topic)).slice(0, Math.max(0, limit - 1)))
    .slice(0, limit);
}

export type ClassDraft = {
  topic: string;
  note: string;
  date: string;
  time: string;
  mode: 'Online' | 'Offline';
  channel: string;
  seats: number;
  reason: string;
};

export function suggestClassDraft(
  openClasses: CommunityClass[],
  now: Date = new Date(),
  vocab: string[] = []
): ClassDraft {
  const coverage = new Map<string, number>();
  openClasses.forEach((cls) => {
    coverage.set(cls.topic, (coverage.get(cls.topic) ?? 0) + 1);
  });

  const topic =
    vocab.filter((item) => !coverage.has(item))[0] ??
    vocab.slice().sort((a, b) => (coverage.get(a) ?? 0) - (coverage.get(b) ?? 0))[0] ??
    'Study circle';

  const date = new Date(now);
  date.setDate(date.getDate() + 2);

  return {
    topic,
    note: `Sesi ${topic} mingguan — bawa satu hal yang mau dilatih bareng.`,
    date: toLocalISODate(date),
    time: '19:00',
    mode: 'Online',
    channel: 'General Study',
    seats: 8,
    reason: coverage.has(topic)
      ? `${topic} sudah ada kelasnya, tapi slot ini masih longgar.`
      : `${topic} belum punya kelas minggu ini — waktu yang pas untuk buka.`,
  };
}

export type DashboardAgentSuggestion = {
  title: string;
  detail: string;
  cta: string;
  action: 'review' | 'continue' | 'browse' | 'open-class';
  classId?: string;
};

export function suggestDashboardAction(
  classes: CommunityClass[],
  userId: string
): DashboardAgentSuggestion {
  const mine = classes.filter((cls) => (cls.weeklyMembers ?? cls.participants).includes(userId));

  const needsReview = mine.find((cls) => {
    if (!cls.reviews?.length && !cls.participants.includes(userId)) return false;
    const start = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
    const ended = !Number.isNaN(start.getTime()) && Date.now() >= start.getTime() + 2 * 60 * 60 * 1000;
    const reviewed = (cls.reviews ?? []).some((review) => review.userId === userId);
    return ended && !reviewed && cls.participants.includes(userId);
  });
  if (needsReview) {
    return {
      title: `Review kelas ${needsReview.topic}`,
      detail: 'Kelas sudah selesai — beri rating singkat.',
      cta: 'Beri review',
      action: 'review',
      classId: needsReview.id,
    };
  }

  const upcoming = mine
    .filter((cls) => {
      const start = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
      return !Number.isNaN(start.getTime()) && start.getTime() > Date.now();
    })
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))[0];
  if (upcoming) {
    return {
      title: `Siapkan ${upcoming.topic}`,
      detail: `${upcoming.time} · ${upcoming.mode === 'Online' ? `#${upcoming.channel}` : upcoming.location}`,
      cta: 'Lihat kelas',
      action: 'continue',
      classId: upcoming.id,
    };
  }

  const openWithSeat = classes.find(
    (cls) => cls.participants.length < cls.seats && cls.date >= toLocalISODate()
  );
  if (openWithSeat) {
    return {
      title: `Kelas ${openWithSeat.topic} masih terbuka`,
      detail: `Sisa ${openWithSeat.seats - openWithSeat.participants.length} kursi · ${openWithSeat.time}`,
      cta: 'Cari partner',
      action: 'browse',
      classId: openWithSeat.id,
    };
  }

  return {
    title: 'Belum ada kelas minggu ini',
    detail: 'Buka kelas pertamamu dan biarkan teman-teman bergabung.',
    cta: 'Buka kelas',
    action: 'open-class',
  };
}

export function avatarColor(name: string): string {
  const palette = [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#14b8a6',
    '#3b82f6',
    '#6366f1',
    '#a855f7',
    '#ec4899',
    '#0ea5e9',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return palette[Math.abs(hash) % palette.length];
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
