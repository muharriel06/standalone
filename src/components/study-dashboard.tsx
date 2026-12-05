import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Aperture,
  ArrowRight,
  Bell,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudSun,
  Droplets,
  GraduationCap,
  Headphones,
  House,
  Instagram,
  LogOut,
  Mail,
  MapPin,
  Mic,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Star,
  Thermometer,
  Trash2,
  Users,
  Wind,
  X,
} from 'lucide-react';
import {
  clearSessionUser,
  getSessionUser,
  setSessionUser,
  type StandaloneGender,
  type StandaloneLearningStyle,
  type StandaloneSessionUser,
} from '@/lib/auth-session';
import {
  COURSES,
  COURSE_TOPICS,
  CURRENT_COURSES,
  INITIAL_CLASSES,
  INITIAL_SESSIONS,
  MONTHLY_HOURS,
  PARTNERS,
  PARTNER_ROOM,
  STANDALONE_DISCORD,
  WEEKLY_HOURS,
  type CommunityClass,
  type CourseIconId,
  type StudyCourse,
  type StudyPartner,
  type StudySession,
  type WeeklyHour,
} from '@/data/study-seed';
import { AvatarIllustration } from '@/components/avatar-illustration';
import { cn } from '@/lib/utils';
import {
  nextReminder,
  rankClasses,
  recommendClasses,
  suggestClassDraft,
  suggestDashboardAction,
  suggestTopics,
  type RankedClass,
} from '@/lib/ai-agent';

const SESSIONS_KEY = 'study_sessions_v1';
const ACCEPTED_KEY = 'study_accepted_v1';
const CLASSES_KEY = 'study_classes_v1';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type ViewId = 'dashboard' | 'courses' | 'partners' | 'messages' | 'schedule' | 'settings';

const NAV_ITEMS: { id: ViewId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: House },
  { id: 'courses', label: 'Courses', icon: GraduationCap },
  { id: 'partners', label: 'Study partners', icon: Users },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'schedule', label: 'Schedule', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const LEARNING_STYLE_OPTIONS: { id: StandaloneLearningStyle; label: string }[] = [
  { id: 'structured', label: 'Terstruktur' },
  { id: 'casual', label: 'Santai' },
  { id: 'morning', label: 'Pagi' },
  { id: 'evening', label: 'Malam' },
  { id: 'deep-focus', label: 'Fokus dalam' },
  { id: 'discussion', label: 'Suka diskusi' },
];

/* -------------------------------------------------------------------------- */
/*                                   Atoms                                    */
/* -------------------------------------------------------------------------- */

function Avatar({
  name,
  size = 44,
  shape = 'square',
}: {
  name: string;
  size?: number;
  shape?: 'square' | 'circle';
}) {
  return <AvatarIllustration seed={name} size={size} shape={shape} label={name} />;
}

function AvatarStack({
  names,
  extra = 0,
  size = 24,
}: {
  names: string[];
  extra?: number;
  size?: number;
}) {
  const shown = names.slice(0, 4);
  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((name, index) => (
          <span key={`${name}-${index}`} className="rounded-full ring-2 ring-white">
            <Avatar name={name} size={size} shape="circle" />
          </span>
        ))}
      </div>
      {extra > 0 ? (
        <span className="ml-1.5 text-[10px] font-medium text-zinc-400">+{extra}</span>
      ) : null}
    </div>
  );
}

function FigmaGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M8 3h4v6H8a3 3 0 0 1 0-6Z" fill="#F24E1E" />
      <path d="M12 3h4a3 3 0 0 1 0 6h-4V3Z" fill="#FF7262" />
      <path d="M8 9h4v6H8a3 3 0 0 1 0-6Z" fill="#A259FF" />
      <circle cx="15" cy="12" r="3" fill="#1ABCFE" />
      <path d="M8 15h4v3a3 3 0 1 1-4-3Z" fill="#0ACF83" />
    </svg>
  );
}

function CourseIcon({ icon, size = 44 }: { icon: CourseIconId; size?: number }) {
  const box = 'inline-flex shrink-0 items-center justify-center rounded-[13px]';
  switch (icon) {
    case 'figma':
      return (
        <span style={{ width: size, height: size }} className={cn(box, 'bg-[#f4f4f5]')}>
          <FigmaGlyph />
        </span>
      );
    case 'camera':
      return (
        <span style={{ width: size, height: size }} className={cn(box, 'bg-[#f1f1f2]')}>
          <Aperture className="h-6 w-6 text-[#111]" />
        </span>
      );
    case 'instagram':
      return (
        <span
          style={{ width: size, height: size }}
          className={cn(box, 'bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#4f5bd5]')}
        >
          <Instagram className="h-6 w-6 text-white" />
        </span>
      );
    case 'pencil':
      return (
        <span style={{ width: size, height: size }} className={cn(box, 'bg-[#f1f1f2]')}>
          <Pencil className="h-5 w-5 text-[#111]" />
        </span>
      );
    case 'photoshop':
      return (
        <span
          style={{ width: size, height: size }}
          className={cn(box, 'bg-[#001e36]')}
        >
          <span className="text-lg font-semibold text-[#31a8ff]">Ps</span>
        </span>
      );
    case 'spanish':
    default:
      return (
        <span
          style={{ width: size, height: size }}
          className={cn(box, 'border border-black/5 bg-white text-xl')}
        >
          🇪🇸
        </span>
      );
  }
}

function ProgressRing({ value }: { value: number }) {
  const radius = 13;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <span className="relative inline-flex h-9 w-9 items-center justify-center">
      <svg viewBox="0 0 32 32" className="h-9 w-9 -rotate-90">
        <circle cx="16" cy="16" r={radius} fill="none" stroke="#ececec" strokeWidth="3" />
        <circle
          cx="16"
          cy="16"
          r={radius}
          fill="none"
          stroke="#111"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[8px] font-semibold text-[#111]">{value}%</span>
    </span>
  );
}

function Mascot({
  name = 'Standalone',
  className,
}: {
  gender?: StandaloneGender;
  name?: string;
  className?: string;
}) {
  return <AvatarIllustration seed={name} shape="circle" className={className} />;
}
function PremiumArt() {
  return (
    <svg viewBox="0 0 140 110" className="h-[92px] w-[120px] shrink-0" fill="none" aria-hidden="true">
      <path
        d="M20 86C40 75 56 78 70 87C84 78 100 75 120 86L118 97C100 88 86 90 70 99C54 90 40 88 22 97Z"
        fill="#fff"
        stroke="#111"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M70 87V99" stroke="#111" strokeWidth="2" />
      <path d="M31 88C45 82 56 84 63 89" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M50 71C38 69 34 55 44 49C42 37 56 29 66 35C72 25 88 27 90 39C102 39 106 53 97 61C104 71 94 81 82 77C76 85 60 83 56 75Z"
        fill="#f7c6d9"
        stroke="#111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M56 53C60 49 64 53 60 57M74 45C78 41 82 45 78 49M82 61C86 57 90 61 86 65"
        stroke="#111"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M112 32l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" fill="#fff" stroke="#111" strokeWidth="1.5" />
      <path d="M27 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fff" stroke="#111" strokeWidth="1.4" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Chart                                    */
/* -------------------------------------------------------------------------- */

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function LineChart({ data }: { data: WeeklyHour[] }) {
  const x0 = 48;
  const x1 = 502;
  const yBottom = 168;
  const yTop = 34;
  const step = data.length > 1 ? (x1 - x0) / (data.length - 1) : 0;
  const points = data.map((item, index) => ({
    x: x0 + index * step,
    y: yBottom - (Math.min(item.value, 5) / 5) * (yBottom - yTop),
    label: item.label,
    day: item.day,
  }));
  const path = smoothPath(points);

  return (
    <svg viewBox="0 0 520 210" className="mt-2 w-full" role="img" aria-label="Learning hours chart">
      {[0, 1, 2, 3, 4, 5].map((tick) => {
        const y = yBottom - (tick / 5) * (yBottom - yTop);
        return (
          <text key={tick} x="4" y={y + 3} fontSize="9" fill="#a1a1aa">
            {tick}
          </text>
        );
      })}
      <path
        d={path}
        fill="none"
        stroke="#18181b"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((point) => {
        const width = point.label.length * 6.8 + 14;
        return (
          <g key={point.day}>
            <circle cx={point.x} cy={point.y} r="5.5" fill="#ffffff" />
            <circle cx={point.x} cy={point.y} r="3.4" fill="#18181b" />
            <rect
              x={point.x - width / 2}
              y={point.y - 27}
              width={width}
              height="16"
              rx="8"
              fill="#ffffff"
              stroke="#ececec"
            />
            <text
              x={point.x}
              y={point.y - 16}
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="#18181b"
            >
              {point.label}
            </text>
            <text x={point.x} y="197" textAnchor="middle" fontSize="9" fill="#a1a1aa">
              {point.day}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Sidebar                                   */
/* -------------------------------------------------------------------------- */

function Sidebar({
  activeView,
  hasUpcoming,
  onSelect,
  onLogout,
}: {
  activeView: ViewId;
  hasUpcoming: boolean;
  onSelect: (view: ViewId) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="fixed bottom-3 left-3 top-3 z-40 flex w-[80px] flex-col items-center rounded-[26px] bg-[#0c0c0c] px-3 py-5">
      <button
        type="button"
        onClick={() => onSelect('dashboard')}
        aria-label="Standalone dashboard"
        className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-white/[0.06] ring-1 ring-white/10 transition-colors hover:bg-white/10"
      >
        <img src="/logo-mark.png" alt="Standalone" className="h-6 w-6 object-contain" />
      </button>

      <nav className="mt-7 flex flex-1 flex-col items-center gap-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-label={item.label}
              title={item.label}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-11 w-11 items-center justify-center rounded-[15px] transition-colors',
                active ? 'bg-white/12 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon className="h-[19px] w-[19px]" />
              {item.id === 'schedule' && hasUpcoming ? (
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="mb-2 h-px w-6 bg-white/10" />
      <button
        type="button"
        onClick={onLogout}
        aria-label="Log out"
        title="Log out"
        className="flex h-11 w-11 items-center justify-center rounded-[15px] text-white/55 transition-colors hover:bg-white/5 hover:text-white"
      >
        <LogOut className="h-[19px] w-[19px]" />
      </button>
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Dashboard                                   */
/* -------------------------------------------------------------------------- */

function CourseRow({ course, onOpen }: { course: StudyCourse; onOpen: (course: StudyCourse) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-[18px] bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)] sm:gap-4 sm:px-4">
      <CourseIcon icon={course.icon} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-[#111]">{course.title}</p>
        <p className="truncate text-[11px] text-zinc-400">by {course.author}</p>
      </div>
      <div className="hidden items-center gap-4 text-[11px] text-zinc-500 sm:flex">
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {course.duration}
        </span>
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-[#111] text-[#111]" />
          {course.rating.toFixed(1)}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onOpen(course)}
        className="shrink-0 rounded-full bg-[#111] px-3 py-1.5 text-[11px] font-medium text-white transition-opacity hover:opacity-80 sm:px-4 sm:py-2 sm:text-xs"
      >
        View course
      </button>
    </div>
  );
}

function ClockWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#1c1c1e] via-[#2c2c2e] to-[#3a3a3c] p-4 text-white shadow-[0_6px_18px_rgba(0,0,0,0.18)]">
      <div className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/5" />
      <div className="relative flex items-center justify-between">
        <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/55">Clock</span>
        <Clock className="h-3.5 w-3.5 text-white/55" />
      </div>
      <p className="relative mt-3 font-sans text-[30px] font-semibold leading-none tracking-tight tabular-nums">
        {hours}:{minutes}
        <span className="ml-0.5 text-[15px] font-medium text-white/45">:{seconds}</span>
      </p>
      <p className="relative mt-2 truncate text-[11px] text-white/65">{dateLabel}</p>
      <p className="relative mt-1 flex items-center gap-1 text-[10px] text-white/45">
        <MapPin className="h-3 w-3" />
        Jakarta, ID
      </p>
    </div>
  );
}

function WeatherWidget() {
  return (
    <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#4a90d9] via-[#63a8e8] to-[#8fcbf4] p-4 text-white shadow-[0_6px_18px_rgba(59,130,196,0.28)]">
      <div className="absolute -right-5 -top-6 h-20 w-20 rounded-full bg-white/15" />
      <div className="relative flex items-center justify-between">
        <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/70">Weather</span>
        <MapPin className="h-3.5 w-3.5 text-white/70" />
      </div>
      <div className="relative mt-2 flex items-start justify-between">
        <div>
          <p className="text-[30px] font-semibold leading-none tracking-tight">29°</p>
          <p className="mt-1 truncate text-[11px] text-white/85">Partly cloudy</p>
        </div>
        <CloudSun className="h-9 w-9 text-white/95" />
      </div>
      <div className="relative mt-3 flex items-center gap-2.5 text-[10px] text-white/80">
        <span className="flex items-center gap-1">
          <Droplets className="h-3 w-3" />
          64%
        </span>
        <span className="flex items-center gap-1">
          <Wind className="h-3 w-3" />
          12 km/h
        </span>
        <span className="flex items-center gap-1">
          <Thermometer className="h-3 w-3" />
          31/24
        </span>
      </div>
    </div>
  );
}

function DashboardView({
  user,
  classes,
  onContinueClass,
  onSearchPartners,
  onOpenClass,
  onBrowseClasses,
}: {
  user: StandaloneSessionUser;
  classes: CommunityClass[];
  onContinueClass: (cls: CommunityClass) => void;
  onSearchPartners: (query: string) => void;
  onOpenClass: () => void;
  onBrowseClasses: () => void;
}) {
  const [courseIndex, setCourseIndex] = useState(0);
  const [tab, setTab] = useState<'all' | 'newest' | 'top' | 'popular'>('all');
  const [metric, setMetric] = useState<'hours' | 'courses'>('hours');
  const [period, setPeriod] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [search, setSearch] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  const weekItems = useMemo(
    () =>
      classes
        .filter((cls) => isWeeklyMember(cls, user.name) && !classWeekComplete(cls))
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [classes, user.name]
  );
  const safeIndex = weekItems.length ? Math.min(courseIndex, weekItems.length - 1) : 0;
  const currentClass = weekItems[safeIndex];
  const currentMeta = currentClass ? courseForTopic(currentClass.topic) : undefined;
  const firstName = user.name.split(/\s+/)[0] || 'Josh';

  const courses = useMemo(() => {
    const list = [...COURSES];
    if (tab === 'top') list.sort((a, b) => b.rating - a.rating);
    if (tab === 'popular') list.sort((a, b) => b.students - a.students);
    if (tab === 'newest') list.reverse();
    return list;
  }, [tab]);

  const chartData = period === 'Weekly' ? WEEKLY_HOURS : MONTHLY_HOURS;
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  type HeroSlide =
    | { kind: 'greeting' }
    | {
        kind: 'ad' | 'top';
        kicker: string;
        title: string;
        subtitle: string;
        cta: string;
        onCta: () => void;
        rating?: number;
        accent: string;
      };

  const topRated = useMemo(() => {
    const groups = new Map<string, { cls: CommunityClass; avg: number; count: number }>();
    classes.forEach((cls) => {
      const reviews = cls.reviews ?? [];
      if (!reviews.length) return;
      const d = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
      const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      const cur = groups.get(key);
      if (!cur || avg > cur.avg) groups.set(key, { cls, avg, count: reviews.length });
    });
    return Array.from(groups.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 2)
      .map(([, value]) => value);
  }, [classes]);

  const agentAction = useMemo(
    () => suggestDashboardAction(classes, user.name),
    [classes, user.name]
  );
  const agentClass = agentAction.classId
    ? classes.find((cls) => cls.id === agentAction.classId)
    : undefined;

  const heroSlides: HeroSlide[] = [
    { kind: 'greeting' },
    {
      kind: 'ad',
      kicker: 'AI co-pilot',
      title: agentAction.title,
      subtitle: agentAction.detail,
      cta: agentAction.cta,
      onCta: () => {
        if (agentClass && (agentAction.action === 'review' || agentAction.action === 'continue')) {
          onContinueClass(agentClass);
          return;
        }
        if (agentAction.action === 'open-class') {
          onOpenClass();
          return;
        }
        onBrowseClasses();
      },
      accent: 'linear-gradient(135deg, #111111 0%, #3f3f46 55%, #18181b 100%)',
    },
    {
      kind: 'ad',
      kicker: 'Community',
      title: 'Study together in the Discord hall',
      subtitle: 'Voice rooms every week.',
      cta: 'Find classes',
      onCta: onBrowseClasses,
      accent: 'linear-gradient(135deg, #6d28d9 0%, #4f46e5 48%, #2563eb 100%)',
    },
    ...topRated.map((item) => {
      const monthLabel = new Date(`${item.cls.date}T00:00:00`).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      return {
        kind: 'top' as const,
        kicker: `Top rated · ${monthLabel}`,
        title: item.cls.topic,
        subtitle: `by ${item.cls.hostName}`,
        cta: 'Lihat kelas',
        onCta: () => onSearchPartners(item.cls.topic),
        rating: Number(item.avg.toFixed(1)),
        accent: 'linear-gradient(135deg, #f59e0b 0%, #f97316 48%, #e11d48 100%)',
      };
    }),
    {
      kind: 'ad',
      kicker: 'Host a class',
      title: 'Open your own weekly class',
      subtitle: 'Lead a session and grow together.',
      cta: 'Buka kelas',
      onCta: onOpenClass,
      accent: 'linear-gradient(135deg, #059669 0%, #0d9488 48%, #0891b2 100%)',
    },
  ];

  const activeHero = heroSlides[heroIndex % heroSlides.length] ?? heroSlides[0];
  const onAccent = activeHero.kind !== 'greeting';

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div className="grid grid-cols-1 gap-6 xl:h-full xl:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)]">
      {/* Left column */}
      <div className="flex min-w-0 flex-col gap-5 xl:min-h-0">
        {/* Greeting / promo auto slider (greeting sets the card size) */}
        <section className="relative overflow-hidden rounded-[26px] bg-[#f1f1f2] px-6 py-7 sm:px-8">
          <div
            className={cn('relative z-10', activeHero.kind === 'greeting' ? '' : 'invisible')}
            aria-hidden={activeHero.kind !== 'greeting'}
          >
            <p className="inline-flex items-center rounded-full border border-white/70 bg-white/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-500 shadow-[0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-md">
              {todayLabel}
            </p>
            <h1 className="mt-2 max-w-[13ch] text-[26px] font-bold leading-tight tracking-tight text-[#111] sm:text-[30px]">
              Hello {firstName}!
            </h1>
            <p className="mt-1 text-sm text-zinc-500">It&apos;s good to see you again.</p>
          </div>

          {activeHero.kind === 'greeting' ? (
            <>
              <div
                className="absolute inset-0 z-0"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #ffffff 0%, #ededf0 42%, #d6d6db 100%)',
                }}
              >
                <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/70 blur-3xl" />
                <div className="absolute -bottom-24 left-6 h-48 w-48 rounded-full bg-zinc-400/25 blur-3xl" />
                <div className="absolute right-1/4 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-white/50 blur-2xl" />
              </div>
              <Mascot
                name={user.name}
                gender={user.gender ?? 'male'}
                className="pointer-events-none absolute -bottom-2 right-4 h-[130px] w-[130px] rounded-full shadow-[0_14px_34px_rgba(0,0,0,0.2)] ring-4 ring-white/50 sm:right-8 sm:h-[150px] sm:w-[150px]"
              />
            </>
          ) : (
            <>
              <div
                className="absolute inset-0 z-0"
                style={{ backgroundImage: activeHero.accent }}
              >
                <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/25 blur-3xl" />
                <div className="absolute -bottom-20 left-8 h-44 w-44 rounded-full bg-white/15 blur-3xl" />
                <div className="absolute right-1/3 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-white/10 blur-2xl" />
              </div>

              <img
                src="/logo-mark.png"
                alt="Standalone"
                className="pointer-events-none absolute right-5 top-4 z-10 h-14 w-auto object-contain opacity-95 drop-shadow-[0_8px_20px_rgba(0,0,0,0.28)] sm:right-6 sm:top-5 sm:h-16"
              />

              <div
                key={heroIndex}
                className="absolute inset-0 z-10 flex flex-col justify-center px-6 py-5 sm:px-8"
                style={{ animation: 'heroFade 480ms ease' }}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">
                  {activeHero.kicker}
                </p>
                <h2 className="mt-1 line-clamp-1 max-w-[60%] text-[20px] font-bold leading-tight tracking-tight text-white drop-shadow-sm sm:text-[24px]">
                  {activeHero.title}
                </h2>
                <p className="mt-1 line-clamp-1 max-w-[60%] text-[12px] leading-tight text-white/80">
                  {activeHero.subtitle}
                </p>
                {activeHero.kind === 'top' ? (
                  <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-full border border-white/40 bg-white/20 px-2.5 py-1 text-[10px] font-semibold leading-none text-white backdrop-blur-md">
                    <Star className="h-3 w-3 fill-white" />
                    {activeHero.rating}
                  </span>
                ) : null}
              </div>

              <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2 sm:right-6">
                <button
                  type="button"
                  onClick={activeHero.onCta}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-4 py-2 text-[11px] font-medium leading-none text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-md transition-all hover:bg-white/30 hover:shadow-[0_10px_28px_rgba(0,0,0,0.24)]"
                >
                  {activeHero.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}

          <div className="absolute bottom-3 left-6 z-20 flex items-center gap-1.5 sm:left-8">
            {heroSlides.map((slide, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                onClick={() => setHeroIndex(index)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  index === heroIndex % heroSlides.length
                    ? cn('w-5', onAccent ? 'bg-white' : 'bg-[#111]')
                    : cn(
                        'w-1.5',
                        onAccent ? 'bg-white/40 hover:bg-white/70' : 'bg-zinc-300 hover:bg-zinc-400'
                      )
                )}
              />
            ))}
          </div>
        </section>

        {/* Weekly continue */}
        <section className="rounded-[22px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
          {currentClass ? (
            <>
              <div className="flex items-center gap-3">
                <CourseIcon icon={currentMeta?.icon ?? 'pencil'} />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                    Continue learning
                  </p>
                  <p className="truncate text-[13px] font-semibold text-[#111]">
                    {currentMeta?.title ?? currentClass.topic}
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">by {currentClass.hostName}</p>
                </div>
                <div className="hidden items-center gap-3 sm:flex">
                  <ProgressRing value={Math.round(classWeekProgress(currentClass) * 100)} />
                </div>
                <button
                  type="button"
                  onClick={() => onContinueClass(currentClass)}
                  className="shrink-0 rounded-full bg-[#111] px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-80 sm:px-5"
                >
                  Continue
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3">
                <div className="flex items-center gap-1.5">
                  {weekItems.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Show ${item.topic}`}
                      onClick={() => setCourseIndex(index)}
                      className={cn(
                        'h-1.5 rounded-full transition-all',
                        index === safeIndex ? 'w-5 bg-[#111]' : 'w-1.5 bg-zinc-300 hover:bg-zinc-400'
                      )}
                    />
                  ))}
                  <span className="ml-2 text-[10px] text-zinc-400">
                    {safeIndex + 1} of {weekItems.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous course"
                    onClick={() =>
                      setCourseIndex((index) => (index - 1 + weekItems.length) % weekItems.length)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-[#111]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next course"
                    onClick={() => setCourseIndex((index) => (index + 1) % weekItems.length)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-[#111]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#f1f1f2] text-[#111]">
                <CalendarPlus className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-400">
                  Continue learning
                </p>
                <p className="text-[13px] font-semibold text-[#111]">Belum ada kelas minggu ini</p>
              </div>
              <button
                type="button"
                onClick={onBrowseClasses}
                className="shrink-0 rounded-full bg-[#111] px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-80 sm:px-5"
              >
                Cari kelas
              </button>
            </div>
          )}
        </section>

        {/* Courses */}
        <section className="flex min-h-0 flex-1 flex-col">
          <h2 className="shrink-0 text-[20px] font-bold tracking-tight text-[#111]">Courses</h2>
          <div className="mt-3 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1 text-[13px]">
            {(
              [
                ['all', 'All Courses'],
                ['newest', 'The Newest'],
                ['top', 'Top Rated'],
                ['popular', 'Most Popular'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  'pb-1.5 transition-colors',
                  tab === id
                    ? 'border-b-2 border-[#111] font-semibold text-[#111]'
                    : 'text-zinc-400 hover:text-zinc-600'
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="courses-scroll mt-4 min-h-0 flex-1 space-y-2.5">
            {courses.map((course) => (
              <CourseRow
                key={course.id}
                course={course}
                onOpen={(selected) => onSearchPartners(selected.topic)}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Right column */}
        <div className="flex min-w-0 flex-col gap-5 xl:min-h-0">
        {/* Top bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && search.trim()) onSearchPartners(search.trim());
              }}
              placeholder="Search"
              className="h-11 w-full rounded-[14px] bg-white pl-10 pr-4 text-sm text-[#111] shadow-[0_2px_10px_rgba(0,0,0,0.04)] outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-[#111]/10"
            />
          </div>
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setBellOpen((open) => !open)}
              className="relative flex h-11 w-11 items-center justify-center rounded-[14px] bg-white text-zinc-600 shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition-colors hover:text-[#111]"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-3 top-2.5 h-2 w-2 rounded-full bg-[#ef4444]" />
            </button>
            {bellOpen ? (
              <div className="absolute right-0 top-14 z-30 w-64 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5">
                <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Notifications
                </p>
                <div className="space-y-1">
                  <div className="rounded-xl bg-[#f6f6f6] px-3 py-2">
                    <p className="text-xs font-medium text-[#111]">Maya wants to study Figma</p>
                    <p className="text-[10px] text-zinc-400">Jakarta Selatan · 2m ago</p>
                  </div>
                  <div className="rounded-xl bg-[#f6f6f6] px-3 py-2">
                    <p className="text-xs font-medium text-[#111]">Session confirmed with Nadia</p>
                    <p className="text-[10px] text-zinc-400">Tomorrow · 19.00</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
          <Avatar name={user.name} />
        </div>

        {/* Widgets */}
        <div className="grid grid-cols-2 gap-3">
          <ClockWidget />
          <WeatherWidget />
        </div>

        {/* Statistics */}
        <section className="rounded-[22px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-[12px]">
              <button
                type="button"
                onClick={() => setMetric('hours')}
                className={cn(
                  'pb-1 transition-colors',
                  metric === 'hours'
                    ? 'border-b-2 border-[#111] font-semibold text-[#111]'
                    : 'text-zinc-400 hover:text-zinc-600'
                )}
              >
                Learning Hours
              </button>
              <button
                type="button"
                onClick={() => setMetric('courses')}
                className={cn(
                  'pb-1 transition-colors',
                  metric === 'courses'
                    ? 'border-b-2 border-[#111] font-semibold text-[#111]'
                    : 'text-zinc-400 hover:text-zinc-600'
                )}
              >
                My Courses
              </button>
            </div>
            <div className="relative">
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value as 'Weekly' | 'Monthly')}
                className="appearance-none rounded-lg bg-[#f4f4f5] py-1.5 pl-3 pr-7 text-[11px] font-medium text-[#111] outline-none focus:ring-2 focus:ring-[#111]/10"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            </div>
          </div>

          {metric === 'hours' ? (
            <LineChart data={chartData} />
          ) : (
            <div className="mt-4 space-y-3">
              {COURSES.map((course, index) => {
                const progress = [72, 48, 33, 61, 25][index] ?? 20;
                return (
                  <div key={course.id}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#111]">{course.title}</span>
                      <span className="text-zinc-400">{progress}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className="h-full rounded-full bg-[#111]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Open a new class */}
        <section className="flex items-center justify-between gap-3 rounded-[24px] bg-white p-5 shadow-[0_22px_50px_-16px_rgba(0,0,0,0.24)] ring-1 ring-black/[0.04] xl:mt-auto">
          <div>
            <span className="inline-flex rounded-full bg-[#111] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white">
              Community
            </span>
            <h3 className="mt-2 text-[17px] font-bold tracking-tight text-[#111]">Buka kelas baru</h3>
            <p className="mt-1 max-w-[210px] text-[11px] leading-relaxed text-zinc-500">
              Buat sesi belajar dan ajak partner bergabung lewat voice.
            </p>
            <button
              type="button"
              onClick={onOpenClass}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#111] px-4 py-2 text-[11px] font-medium text-white transition-opacity hover:opacity-80"
            >
              <Plus className="h-3.5 w-3.5" />
              Buka kelas
            </button>
          </div>
          <PremiumArt />
        </section>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Partners                                  */
/* -------------------------------------------------------------------------- */

function topicMatches(topic: string, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  const t = topic.toLowerCase();
  return t.includes(q) || q.includes(t);
}

function partnerRoomMembers(partner: StudyPartner): string[] {
  const others = PARTNERS.filter((item) => item.id !== partner.id);
  const seed = partner.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const start = seed % others.length;
  const count = Math.min(2 + (partner.id.length % 3), others.length);
  return Array.from({ length: count }, (_, index) => others[(start + index) % others.length].name);
}

function PartnerCard({
  partner,
  query,
  accepted,
  userName,
  onSchedule,
  onAccept,
  onJoinDiscord,
}: {
  partner: StudyPartner;
  query: string;
  accepted: boolean;
  userName: string;
  onSchedule: (partner: StudyPartner, topic: string) => void;
  onAccept: (partner: StudyPartner) => void;
  onJoinDiscord: (channel: string) => void;
}) {
  const matchedTopic =
    partner.topics.find((topic) => topicMatches(topic, query)) ?? partner.topics[0];
  const room = PARTNER_ROOM[partner.id] ?? { mode: 'Online' as const, channel: 'General Study' };
  const members = partnerRoomMembers(partner);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="flex items-start gap-3.5">
        <Avatar name={partner.name} size={56} />
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="truncate text-[17px] font-semibold text-[#111]">{partner.name}</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">{partner.handle}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[11px] font-medium text-[#111]">
          <Star className="h-3 w-3 fill-[#111] text-[#111]" />
          {partner.rating.toFixed(1)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {partner.topics.map((topic) => (
          <span
            key={topic}
            className={cn(
              'rounded-full px-2.5 py-1 font-mono text-[10px]',
              topicMatches(topic, query)
                ? 'bg-[#111] text-white'
                : 'bg-zinc-100 text-zinc-600'
            )}
          >
            #{topic}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 shrink-0" />
          {partner.availability}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 shrink-0" />
          {partner.distanceKm} km away
        </span>
      </div>

      {accepted ? (
        <div className="mt-4 rounded-2xl border border-black/[0.06] bg-[#fafafa] p-3">
          <div className="flex items-center gap-1.5 text-[12px] text-zinc-500">
            {room.mode === 'Online' ? (
              <Headphones className="h-4 w-4" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
            {room.mode === 'Online' ? `#${room.channel}` : partner.location}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <AvatarStack names={[userName, ...members]} size={28} />
            <span className="text-[12px] font-medium text-zinc-500">
              {members.length + 1} joined
            </span>
          </div>
          <div className="mt-3">
            {room.mode === 'Online' ? (
              <button
                type="button"
                onClick={() => onJoinDiscord(room.channel ?? 'General Study')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#5865F2] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Mic className="h-4 w-4" />
                Join voice
              </button>
            ) : (
              <span className="flex w-full items-center justify-center gap-1.5 truncate rounded-full bg-[#eafaf0] px-3 py-2.5 text-[13px] font-semibold text-[#15803d]">
                <Check className="h-4 w-4 shrink-0" />
                Joined · meet at {partner.location}
              </span>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-auto pt-4">
        {accepted ? (
          <button
            type="button"
            onClick={() => onAccept(partner)}
            className="inline-flex w-full items-center justify-center rounded-full border border-zinc-200 py-2.5 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
          >
            Leave session
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSchedule(partner, matchedTopic)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-zinc-200 py-2.5 text-[13px] font-medium text-[#111] transition-colors hover:bg-zinc-50"
            >
              <CalendarPlus className="h-4 w-4" />
              Schedule
            </button>
            <button
              type="button"
              onClick={() => onAccept(partner)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#111] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-80"
            >
              <Check className="h-4 w-4" />
              Accept
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const CLASS_JOIN_CUTOFF_HOURS = 24;
const CLASS_DURATION_HOURS = 2;

function classStartTime(cls: CommunityClass): number {
  return new Date(`${cls.date}T${cls.time || '00:00'}:00`).getTime();
}

function hoursUntilClass(cls: CommunityClass): number {
  return (classStartTime(cls) - Date.now()) / 36e5;
}

function classJoinState(cls: CommunityClass): { open: boolean; label: string } {
  const hours = hoursUntilClass(cls);
  if (Number.isNaN(hours)) return { open: false, label: 'Invalid date' };
  if (hours < 0) return { open: false, label: 'Class ended' };
  if (hours < CLASS_JOIN_CUTOFF_HOURS) return { open: false, label: 'Enrollment closed' };
  return { open: true, label: 'Open for joining' };
}

function classHasStarted(cls: CommunityClass): boolean {
  const start = classStartTime(cls);
  return !Number.isNaN(start) && Date.now() >= start;
}

function classIsCompleted(cls: CommunityClass): boolean {
  const start = classStartTime(cls);
  return !Number.isNaN(start) && Date.now() > start + CLASS_DURATION_HOURS * 36e5;
}

function classReviewStats(cls: CommunityClass): { avg: number; count: number } {
  const reviews = cls.reviews ?? [];
  if (reviews.length === 0) return { avg: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { avg: total / reviews.length, count: reviews.length };
}

function findUserReview(cls: CommunityClass, userName: string) {
  return (cls.reviews ?? []).find((review) => review.userName === userName);
}

function classCycleStart(cls: CommunityClass): number {
  if (cls.cycleStartedAt) {
    const parsed = new Date(cls.cycleStartedAt).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  return classStartTime(cls);
}

function classWeekProgress(cls: CommunityClass): number {
  const start = classCycleStart(cls);
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.min(1, (Date.now() - start) / WEEK_MS));
}

function classWeekComplete(cls: CommunityClass): boolean {
  return classWeekProgress(cls) >= 1;
}

function isWeeklyMember(cls: CommunityClass, userName: string): boolean {
  return (cls.weeklyMembers ?? cls.participants).includes(userName);
}

function courseForTopic(topic: string): StudyCourse | undefined {
  return (
    CURRENT_COURSES.find((item) => item.topic === topic) ??
    COURSES.find((item) => item.topic === topic)
  );
}

function ClassCard({
  cls,
  userName,
  allowVoice = false,
  onJoin,
  onJoinDiscord,
  onDetail,
  onReview,
  onDecline,
}: {
  cls: CommunityClass;
  userName: string;
  allowVoice?: boolean;
  onJoin: (cls: CommunityClass) => void;
  onJoinDiscord?: (channel: string) => void;
  onDetail: (cls: CommunityClass) => void;
  onReview?: (cls: CommunityClass) => void;
  onDecline?: (cls: CommunityClass) => void;
}) {
  const date = formatSessionDate(cls.date);
  const joined = cls.participants.includes(userName);
  const weekMember = isWeeklyMember(cls, userName);
  const seatsLeft = Math.max(cls.seats - cls.participants.length, 0);
  const full = seatsLeft === 0;
  const state = classJoinState(cls);
  const completed = classIsCompleted(cls);
  const rating = classReviewStats(cls);
  const myReview = findUserReview(cls, userName);

  const declineButton = onDecline ? (
    <button
      type="button"
      onClick={() => onDecline(cls)}
      className="shrink-0 rounded-full border border-zinc-200 px-3 py-2.5 text-[12px] font-medium text-zinc-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
    >
      Decline
    </button>
  ) : null;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-black/[0.06] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="flex items-start gap-3.5">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#111] text-white">
          <span className="text-[8px] font-medium uppercase leading-none tracking-wider text-white/55">
            {date.weekday}
          </span>
          <span className="text-lg font-bold leading-none">{date.day}</span>
          <span className="text-[8px] leading-none text-white/55">{date.month}</span>
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="truncate text-[17px] font-semibold text-[#111]">{cls.topic}</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">
            hosted by {cls.hostHandle}
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider',
            cls.mode === 'Online' ? 'bg-[#e8f4ff] text-[#2563eb]' : 'bg-[#eafaf0] text-[#15803d]'
          )}
        >
          {cls.mode}
        </span>
      </div>

      {cls.note ? (
        <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-zinc-500">{cls.note}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" />
          {cls.time}
        </span>
        <span className="flex items-center gap-1.5">
          {cls.mode === 'Online' ? (
            <Headphones className="h-4 w-4" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
          {cls.mode === 'Online' ? `#${cls.channel}` : cls.location}
        </span>
        {rating.count > 0 ? (
          <span className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-[#111] text-[#111]" />
            {rating.avg.toFixed(1)}
            <span className="text-zinc-400">({rating.count})</span>
          </span>
        ) : null}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2">
          <AvatarStack
            names={cls.participants}
            extra={Math.max(cls.participants.length - 4, 0)}
            size={28}
          />
          <span className="text-[12px] font-medium text-zinc-500">
            {cls.participants.length}/{cls.seats} joined
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDetail(cls)}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-2.5 text-[13px] font-medium text-[#111] transition-colors hover:bg-zinc-50"
          >
            <CalendarDays className="h-4 w-4" />
            Detail
          </button>
          <div className="min-w-0 flex-1">
            {joined && allowVoice ? (
              completed ? (
                myReview ? (
                  <button
                    type="button"
                    onClick={() => onReview?.(cls)}
                    title="Ubah review"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#fff8e6] py-2.5 text-[13px] font-semibold text-[#a16207] transition-colors hover:bg-[#fdf0cc]"
                  >
                    <Star className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
                    Your rating {myReview.rating.toFixed(1)}
                  </button>
                ) : onReview ? (
                  <button
                    type="button"
                    onClick={() => onReview(cls)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-80"
                  >
                    <Star className="h-4 w-4" />
                    Review
                  </button>
                ) : (
                  <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-zinc-100 py-2.5 text-[13px] font-medium text-zinc-500">
                    <Check className="h-4 w-4" />
                    Completed
                  </span>
                )
              ) : cls.mode === 'Online' ? (
                classHasStarted(cls) ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onJoinDiscord?.(cls.channel ?? 'General Study')}
                      className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#5865F2] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      <Mic className="h-4 w-4" />
                      Join voice
                    </button>
                    {declineButton}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-zinc-100 px-3 py-2.5 text-[13px] font-medium text-zinc-500">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span className="truncate whitespace-nowrap">
                        Starts {date.month} {date.day} · {cls.time}
                      </span>
                    </span>
                    {declineButton}
                  </div>
                )
              ) : (
                <div className="flex items-center gap-2">
                  <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#eafaf0] py-2.5 text-[13px] font-semibold text-[#15803d]">
                    <Check className="h-4 w-4" />
                    Joined
                  </span>
                  {declineButton}
                </div>
              )
            ) : weekMember ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#eafaf0] py-2.5 text-[13px] font-semibold text-[#15803d]">
                  <Check className="h-4 w-4" />
                  Accepted
                </span>
                {declineButton}
              </div>
            ) : completed ? (
              <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-zinc-100 py-2.5 text-[13px] font-medium text-zinc-500">
                <Check className="h-4 w-4" />
                Completed
              </span>
            ) : !state.open ? (
              <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-zinc-100 py-2.5 text-[13px] font-medium text-zinc-500">
                <Clock className="h-4 w-4" />
                {state.label}
              </span>
            ) : full ? (
              <span className="flex w-full items-center justify-center rounded-full bg-zinc-100 py-2.5 text-[13px] font-medium text-zinc-500">
                Full
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onJoin(cls)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-80"
              >
                <Check className="h-4 w-4" />
                Accept
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassDetailModal({
  cls,
  userName,
  onClose,
  onReview,
  canRestart = false,
  onRestart,
  isMember = false,
  onDecline,
}: {
  cls: CommunityClass;
  userName: string;
  onClose: () => void;
  onReview?: (cls: CommunityClass) => void;
  canRestart?: boolean;
  onRestart?: (cls: CommunityClass) => void;
  isMember?: boolean;
  onDecline?: (cls: CommunityClass) => void;
}) {
  const date = formatSessionDate(cls.date);
  const state = classJoinState(cls);
  const completed = classIsCompleted(cls);
  const status = completed ? 'Completed' : state.label;
  const place = cls.mode === 'Online' ? `#${cls.channel} on Discord` : cls.location;
  const rating = classReviewStats(cls);
  const myReview = findUserReview(cls, userName);
  const weekPercent = Math.round(classWeekProgress(cls) * 100);
  const weekDone = classWeekComplete(cls);

  return (
    <ModalShell onClose={onClose}>
      <div className="flex items-start gap-3">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-[#111] text-white">
          <span className="text-[8px] font-medium uppercase leading-none tracking-wider text-white/55">
            {date.weekday}
          </span>
          <span className="text-lg font-bold leading-none">{date.day}</span>
          <span className="text-[8px] leading-none text-white/55">{date.month}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-[#111]">{cls.topic}</p>
          <p className="truncate font-mono text-[11px] text-zinc-400">hosted by {cls.hostHandle}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider',
            cls.mode === 'Online' ? 'bg-[#e8f4ff] text-[#2563eb]' : 'bg-[#eafaf0] text-[#15803d]'
          )}
        >
          {cls.mode}
        </span>
      </div>

      <div className="mt-5 space-y-3 rounded-2xl bg-[#f6f6f6] p-4">
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Tanggal</span>
          <span className="text-right text-[13px] font-semibold text-[#111]">
            {date.weekday[0] + date.weekday.slice(1).toLowerCase()} {date.day} {date.month}
          </span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Jam</span>
          <span className="text-right text-[13px] font-medium text-[#111]">{cls.time}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Tempat</span>
          <span className="text-right text-[13px] font-medium text-[#111]">{place}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Peserta</span>
          <span className="text-right text-[13px] font-medium text-[#111]">
            {cls.participants.length}/{cls.seats} joined
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Status</span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111]">
            {status}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Progress minggu</span>
          <span className="flex items-center gap-2 text-right text-[13px] font-semibold text-[#111]">
            {weekPercent}%
            {weekDone ? (
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
                Selesai
              </span>
            ) : null}
          </span>
        </div>
        {cls.note ? (
          <div className="flex items-start justify-between gap-4">
            <span className="text-[11px] font-medium text-zinc-500">Catatan</span>
            <span className="text-right text-[12px] leading-relaxed text-zinc-600">{cls.note}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <AvatarStack
          names={cls.participants}
          extra={Math.max(cls.participants.length - 4, 0)}
          size={28}
        />
        <span className="text-[12px] text-zinc-500">
          {cls.participants.length} {cls.participants.length === 1 ? 'participant' : 'participants'}
        </span>
      </div>

      {rating.count > 0 || (completed && onReview) ? (
        <div className="mt-4 rounded-2xl border border-zinc-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-500">Rating kelas</span>
            {rating.count > 0 ? (
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#111]">
                <Star className="h-4 w-4 fill-[#111] text-[#111]" />
                {rating.avg.toFixed(1)}
                <span className="text-[11px] font-normal text-zinc-400">({rating.count})</span>
              </span>
            ) : (
              <span className="text-[12px] text-zinc-400">Belum ada review</span>
            )}
          </div>

          {(cls.reviews ?? []).length > 0 ? (
            <div className="mt-3 space-y-2">
              {(cls.reviews ?? []).map((review) => (
                <div key={review.userName} className="rounded-xl bg-[#f6f6f6] px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12px] font-semibold text-[#111]">
                      {review.userName}
                    </span>
                    <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[#a16207]">
                      <Star className="h-3 w-3 fill-[#f59e0b] text-[#f59e0b]" />
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  {review.comment ? (
                    <p className="mt-1 text-[12px] leading-relaxed text-zinc-600">{review.comment}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {completed && onReview ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReview(cls);
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111] py-2.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-80"
            >
              <Star className="h-4 w-4" />
              {myReview ? 'Ubah review' : 'Beri review'}
            </button>
          ) : null}
        </div>
      ) : null}

      {canRestart && onRestart ? (
        <button
          type="button"
          onClick={() => onRestart(cls)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111] py-2.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-80"
        >
          <CalendarPlus className="h-4 w-4" />
          Mulai minggu baru
        </button>
      ) : null}

      {isMember && !completed && onDecline ? (
        <button
          type="button"
          onClick={() => onDecline(cls)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-red-200 py-2.5 text-[12px] font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <X className="h-4 w-4" />
          Batalkan ikut kelas
        </button>
      ) : null}

      <button
        type="button"
        onClick={onClose}
        className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-zinc-200 py-2.5 text-[12px] font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
      >
        Tutup
      </button>
    </ModalShell>
  );
}

function ReviewClassModal({
  cls,
  userName,
  onClose,
  onSubmit,
}: {
  cls: CommunityClass;
  userName: string;
  onClose: () => void;
  onSubmit: (cls: CommunityClass, rating: number, comment?: string) => void;
}) {
  const existing = findUserReview(cls, userName);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(existing?.comment ?? '');

  const labels = ['', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus', 'Luar biasa'];
  const active = hover || rating;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating === 0) return;
    onSubmit(cls, rating, comment.trim() || undefined);
  };

  return (
    <ModalShell onClose={onClose}>
      <h2 className="text-lg font-bold text-[#111]">Beri review</h2>

      <form onSubmit={submit} className="mt-5">
        <div className="flex items-center justify-center gap-1.5">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${value} bintang`}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  'h-8 w-8 transition-colors',
                  value <= active
                    ? 'fill-[#f59e0b] text-[#f59e0b]'
                    : 'fill-transparent text-zinc-300'
                )}
              />
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-[12px] font-medium text-zinc-600">
          {active > 0 ? labels[active] : 'Ketuk bintang untuk menilai'}
        </p>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
            Komentar (opsional)
          </span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            placeholder="Ceritakan pengalamanmu mengikuti kelas ini..."
            className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-[#111] outline-none placeholder:text-zinc-400 focus:border-[#111]/40"
          />
        </label>

        <button
          type="submit"
          disabled={rating === 0}
          className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#111] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Kirim review
        </button>
      </form>

      <button
        type="button"
        onClick={onClose}
        className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-zinc-200 py-2.5 text-[12px] font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
      >
        Batal
      </button>
    </ModalShell>
  );
}

function OpenClassModal({
  user,
  classes,
  onClose,
  onCreate,
}: {
  user: StandaloneSessionUser;
  classes: CommunityClass[];
  onClose: () => void;
  onCreate: (cls: CommunityClass) => void;
}) {
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(() => {
    const next = new Date();
    next.setDate(next.getDate() + 2);
    return next.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState('19:00');
  const [mode, setMode] = useState<'Online' | 'Offline'>('Online');
  const [channel, setChannel] = useState<string>(STANDALONE_DISCORD.channels[0]);
  const [location, setLocation] = useState('');
  const [seats, setSeats] = useState(8);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [aiReason, setAiReason] = useState('');

  const applyAiDraft = () => {
    const draft = suggestClassDraft(classes);
    setTopic(draft.topic);
    setNote(draft.note);
    setDate(draft.date);
    setTime(draft.time);
    setMode(draft.mode);
    setChannel(draft.channel);
    setSeats(draft.seats);
    setAiReason(draft.reason);
    setError('');
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setError('Tulis topik kelas dulu.');
      return;
    }
    const start = new Date(`${date}T${time}:00`);
    const hours = (start.getTime() - Date.now()) / 36e5;
    if (Number.isNaN(start.getTime())) {
      setError('Isi tanggal dan jam dengan benar.');
      return;
    }
    if (hours < CLASS_JOIN_CUTOFF_HOURS) {
      setError('Kelas harus dibuka minimal 24 jam sebelum mulai.');
      return;
    }
    onCreate({
      id: `class-${Date.now()}`,
      topic: cleanTopic,
      hostId: user.handle,
      hostName: user.name,
      hostHandle: user.handle,
      date,
      time,
      mode,
      channel: mode === 'Online' ? channel : undefined,
      location: mode === 'Offline' ? location.trim() || 'TBD' : undefined,
      seats: Math.max(2, Math.min(seats, 50)),
      participants: [user.name],
      weeklyMembers: [user.name],
      cycleStartedAt: new Date().toISOString(),
      note: note.trim() || undefined,
    });
  };

  return (
    <ModalShell onClose={onClose}>
      <h2 className="text-lg font-bold text-[#111]">Buka kelas</h2>

      <div className="mt-3 rounded-2xl bg-[#f6f6f6] p-3">
        <div className="flex items-start gap-2">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#111]" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-[#111]">Saran AI</p>
            <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">
              {aiReason || 'Isi topik, catatan, dan slot dari kebutuhan komunitas.'}
            </p>
          </div>
          <button
            type="button"
            onClick={applyAiDraft}
            className="shrink-0 rounded-full bg-[#111] px-3 py-1.5 text-[10px] font-semibold text-white transition-opacity hover:opacity-80"
          >
            {aiReason ? 'Isi ulang' : 'Suggest'}
          </button>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Topic</span>
            <input
              type="text"
              required
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                setError('');
              }}
              placeholder="Tulis topik bebas, mis. Design system atau Spanish speaking"
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-[#111]/40"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Mode</span>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value as 'Online' | 'Offline')}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Date</span>
            <input
              type="date"
              required
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setError('');
              }}
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Time</span>
            <input
              type="time"
              required
              value={time}
              onChange={(event) => {
                setTime(event.target.value);
                setError('');
              }}
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
            />
          </label>

          {mode === 'Online' ? (
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                Discord channel
              </span>
              <select
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
              >
                {STANDALONE_DISCORD.channels.map((option) => (
                  <option key={option} value={option}>
                    #{option}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Location</span>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Kemang, Jakarta"
                className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Seats</span>
            <input
              type="number"
              min={2}
              max={50}
              value={seats}
              onChange={(event) => setSeats(Number(event.target.value) || 2)}
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Note</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            placeholder="What will you work on together?"
            className="w-full resize-none rounded-xl border border-zinc-200 px-3 py-2.5 text-sm outline-none focus:border-[#111]/40"
          />
        </label>

        {error ? <p className="text-[11px] font-medium text-red-500">{error}</p> : null}

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-80"
        >
          <Plus className="h-4 w-4" />
          Buka kelas
        </button>
      </form>
    </ModalShell>
  );
}

function PartnerDetailModal({
  partner,
  topic,
  onClose,
  onJoinDiscord,
}: {
  partner: StudyPartner;
  topic: string;
  onClose: () => void;
  onJoinDiscord: (channel: string) => void;
}) {
  const room = PARTNER_ROOM[partner.id] ?? { mode: 'Online' as const, channel: 'General Study' };
  const where =
    room.mode === 'Online'
      ? `#${room.channel} on Standalone Discord`
      : partner.location;

  return (
    <ModalShell onClose={onClose}>
      <div className="flex items-start gap-3">
        <Avatar name={partner.name} size={48} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-[#111]">{partner.name}</p>
          <p className="truncate font-mono text-[11px] text-zinc-400">{partner.handle}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[11px] font-medium text-[#111]">
          <Star className="h-3 w-3 fill-[#111] text-[#111]" />
          {partner.rating.toFixed(1)}
        </span>
      </div>

      <div className="mt-5 space-y-3 rounded-2xl bg-[#f6f6f6] p-4">
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Belajar apa</span>
          <span className="text-right text-[13px] font-semibold text-[#111]">{topic}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Jam</span>
          <span className="text-right text-[13px] font-medium text-[#111]">
            {partner.availability}
          </span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Dimana</span>
          <span className="text-right text-[13px] font-medium text-[#111]">{where}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Jarak</span>
          <span className="text-right text-[13px] font-medium text-[#111]">
            {partner.distanceKm} km away
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[11px] font-medium text-zinc-500">Mode</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider',
              room.mode === 'Online'
                ? 'bg-[#e8f4ff] text-[#2563eb]'
                : 'bg-[#eafaf0] text-[#15803d]'
            )}
          >
            {room.mode}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {partner.topics.map((item) => (
          <span
            key={item}
            className={cn(
              'rounded-full px-2 py-0.5 font-mono text-[10px]',
              topicMatches(item, topic) ? 'bg-[#111] text-white' : 'bg-zinc-100 text-zinc-600'
            )}
          >
            #{item}
          </span>
        ))}
      </div>

      {room.mode === 'Online' ? (
        <button
          type="button"
          onClick={() => onJoinDiscord(room.channel ?? 'General Study')}
          className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#5865F2] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Mic className="h-4 w-4" />
          Join voice
        </button>
      ) : null}
      <button
        type="button"
        onClick={onClose}
        className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-zinc-200 py-2.5 text-[12px] font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
      >
        Tutup
      </button>
    </ModalShell>
  );
}

function AiMatchCard({
  match,
  onDetail,
}: {
  match: RankedClass;
  onDetail: (cls: CommunityClass) => void;
}) {
  const cls = match.cls;
  const seatsLeft = Math.max(cls.seats - cls.participants.length, 0);
  return (
    <button
      type="button"
      onClick={() => onDetail(cls)}
      className="group flex w-full items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-3 py-3 text-left transition-all duration-200 hover:-translate-y-px hover:border-black/[0.14] hover:shadow-[0_10px_24px_rgba(0,0,0,0.06)]"
    >
      <Avatar name={cls.hostName} size={38} shape="circle" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[13px] font-semibold text-[#111]">{cls.topic}</p>
          <span className="shrink-0 rounded-full bg-[#f2f2f2] px-1.5 py-0.5 font-mono text-[9px] text-zinc-500">
            {cls.time}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[10px] text-zinc-500">
          {cls.hostName} ·{' '}
          {cls.mode === 'Online' ? (cls.channel ?? 'Online') : (cls.location ?? 'Offline')}
          {seatsLeft > 0 ? ` · ${seatsLeft} kursi` : ' · penuh'}
        </p>
        <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-zinc-500">
          <Sparkles className="h-3 w-3 shrink-0 text-[#111]" />
          {match.reason}
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#111] px-3 py-1.5 text-[10px] font-semibold text-white">
        Detail
        <ArrowRight className="h-3 w-3" />
      </span>
    </button>
  );
}

function PartnersView({
  query,
  onQueryChange,
  userName,
  classes,
  learningStyles,
  onJoinClass,
  onDeclineClass,
  onOpenClass,
  onDetail,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  userName: string;
  classes: CommunityClass[];
  learningStyles: StandaloneLearningStyle[];
  onJoinClass: (cls: CommunityClass) => void;
  onDeclineClass: (cls: CommunityClass) => void;
  onOpenClass: () => void;
  onDetail: (cls: CommunityClass) => void;
}) {
  const openClasses = useMemo(
    () => classes.filter((cls) => classJoinState(cls).open),
    [classes]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return openClasses;
    return openClasses.filter(
      (cls) =>
        cls.topic.toLowerCase().includes(q) ||
        (cls.location ?? '').toLowerCase().includes(q) ||
        (cls.channel ?? '').toLowerCase().includes(q) ||
        cls.hostName.toLowerCase().includes(q)
    );
  }, [query, openClasses]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommunityClass[]>();
    matches.forEach((cls) => {
      const key = cls.mode === 'Online' ? 'Online · Discord' : cls.location || 'Other';
      const list = map.get(key) ?? [];
      list.push(cls);
      map.set(key, list);
    });
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [matches]);

  const topics = useMemo(
    () => Array.from(new Set(openClasses.map((cls) => cls.topic))),
    [openClasses]
  );

  const aiMatches = useMemo(
    () => rankClasses(openClasses, query, learningStyles).slice(0, 3),
    [openClasses, query, learningStyles]
  );
  const recommendations = useMemo(
    () => recommendClasses(openClasses, learningStyles),
    [openClasses, learningStyles]
  );
  const reminder = useMemo(() => nextReminder(classes, userName), [classes, userName]);
  const topicGaps = useMemo(() => suggestTopics(openClasses), [openClasses]);

  return (
    <div className="mx-auto max-w-[1080px]">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">
          Match making
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Find study partners</h1>
        <p className="mt-1 text-sm text-zinc-500">Match with partners by topic and time.</p>
      </header>

      <div className="relative mt-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search classes by topic, host, or location"
          className="h-12 w-full rounded-2xl bg-white pl-11 pr-4 text-sm text-[#111] shadow-[0_2px_10px_rgba(0,0,0,0.03)] outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-[#111]/10"
        />
      </div>

      <div className="mt-3 overflow-hidden rounded-[20px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.05] bg-[linear-gradient(180deg,#ffffff_0%,#fafaf9_100%)] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111] text-white shadow-[0_6px_16px_rgba(0,0,0,0.18)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                AI matchmaking
              </p>
              <p className="text-[11px] text-zinc-400">Reminder & rekomendasi personal</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {learningStyles.length > 0
              ? `${learningStyles.length} preferensi aktif`
              : 'Gaya belajar belum diatur'}
          </span>
        </div>

        <div className="space-y-3 px-4 py-4">
          {reminder ? (
            <div className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-[#f7f7f5] px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                  Reminder
                </p>
                <p className="truncate text-[12px] font-semibold text-[#111]">{reminder.title}</p>
                <p className="truncate text-[10px] text-zinc-500">{reminder.detail}</p>
              </div>
            </div>
          ) : null}

          {query.trim() ? (
            aiMatches.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[11px] text-zinc-500">Paling cocok dengan pencarianmu:</p>
                {aiMatches.map((match) => (
                  <AiMatchCard key={match.cls.id} match={match} onDetail={onDetail} />
                ))}
              </div>
            ) : (
              <div>
                <p className="text-[11px] text-zinc-500">Belum ada yang pas. Coba topik ini:</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {topicGaps.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onQueryChange(topic)}
                      className="inline-flex items-center rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[10px] font-medium text-zinc-600 transition-colors hover:border-black/[0.16] hover:bg-[#f6f6f4]"
                    >
                      #{topic}
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] text-zinc-500">
                  {learningStyles.length > 0
                    ? 'Partner yang cocok dengan gaya belajarmu:'
                    : 'Atur gaya belajar di Settings agar saran makin pas:'}
                </p>
                {learningStyles.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {recommendations.map((match) => (
                      <AiMatchCard key={match.cls.id} match={match} onDetail={onDetail} />
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="border-t border-dashed border-black/[0.08] pt-3">
                <p className="text-[11px] text-zinc-500">
                  Topik yang belum ada kelasnya minggu ini:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {topicGaps.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onQueryChange(topic)}
                      className="inline-flex items-center rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[10px] font-medium text-zinc-600 transition-colors hover:border-black/[0.16] hover:bg-[#f6f6f4]"
                    >
                      #{topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onQueryChange('')}
          className={cn(
            'rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors',
            !query ? 'bg-[#111] text-white' : 'bg-white text-zinc-600 hover:bg-zinc-100'
          )}
        >
          All topics
        </button>
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => onQueryChange(topic)}
            className={cn(
              'rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors',
              query.toLowerCase() === topic.toLowerCase()
                ? 'bg-[#111] text-white'
                : 'bg-white text-zinc-600 hover:bg-zinc-100'
            )}
          >
            {topic}
          </button>
        ))}
      </div>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111]">Community classes</h2>
          </div>
          <button
            type="button"
            onClick={onOpenClass}
            className="inline-flex items-center gap-1 rounded-full bg-[#111] px-3.5 py-2 text-[11px] font-medium text-white transition-opacity hover:opacity-80"
          >
            <Plus className="h-3.5 w-3.5" />
            Buka kelas
          </button>
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-[22px] border border-dashed border-zinc-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#111]">
              {classes.length === 0
                ? 'No open classes yet'
                : openClasses.length === 0
                  ? 'No open classes right now'
                  : 'No classes match your search'}
            </p>
          </div>
        ) : (
          grouped.map(([location, list]) => (
            <section key={location} className="mt-6">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111]">
                {location.startsWith('Online') ? (
                  <Headphones className="h-4 w-4" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
                {location}
                <span className="text-[11px] font-normal text-zinc-400">
                  · {list.length} {list.length === 1 ? 'class' : 'classes'}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    userName={userName}
                    onJoin={onJoinClass}
                    onDetail={onDetail}
                    onDecline={onDeclineClass}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Courses                                   */
/* -------------------------------------------------------------------------- */

function CoursesView({
  classes,
  userName,
  onJoinDiscord,
  onDetail,
  onReview,
  onDeclineClass,
  onBrowseClasses,
}: {
  classes: CommunityClass[];
  userName: string;
  onJoinDiscord: (channel: string) => void;
  onDetail: (cls: CommunityClass) => void;
  onReview: (cls: CommunityClass) => void;
  onDeclineClass: (cls: CommunityClass) => void;
  onBrowseClasses: () => void;
}) {
  const mine = useMemo(
    () =>
      classes
        .filter((cls) => cls.participants.includes(userName))
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [classes, userName]
  );

  const upcoming = mine.filter((cls) => !classIsCompleted(cls));
  const completed = mine.filter((cls) => classIsCompleted(cls));

  const renderGrid = (list: CommunityClass[]) => (
    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((cls) => (
        <ClassCard
          key={cls.id}
          cls={cls}
          userName={userName}
          allowVoice
          onJoin={() => undefined}
          onJoinDiscord={onJoinDiscord}
          onDetail={onDetail}
          onReview={onReview}
          onDecline={onDeclineClass}
        />
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1080px]">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">
          My workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Courses</h1>
        <p className="mt-1 text-sm text-zinc-500">All your accepted classes in one place.</p>
      </header>

      {mine.length === 0 ? (
        <div className="mt-6 rounded-[22px] border border-dashed border-zinc-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#111]">No accepted classes yet</p>
          <button
            type="button"
            onClick={onBrowseClasses}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#111] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-80"
          >
            <Search className="h-3.5 w-3.5" />
            Find classes
          </button>
        </div>
      ) : (
        <>
          <section className="mt-8">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-[#111]">Upcoming</h2>
              </div>
              <span className="text-[11px] text-zinc-400">
                {upcoming.length} {upcoming.length === 1 ? 'class' : 'classes'}
              </span>
            </div>
            {upcoming.length === 0 ? (
              <div className="mt-3 rounded-[20px] border border-dashed border-zinc-200 bg-white p-6 text-center text-xs text-zinc-500">
                No upcoming classes.
              </div>
            ) : (
              renderGrid(upcoming)
            )}
          </section>

          <section className="mt-8">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-[#111]">Completed</h2>
              </div>
              <span className="text-[11px] text-zinc-400">
                {completed.length} {completed.length === 1 ? 'class' : 'classes'}
              </span>
            </div>
            {completed.length === 0 ? (
              <div className="mt-3 rounded-[20px] border border-dashed border-zinc-200 bg-white p-6 text-center text-xs text-zinc-500">
                No completed classes yet.
              </div>
            ) : (
              renderGrid(completed)
            )}
          </section>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Schedule                                  */
/* -------------------------------------------------------------------------- */

function formatSessionDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return {
    weekday: parsed.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    day: parsed.getDate(),
    month: parsed.toLocaleDateString('en-US', { month: 'short' }),
  };
}

function ScheduleView({
  sessions,
  onNewSession,
  onDelete,
  onJoinDiscord,
}: {
  sessions: StudySession[];
  onNewSession: () => void;
  onDelete: (id: string) => void;
  onJoinDiscord: (channel: string) => void;
}) {
  const sorted = useMemo(
    () =>
      [...sessions].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [sessions]
  );
  const online = sessions.filter((session) => session.mode === 'Online').length;
  const uniquePartners = new Set(sessions.map((session) => session.partnerId)).size;

  return (
    <div className="mx-auto max-w-[1080px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">Planner</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Study schedule</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Keep every session with your study partners in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewSession}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-80"
        >
          <CalendarPlus className="h-4 w-4" />
          New session
        </button>
      </header>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ['Upcoming sessions', String(sessions.length)],
          ['Study partners', String(uniquePartners)],
          ['Online sessions', String(online)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[20px] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
            <p className="text-2xl font-bold text-[#111]">{value}</p>
            <p className="mt-0.5 text-[11px] text-zinc-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {sorted.length === 0 ? (
          <div className="rounded-[22px] bg-white p-10 text-center shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
            <p className="text-sm font-semibold text-[#111]">No sessions yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Find a study partner and schedule your first session.
            </p>
          </div>
        ) : (
          sorted.map((session) => {
            const date = formatSessionDate(session.date);
            return (
              <div
                key={session.id}
                className="flex items-center gap-4 rounded-[20px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
              >
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#111] text-white">
                  <span className="text-[9px] tracking-wider text-white/60">{date.weekday}</span>
                  <span className="text-lg font-bold leading-none">{date.day}</span>
                  <span className="text-[9px] text-white/60">{date.month}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[#111]">
                    {session.topic}{' '}
                    <span className="font-normal text-zinc-400">with {session.partnerName}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {session.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {session.location}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider',
                        session.mode === 'Online'
                          ? 'bg-[#e8f4ff] text-[#2563eb]'
                          : 'bg-[#eafaf0] text-[#15803d]'
                      )}
                    >
                      {session.mode}
                    </span>
                  </div>
                </div>
                {session.mode === 'Online' ? (
                  <button
                    type="button"
                    onClick={() => onJoinDiscord(session.location)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#5865F2] px-3 py-1.5 text-[10px] font-semibold text-white transition-opacity hover:opacity-85"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    Join voice
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onDelete(session.id)}
                  aria-label="Delete session"
                  className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-[#111]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Messages                                  */
/* -------------------------------------------------------------------------- */

const MOCK_THREADS: Record<string, { from: 'me' | 'them'; text: string }[]> = {
  'maya-putri': [
    { from: 'them', text: 'Hai! Mau belajar Figma bareng minggu ini?' },
    { from: 'me', text: 'Boleh! Kamis malam gimana?' },
    { from: 'them', text: 'Oke, aku booking tempat di Kemang ya.' },
  ],
  'rizky-aditya': [
    { from: 'them', text: 'Foto analog terakhir kamu keren. Bisa sharing setting?' },
    { from: 'me', text: 'Siap, aku bawa catatan waktu meetup.' },
  ],
  'nadia-salsabila': [
    { from: 'them', text: 'Spanish session besok tetap jam 7?' },
    { from: 'me', text: 'Tetap. Sampai jumpa di Meet!' },
  ],
};

type MessageContact = {
  id: string;
  name: string;
  handle: string;
  location?: string;
  availability?: string;
};

function buildMessageContact(name: string): MessageContact {
  const partner = PARTNERS.find((item) => item.name === name);
  if (partner) {
    return {
      id: partner.id,
      name: partner.name,
      handle: partner.handle,
      location: partner.location,
      availability: partner.availability,
    };
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return { id: `contact-${slug || 'guest'}`, name, handle: `@${slug || 'guest'}` };
}

function MessagesView({
  user,
  classes,
}: {
  user: StandaloneSessionUser;
  classes: CommunityClass[];
}) {
  const contacts = useMemo(() => {
    const names = new Set<string>();
    classes.forEach((cls) => {
      if (!cls.participants.includes(user.name)) return;
      cls.participants.forEach((name) => {
        if (name !== user.name) names.add(name);
      });
    });
    return Array.from(names).map(buildMessageContact);
  }, [classes, user.name]);

  const [activeId, setActiveId] = useState(contacts[0]?.id ?? '');
  const [threads, setThreads] = useState(MOCK_THREADS);
  const [draft, setDraft] = useState('');
  const active = contacts.find((contact) => contact.id === activeId) ?? contacts[0];
  const messages = active ? threads[active.id] ?? [] : [];

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || !active) return;
    setThreads((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), { from: 'me', text: draft.trim() }],
    }));
    setDraft('');
  };

  if (!active) {
    return (
      <div className="mx-auto max-w-[1080px]">
        <header>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">Inbox</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Messages</h1>
          <p className="mt-1 text-sm text-zinc-500">Talk to your study partners before meeting up.</p>
        </header>

        <div className="mt-6 rounded-[22px] border border-dashed border-zinc-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#111]">No messages yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Accept a class first — chats with your classmates will show up here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1080px]">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">Inbox</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Messages</h1>
        <p className="mt-1 text-sm text-zinc-500">Talk to your study partners before meeting up.</p>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-2">
          {contacts.map((contact) => {
            const thread = threads[contact.id] ?? [];
            const last = thread[thread.length - 1];
            return (
              <button
                type="button"
                key={contact.id}
                onClick={() => setActiveId(contact.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-[18px] p-3 text-left transition-colors',
                  activeId === contact.id
                    ? 'bg-[#111] text-white'
                    : 'bg-white text-[#111] hover:bg-zinc-50'
                )}
              >
                <Avatar name={contact.name} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold">{contact.name}</p>
                  <p
                    className={cn(
                      'truncate text-[11px]',
                      activeId === contact.id ? 'text-white/60' : 'text-zinc-400'
                    )}
                  >
                    {last?.text ?? 'Say hello 👋'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex min-h-[420px] flex-col rounded-[22px] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3 border-b border-zinc-100 pb-3">
            <Avatar name={active.name} size={40} />
            <div>
              <p className="text-[13px] font-semibold text-[#111]">{active.name}</p>
              <p className="text-[10px] text-zinc-400">
                {active.location
                  ? `${active.location}${active.availability ? ` · ${active.availability}` : ''}`
                  : active.handle}
              </p>
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto py-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn('flex', message.from === 'me' ? 'justify-end' : 'justify-start')}
              >
                <span
                  className={cn(
                    'max-w-[75%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed',
                    message.from === 'me'
                      ? 'rounded-br-sm bg-[#111] text-white'
                      : 'rounded-bl-sm bg-[#f1f1f2] text-[#111]'
                  )}
                >
                  {message.text}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-zinc-100 pt-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={`Message ${active.name.split(' ')[0]}...`}
              className="h-10 flex-1 rounded-full bg-[#f4f4f5] px-4 text-[12px] outline-none placeholder:text-zinc-400"
            />
            <button
              type="submit"
              className="rounded-full bg-[#111] px-4 py-2 text-[11px] font-medium text-white"
            >
              Send
            </button>
          </form>
          <p className="mt-2 text-center text-[9px] text-zinc-300">Signed in as {user.name}</p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Settings                                  */
/* -------------------------------------------------------------------------- */

function SettingsView({
  user,
  onSave,
}: {
  user: StandaloneSessionUser;
  onSave: (user: StandaloneSessionUser) => void;
}) {
  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle);
  const [bio, setBio] = useState(user.bio);
  const [gender, setGender] = useState<StandaloneGender>(user.gender ?? 'male');
  const [learningStyles, setLearningStyles] = useState<StandaloneLearningStyle[]>(
    user.learningStyles ?? []
  );
  const [saved, setSaved] = useState(false);

  const toggleLearningStyle = (style: StandaloneLearningStyle) => {
    setLearningStyles((prev) =>
      prev.includes(style) ? prev.filter((item) => item !== style) : [...prev, style]
    );
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({
      ...user,
      gender,
      learningStyles,
      name: name.trim() || user.name,
      handle: handle.trim() || user.handle,
      bio: bio.trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-[720px]">
      <header>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">Account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111]">Settings</h1>
        <p className="mt-1 text-sm text-zinc-500">Update how study partners see you.</p>
      </header>

      <form
        onSubmit={submit}
        className="mt-6 space-y-4 rounded-[24px] bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center gap-4">
          <Avatar name={name} size={56} />
          <div>
            <p className="text-sm font-semibold text-[#111]">{name}</p>
            <p className="font-mono text-[11px] text-zinc-400">{handle}</p>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Display name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none focus:border-[#111]/40"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Username</span>
          <input
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 px-4 font-mono text-sm outline-none focus:border-[#111]/40"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Bio</span>
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={3}
            className="w-full resize-none rounded-xl border border-zinc-200 px-4 py-3 text-sm outline-none focus:border-[#111]/40"
          />
        </label>

        <div>
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Karakter avatar</span>
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200 p-2">
            <Avatar name={name} size={48} shape="circle" />
            <div className="grid flex-1 grid-cols-2 gap-2">
              {(
                [
                  { value: 'male', label: 'Cowok' },
                  { value: 'female', label: 'Cewek' },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setGender(option.value)}
                  className={cn(
                    'rounded-lg py-2 text-xs font-medium transition-colors',
                    gender === option.value
                      ? 'bg-[#111] text-white'
                      : 'text-zinc-500 hover:bg-zinc-100'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-[11px] text-zinc-400">
            Avatar tampil sama di profil, partner, dan anggota kelas.
          </p>
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
            Gaya belajar
          </span>
          <p className="mb-2 text-[11px] text-zinc-400">
            Dipakai AI untuk mencocokkan partner dan mengingatkan sesi.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {LEARNING_STYLE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => toggleLearningStyle(option.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors',
                  learningStyles.includes(option.id)
                    ? 'border-[#111] bg-[#111] text-white'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-full bg-[#111] px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-80"
          >
            Save changes
          </button>
          {saved ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          ) : null}
        </div>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Modals                                   */
/* -------------------------------------------------------------------------- */

function ModalShell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f4f4f5] text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-[#111]"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

function CoursePartnersModal({
  course,
  onClose,
  onSchedule,
  onBrowseAll,
}: {
  course: StudyCourse;
  onClose: () => void;
  onSchedule: (partner: StudyPartner, topic: string) => void;
  onBrowseAll: (topic: string) => void;
}) {
  const partners = PARTNERS.filter((partner) =>
    partner.topics.some((topic) => topicMatches(topic, course.topic))
  );
  const grouped = useMemo(() => {
    const map = new Map<string, StudyPartner[]>();
    partners.forEach((partner) => {
      const list = map.get(partner.location) ?? [];
      list.push(partner);
      map.set(partner.location, list);
    });
    return Array.from(map.entries());
  }, [partners]);

  return (
    <ModalShell onClose={onClose}>
      <div className="flex items-center gap-4 pr-10">
        <CourseIcon icon={course.icon} size={52} />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-[#111]">{course.title}</h2>
          <p className="text-[11px] text-zinc-400">
            by {course.author} · {course.duration} · ⭐ {course.rating.toFixed(1)}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-[#f6f6f6] px-4 py-3">
        <p className="text-[12px] text-zinc-600">
          <span className="font-semibold text-[#111]">{partners.length} study partners</span> share
          the topic “{course.topic}”. They appear automatically, grouped by location.
        </p>
      </div>

      <div className="mt-5 space-y-5">
        {grouped.map(([location, list]) => (
          <section key={location}>
            <div className="flex items-center gap-2 text-[12px] font-semibold text-[#111]">
              <MapPin className="h-3.5 w-3.5" />
              {location}
              <span className="text-[10px] font-normal text-zinc-400">· {list.length} people</span>
            </div>
            <div className="mt-2 space-y-2">
              {list.map((partner) => (
                <div
                  key={partner.id}
                  className="flex items-center gap-3 rounded-2xl border border-zinc-100 p-3"
                >
                  <Avatar name={partner.name} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-[#111]">{partner.name}</p>
                    <p className="truncate text-[10px] text-zinc-400">{partner.availability}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSchedule(partner, course.topic)}
                    className="shrink-0 rounded-full bg-[#111] px-3 py-1.5 text-[10px] font-medium text-white"
                  >
                    Schedule
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onBrowseAll(course.topic)}
        className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-[#111]"
      >
        Browse all partners for {course.topic}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </ModalShell>
  );
}

function ScheduleModal({
  target,
  onClose,
  onSave,
}: {
  target: { topic: string; partner?: StudyPartner };
  onClose: () => void;
  onSave: (session: StudySession) => void;
}) {
  const [partnerId, setPartnerId] = useState(target.partner?.id ?? PARTNERS[0].id);
  const [topic, setTopic] = useState(target.topic || PARTNERS[0].topics[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:00');
  const room = target.partner ? PARTNER_ROOM[target.partner.id] : undefined;
  const [mode, setMode] = useState<'Online' | 'Offline'>(room?.mode ?? 'Online');
  const [channel, setChannel] = useState(room?.channel ?? STANDALONE_DISCORD.channels[0]);
  const [location, setLocation] = useState(target.partner?.location ?? '');

  const selectedPartner = PARTNERS.find((partner) => partner.id === partnerId) ?? PARTNERS[0];
  const topicOptions = useMemo(
    () => Array.from(new Set([topic, ...COURSE_TOPICS, ...selectedPartner.topics])),
    [topic, selectedPartner]
  );

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({
      id: `session-${Date.now()}`,
      topic,
      partnerId: selectedPartner.id,
      partnerName: selectedPartner.name,
      date,
      time,
      mode,
      location: mode === 'Online' ? channel : location.trim() || selectedPartner.location,
    });
  };

  return (
    <ModalShell onClose={onClose}>
      <h2 className="text-lg font-bold text-[#111]">Schedule a study session</h2>
      <p className="mt-1 text-[12px] text-zinc-500">
        Lock a time with your study partner. It will appear in your schedule.
      </p>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Study partner</span>
            <select
              value={partnerId}
              onChange={(event) => {
                const id = event.target.value;
                setPartnerId(id);
                const nextPartner = PARTNERS.find((partner) => partner.id === id);
                const nextRoom = PARTNER_ROOM[id];
                setChannel(nextRoom?.channel ?? STANDALONE_DISCORD.channels[0]);
                if (nextPartner) setLocation(nextPartner.location);
              }}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
            >
              {PARTNERS.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name} · {partner.location}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Topic</span>
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
            >
              {topicOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Time</span>
            <input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Mode</span>
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value as 'Online' | 'Offline')}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
              {mode === 'Online' ? 'Discord channel' : 'Location'}
            </span>
            {mode === 'Online' ? (
              <select
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-[#111]/40"
              >
                {STANDALONE_DISCORD.channels.map((option) => (
                  <option key={option} value={option}>
                    #{option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-[#111]/40"
              />
            )}
          </label>
        </div>

        {mode === 'Online' ? (
          <p className="rounded-xl bg-[#f4f4f5] px-3 py-2 text-[10px] leading-snug text-zinc-500">
            Online sessions run in the official {STANDALONE_DISCORD.name} Discord. Join the
            channel from your schedule when it&apos;s time.
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111] px-5 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-80"
        >
          <CalendarPlus className="h-4 w-4" />
          Save session
        </button>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Shell                                    */
/* -------------------------------------------------------------------------- */

export function StudyDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<StandaloneSessionUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [view, setView] = useState<ViewId>('dashboard');
  const [partnerQuery, setPartnerQuery] = useState('');
  const [sessions, setSessions] = useState<StudySession[]>(INITIAL_SESSIONS);
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [classes, setClasses] = useState<CommunityClass[]>(INITIAL_CLASSES);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [classDetailTarget, setClassDetailTarget] = useState<CommunityClass | null>(null);
  const [reviewTarget, setReviewTarget] = useState<CommunityClass | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<StudyCourse | null>(null);
  const [scheduleTarget, setScheduleTarget] = useState<{ topic: string; partner?: StudyPartner } | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const session = getSessionUser();
    if (!session) {
      navigate('/login', { replace: true });
      return;
    }
    setUser(session);
    try {
      const raw = localStorage.getItem(SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudySession[];
        if (Array.isArray(parsed)) setSessions(parsed);
      }
      const rawAccepted = localStorage.getItem(ACCEPTED_KEY);
      if (rawAccepted) {
        const parsed = JSON.parse(rawAccepted) as string[];
        if (Array.isArray(parsed)) setAcceptedIds(parsed);
      }
      const rawClasses = localStorage.getItem(CLASSES_KEY);
      if (rawClasses) {
        const parsed = JSON.parse(rawClasses) as CommunityClass[];
        if (Array.isArray(parsed)) {
          const seedById = new Map(INITIAL_CLASSES.map((item) => [item.id, item] as const));
          const merged: CommunityClass[] = parsed.map((item) => {
            const seed = seedById.get(item.id);
            const weeklyMembers =
              item.weeklyMembers ?? seed?.weeklyMembers ?? item.participants;
            return {
              ...item,
              cycleStartedAt: item.cycleStartedAt ?? seed?.cycleStartedAt,
              weeklyMembers,
              participants: Array.from(new Set([...item.participants, ...weeklyMembers])),
            };
          });
          INITIAL_CLASSES.forEach((item) => {
            if (!merged.some((existing) => existing.id === item.id)) merged.push(item);
          });
          setClasses(merged);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setAuthChecked(true);
  }, [navigate]);

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const persistSessions = (next: StudySession[]) => {
    setSessions(next);
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const persistAccepted = (next: string[]) => {
    setAcceptedIds(next);
    try {
      localStorage.setItem(ACCEPTED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const persistClasses = (next: CommunityClass[]) => {
    setClasses(next);
    try {
      localStorage.setItem(CLASSES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const openDiscord = (channel: string) => {
    window.open(STANDALONE_DISCORD.inviteUrl, '_blank', 'noopener,noreferrer');
    if (channel) showToast(`Opening #${channel} on Discord`);
  };

  const handleAcceptPartner = (partner: StudyPartner) => {
    if (acceptedIds.includes(partner.id)) {
      persistAccepted(acceptedIds.filter((id) => id !== partner.id));
      showToast(`Left ${partner.name}'s session`);
      return;
    }
    persistAccepted([...acceptedIds, partner.id]);
    showToast(`Matched with ${partner.name}`);
  };

  const handleJoinClass = (cls: CommunityClass) => {
    if (!user) return;
    if (isWeeklyMember(cls, user.name)) return;
    const state = classJoinState(cls);
    if (!state.open) {
      showToast(`Enrollment closed — ${state.label.toLowerCase()}`);
      return;
    }
    const alreadyParticipant = cls.participants.includes(user.name);
    if (!alreadyParticipant && cls.participants.length >= cls.seats) {
      showToast('This class is full');
      return;
    }
    persistClasses(
      classes.map((item) =>
        item.id === cls.id
          ? {
              ...item,
              participants: alreadyParticipant
                ? item.participants
                : [...item.participants, user.name],
              weeklyMembers: [
                ...(item.weeklyMembers ?? item.participants).filter(
                  (name) => name !== user.name
                ),
                user.name,
              ],
            }
          : item
      )
    );
    showToast(`Joined ${cls.topic} class`);
  };

  const handleDeclineClass = (cls: CommunityClass) => {
    if (!user) return;
    persistClasses(
      classes.map((item) =>
        item.id === cls.id
          ? {
              ...item,
              participants: item.participants.filter((name) => name !== user.name),
              weeklyMembers: (item.weeklyMembers ?? item.participants).filter(
                (name) => name !== user.name
              ),
            }
          : item
      )
    );
    setClassDetailTarget(null);
    showToast('Batal ikut kelas');
  };

  const handleRestartClass = (cls: CommunityClass) => {
    const next = new Date(`${cls.date}T${cls.time || '00:00'}:00`);
    if (!Number.isNaN(next.getTime())) next.setDate(next.getDate() + 7);
    const nextDate = Number.isNaN(next.getTime()) ? cls.date : next.toISOString().slice(0, 10);
    persistClasses(
      classes.map((item) =>
        item.id === cls.id
          ? {
              ...item,
              date: nextDate,
              cycleStartedAt: new Date().toISOString(),
              participants: [item.hostName],
              weeklyMembers: [],
            }
          : item
      )
    );
    setClassDetailTarget(null);
    showToast('Minggu baru dibuka — accept untuk lanjut');
  };

  const handleCreateClass = (cls: CommunityClass) => {
    persistClasses([cls, ...classes]);
    setClassModalOpen(false);
    showToast('Class opened');
  };

  const handleSubmitReview = (cls: CommunityClass, rating: number, comment?: string) => {
    if (!user) return;
    persistClasses(
      classes.map((item) => {
        if (item.id !== cls.id) return item;
        const others = (item.reviews ?? []).filter((review) => review.userName !== user.name);
        return {
          ...item,
          reviews: [...others, { userName: user.name, rating, comment }],
        };
      })
    );
    setReviewTarget(null);
    showToast('Review terkirim');
  };

  const openPartners = (query: string) => {
    setPartnerQuery(query);
    setView('partners');
  };

  const handleSaveSession = (session: StudySession) => {
    persistSessions([session, ...sessions]);
    setScheduleTarget(null);
    setView('schedule');
    showToast(`Session with ${session.partnerName} scheduled`);
  };

  const handleDeleteSession = (id: string) => {
    persistSessions(sessions.filter((session) => session.id !== id));
    showToast('Session removed');
  };

  const handleSaveProfile = (next: StandaloneSessionUser) => {
    setUser(next);
    setSessionUser(next);
    showToast('Profile updated');
  };

  const handleLogout = () => {
    clearSessionUser();
    navigate('/');
  };

  const beginSchedule = (partner: StudyPartner, topic: string) => {
    setSelectedCourse(null);
    setScheduleTarget({ topic, partner });
  };

  if (!authChecked || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f5f5] text-zinc-400">
        <p className="font-mono text-[11px] uppercase tracking-widest">Loading workspace...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-font min-h-screen bg-[#f5f5f5] text-[#111]">
      <Sidebar
        activeView={view}
        hasUpcoming={sessions.length > 0}
        onSelect={setView}
        onLogout={handleLogout}
      />

      <main
        className={cn(
          'min-h-screen pb-8 pl-[104px] pr-4 pt-4 sm:pr-6 sm:pt-6',
          view === 'dashboard' && 'xl:h-[calc(100vh-24px)] xl:min-h-0 xl:pb-3 xl:pt-3'
        )}
      >
        <div className={cn('mx-auto max-w-[1440px]', view === 'dashboard' && 'xl:h-full')}>
          {view === 'dashboard' ? (
            <DashboardView
              user={user}
              classes={classes}
              onContinueClass={setClassDetailTarget}
              onSearchPartners={openPartners}
              onOpenClass={() => setClassModalOpen(true)}
              onBrowseClasses={() => setView('partners')}
            />
          ) : null}
          {view === 'courses' ? (
            <CoursesView
              classes={classes}
              userName={user.name}
              onJoinDiscord={openDiscord}
              onDetail={setClassDetailTarget}
              onReview={setReviewTarget}
              onDeclineClass={handleDeclineClass}
              onBrowseClasses={() => setView('partners')}
            />
          ) : null}
          {view === 'partners' ? (
            <PartnersView
              query={partnerQuery}
              onQueryChange={setPartnerQuery}
              userName={user.name}
              classes={classes}
              learningStyles={user.learningStyles ?? []}
              onJoinClass={handleJoinClass}
              onDeclineClass={handleDeclineClass}
              onOpenClass={() => setClassModalOpen(true)}
              onDetail={setClassDetailTarget}
            />
          ) : null}
          {view === 'schedule' ? (
            <ScheduleView
              sessions={sessions}
              onNewSession={() => setScheduleTarget({ topic: 'Spanish' })}
              onDelete={handleDeleteSession}
              onJoinDiscord={openDiscord}
            />
          ) : null}
          {view === 'messages' ? <MessagesView user={user} classes={classes} /> : null}
          {view === 'settings' ? <SettingsView user={user} onSave={handleSaveProfile} /> : null}
        </div>
      </main>

      {selectedCourse ? (
        <CoursePartnersModal
          course={selectedCourse}
          onClose={() => setSelectedCourse(null)}
          onSchedule={beginSchedule}
          onBrowseAll={(topic) => {
            setSelectedCourse(null);
            openPartners(topic);
          }}
        />
      ) : null}

      {scheduleTarget ? (
        <ScheduleModal
          target={scheduleTarget}
          onClose={() => setScheduleTarget(null)}
          onSave={handleSaveSession}
        />
      ) : null}

      {classModalOpen ? (
        <OpenClassModal
          user={user}
          classes={classes}
          onClose={() => setClassModalOpen(false)}
          onCreate={handleCreateClass}
        />
      ) : null}

      {classDetailTarget ? (
        <ClassDetailModal
          cls={classDetailTarget}
          userName={user.name}
          onClose={() => setClassDetailTarget(null)}
          onReview={(cls) => {
            setClassDetailTarget(null);
            setReviewTarget(cls);
          }}
          canRestart={
            classDetailTarget.hostHandle === user.handle &&
            (classWeekComplete(classDetailTarget) || classIsCompleted(classDetailTarget))
          }
          onRestart={handleRestartClass}
          isMember={isWeeklyMember(classDetailTarget, user.name)}
          onDecline={handleDeclineClass}
        />
      ) : null}

      {reviewTarget ? (
        <ReviewClassModal
          cls={reviewTarget}
          userName={user.name}
          onClose={() => setReviewTarget(null)}
          onSubmit={handleSubmitReview}
        />
      ) : null}

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-[#111] px-4 py-2.5 text-[11px] font-medium text-white shadow-xl">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
