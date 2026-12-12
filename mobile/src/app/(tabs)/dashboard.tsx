import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Screen } from '@/components/screen';
import {
  Avatar,
  CourseIcon,
  LineChart,
  PremiumArt,
  ProgressBar,
} from '@/components/ui';
import type { CommunityClass, WeeklyHour } from '@/lib/types';
import {
  buildStudyHours,
  classWeekComplete,
  courseForTopic,
  isWeeklyMember,
  suggestDashboardAction,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow } from '@/lib/theme';

const LOGO_MARK = require('../../../assets/images/logo-mark.png');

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
      gradient: readonly [string, string, string];
    };

function ClockWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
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
    <LinearGradient
      colors={['#1c1c1e', '#2c2c2e', '#3a3a3c']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.widgetCard, styles.clockShadow]}
    >
      <View style={styles.clockDecor} />
      <View style={styles.widgetHeader}>
        <Text style={styles.widgetKicker}>CLOCK</Text>
        <Ionicons name="time-outline" size={14} color="rgba(255,255,255,0.55)" />
      </View>
      <View style={styles.clockRow}>
        <Text style={styles.clockMain}>
          {hours}:{minutes}
        </Text>
        <Text style={styles.clockSec}>:{seconds}</Text>
      </View>
      <Text style={styles.widgetSub} numberOfLines={1}>
        {dateLabel}
      </Text>
      <View style={styles.widgetLocRow}>
        <Ionicons name="location-outline" size={11} color="rgba(255,255,255,0.45)" />
        <Text style={styles.widgetLocText}>Jakarta, ID</Text>
      </View>
    </LinearGradient>
  );
}

function WeatherWidget() {
  return (
    <LinearGradient
      colors={['#4a90d9', '#63a8e8', '#8fcbf4']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.widgetCard, styles.weatherShadow]}
    >
      <View style={styles.weatherDecor} />
      <View style={styles.widgetHeader}>
        <Text style={[styles.widgetKicker, { color: 'rgba(255,255,255,0.7)' }]}>WEATHER</Text>
        <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.7)" />
      </View>
      <View style={styles.weatherBody}>
        <View style={{ flex: 1 }}>
          <Text style={styles.weatherTemp}>29°</Text>
          <Text style={styles.weatherDesc} numberOfLines={1}>
            Partly cloudy
          </Text>
        </View>
        <Ionicons name="partly-sunny" size={34} color="rgba(255,255,255,0.95)" />
      </View>
      <View style={styles.weatherStats}>
        <View style={styles.weatherStatItem}>
          <Ionicons name="water-outline" size={11} color="rgba(255,255,255,0.8)" />
          <Text style={styles.weatherStatText}>64%</Text>
        </View>
        <View style={styles.weatherStatItem}>
          <Ionicons name="speedometer-outline" size={11} color="rgba(255,255,255,0.8)" />
          <Text style={styles.weatherStatText}>12 km/h</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

export default function DashboardScreen() {
  const { user, classes, sessions, courses: courseCatalog, setPartnerQuery } = useStore();
  const [courseIndex, setCourseIndex] = useState(0);
  const [tab, setTab] = useState<'all' | 'newest' | 'top' | 'popular'>('all');
  const [metric, setMetric] = useState<'hours' | 'courses'>('hours');
  const [period, setPeriod] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [search, setSearch] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  const openPartners = useCallback(
    (query: string) => {
      setPartnerQuery(query);
      router.push('/(tabs)/partners');
    },
    [setPartnerQuery],
  );

  const weekItems = useMemo(() => {
    if (!user) return [];
    return classes
      .filter((cls) => isWeeklyMember(cls, user.userId) && !classWeekComplete(cls))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [classes, user]);

  const safeIndex = weekItems.length ? Math.min(courseIndex, weekItems.length - 1) : 0;
  const currentClass = weekItems[safeIndex];
  const currentMeta = currentClass ? courseForTopic(currentClass.topic, courseCatalog) : undefined;
  const firstName = user?.name.split(/\s+/)[0] || 'Kamu';

  const courses = useMemo(() => {
    const list = [...courseCatalog];
    if (tab === 'top') list.sort((a, b) => b.rating - a.rating);
    if (tab === 'popular') list.sort((a, b) => b.students - a.students);
    if (tab === 'newest') list.reverse();
    return list;
  }, [tab, courseCatalog]);

  const chartData: WeeklyHour[] = useMemo(
    () => buildStudyHours(sessions, period === 'Weekly' ? 'week' : 'month'),
    [sessions, period]
  );
  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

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
    () => (user ? suggestDashboardAction(classes, user.userId) : null),
    [classes, user]
  );
  const agentClass = agentAction?.classId
    ? classes.find((cls) => cls.id === agentAction.classId)
    : undefined;

  const heroSlides: HeroSlide[] = useMemo(() => {
    const slides: HeroSlide[] = [{ kind: 'greeting' }];
    if (agentAction) {
      slides.push({
        kind: 'ad',
        kicker: 'AI co-pilot',
        title: agentAction.title,
        subtitle: agentAction.detail,
        cta: agentAction.cta,
        onCta: () => {
          if (
            agentClass &&
            (agentAction.action === 'review' || agentAction.action === 'continue')
          ) {
            router.push({ pathname: '/class/[id]', params: { id: agentClass.id } });
            return;
          }
          if (agentAction.action === 'open-class') {
            router.push('/open-class');
            return;
          }
          router.push('/(tabs)/partners');
        },
        gradient: ['#111111', '#3f3f46', '#18181b'],
      });
    }
    slides.push({
      kind: 'ad',
      kicker: 'Community',
      title: 'Study together in the Discord hall',
      subtitle: 'Voice rooms every week.',
      cta: 'Find classes',
      onCta: () => router.push('/(tabs)/partners'),
      gradient: ['#6d28d9', '#4f46e5', '#2563eb'],
    });
    topRated.forEach((item) => {
      const monthLabel = new Date(`${item.cls.date}T00:00:00`).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      slides.push({
        kind: 'top',
        kicker: `Top rated · ${monthLabel}`,
        title: item.cls.topic,
        subtitle: `by ${item.cls.hostName}`,
        cta: 'Lihat kelas',
        onCta: () => openPartners(item.cls.topic),
        rating: Number(item.avg.toFixed(1)),
        gradient: ['#f59e0b', '#f97316', '#e11d48'],
      });
    });
    slides.push({
      kind: 'ad',
      kicker: 'Host a class',
      title: 'Open your own weekly class',
      subtitle: 'Lead a session and grow together.',
      cta: 'Buka kelas',
      onCta: () => router.push('/open-class'),
      gradient: ['#059669', '#0d9488', '#0891b2'],
    });
    return slides;
  }, [agentAction, agentClass, openPartners, topRated]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((index) => (index + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  if (!user) return null;

  const activeHero = heroSlides[heroIndex % heroSlides.length] ?? heroSlides[0];
  const onAccent = activeHero.kind !== 'greeting';

  return (
    <Screen topInset={false}>
      {/* Hero Carousel */}
      <View style={styles.heroCard}>
        {activeHero.kind === 'greeting' ? (
          <LinearGradient
            colors={['#ffffff', '#ededf0', '#d6d6db']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBg}
          >
            <View style={[styles.heroBlob, styles.heroBlobTop]} />
            <View style={[styles.heroBlob, styles.heroBlobBottom]} />
          </LinearGradient>
        ) : (
          <LinearGradient
            colors={activeHero.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBg}
          >
            <View style={[styles.heroBlob, styles.heroBlobAccentTop]} />
            <View style={[styles.heroBlob, styles.heroBlobAccentBottom]} />
          </LinearGradient>
        )}

        {activeHero.kind === 'greeting' ? (
          <>
            <View style={styles.greetingBody}>
              <View style={styles.datePill}>
                <Text style={styles.datePillText}>{todayLabel}</Text>
              </View>
              <Text style={styles.greetingTitle}>Hello {firstName}!</Text>
              <Text style={styles.greetingSubtitle}>It&apos;s good to see you again.</Text>
            </View>
            <View style={styles.greetingAvatarWrap} pointerEvents="none">
              <Avatar name={user.name} size={126} shape="circle" />
            </View>
          </>
        ) : (
          <>
            <Image source={LOGO_MARK} style={styles.heroMark} resizeMode="contain" />
            <View style={styles.accentBody}>
              <Text style={styles.accentKicker}>{activeHero.kicker}</Text>
              <Text style={styles.accentTitle} numberOfLines={1}>
                {activeHero.title}
              </Text>
              <Text style={styles.accentSubtitle} numberOfLines={1}>
                {activeHero.subtitle}
              </Text>
              {activeHero.kind === 'top' && activeHero.rating ? (
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={11} color="#ffffff" />
                  <Text style={styles.ratingBadgeText}>{activeHero.rating}</Text>
                </View>
              ) : null}
            </View>
            <Pressable
              onPress={activeHero.onCta}
              style={({ pressed }) => [styles.accentCta, pressed && { opacity: 0.82 }]}
            >
              <Text style={styles.accentCtaText}>{activeHero.cta}</Text>
              <Ionicons name="arrow-forward" size={13} color="#ffffff" />
            </Pressable>
          </>
        )}

        <View style={styles.dotsRow}>
          {heroSlides.map((_, index) => {
            const active = index === heroIndex % heroSlides.length;
            return (
              <Pressable
                key={index}
                onPress={() => setHeroIndex(index)}
                hitSlop={8}
                style={[
                  styles.dot,
                  {
                    width: active ? 20 : 6,
                    backgroundColor: active
                      ? onAccent
                        ? '#ffffff'
                        : colors.ink
                      : onAccent
                        ? 'rgba(255,255,255,0.4)'
                        : '#d4d4d8',
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Weekly continue */}
      <View style={styles.continueCard}>
        {currentClass ? (
          <>
            <View style={styles.continueTopRow}>
              <CourseIcon icon={currentMeta?.icon ?? 'pencil'} />
              <View style={styles.continueTextCol}>
                <Text style={styles.continueKicker}>CONTINUE LEARNING</Text>
                <Text style={styles.continueTitle} numberOfLines={1}>
                  {currentMeta?.title ?? currentClass.topic}
                </Text>
                <Text style={styles.continueSub} numberOfLines={1}>
                  by {currentClass.hostName}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/class/[id]', params: { id: currentClass.id } })
                }
                style={({ pressed }) => [styles.darkPillBtn, pressed && { opacity: 0.82 }]}
              >
                <Text style={styles.darkPillBtnText}>Continue</Text>
              </Pressable>
            </View>

            <View style={styles.continueFooter}>
              <View style={styles.continueDots}>
                {weekItems.map((item, index) => (
                  <Pressable
                    key={item.id}
                    onPress={() => setCourseIndex(index)}
                    hitSlop={6}
                    style={[
                      styles.dot,
                      {
                        width: index === safeIndex ? 20 : 6,
                        backgroundColor: index === safeIndex ? colors.ink : '#d4d4d8',
                      },
                    ]}
                  />
                ))}
                <Text style={styles.continueCount}>
                  {safeIndex + 1} of {weekItems.length}
                </Text>
              </View>
              <View style={styles.continueArrows}>
                <Pressable
                  onPress={() =>
                    setCourseIndex((index) => (index - 1 + weekItems.length) % weekItems.length)
                  }
                  style={styles.arrowCircle}
                  hitSlop={4}
                >
                  <Ionicons name="chevron-back" size={16} color={colors.muted} />
                </Pressable>
                <Pressable
                  onPress={() => setCourseIndex((index) => (index + 1) % weekItems.length)}
                  style={styles.arrowCircle}
                  hitSlop={4}
                >
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.continueTopRow}>
            <View style={styles.emptyContinueBox}>
              <Ionicons name="calendar-outline" size={20} color={colors.ink} />
            </View>
            <View style={styles.continueTextCol}>
              <Text style={styles.continueKicker}>CONTINUE LEARNING</Text>
              <Text style={styles.continueTitle}>Belum ada kelas minggu ini</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/partners')}
              style={({ pressed }) => [styles.darkPillBtn, pressed && { opacity: 0.82 }]}
            >
              <Text style={styles.darkPillBtnText}>Cari kelas</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Courses */}
      <View>
        <Text style={styles.coursesHeading}>Courses</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabs}
        >
          {(
            [
              ['all', 'All Courses'],
              ['newest', 'The Newest'],
              ['top', 'Top Rated'],
              ['popular', 'Most Popular'],
            ] as const
          ).map(([id, label]) => {
            const active = tab === id;
            return (
              <Pressable
                key={id}
                onPress={() => setTab(id)}
                style={[styles.filterTab, active && styles.filterTabActive]}
              >
                <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.coursesList}>
          {courses.map((course) => (
            <View key={course.id} style={styles.courseRow}>
              <CourseIcon icon={course.icon} />
              <View style={styles.courseInfo}>
                <Text style={styles.courseTitle} numberOfLines={1}>
                  {course.title}
                </Text>
                <Text style={styles.courseAuthor} numberOfLines={1}>
                  by {course.author}
                </Text>
              </View>
              <Pressable
                onPress={() => openPartners(course.topic)}
                style={({ pressed }) => [styles.viewCourseBtn, pressed && { opacity: 0.82 }]}
              >
                <Text style={styles.viewCourseText}>View course</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      {/* Top bar (Search + Bell + Avatar) */}
      <View style={styles.rightTopWrap}>
        <View style={styles.rightTopBar}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={16} color={colors.faint} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search"
              placeholderTextColor={colors.faint}
              returnKeyType="search"
              onSubmitEditing={() => {
                if (search.trim()) openPartners(search.trim());
              }}
              style={styles.searchInput}
            />
          </View>

          <Pressable
            onPress={() => setBellOpen((open) => !open)}
            style={styles.bellBtn}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={20} color={colors.sub} />
            <View style={styles.bellDot} />
          </Pressable>

          <Avatar name={user.name} size={44} />
        </View>

        {bellOpen ? (
          <View style={styles.notifCard}>
            <Text style={styles.notifHeader}>NOTIFICATIONS</Text>
            <View style={styles.notifItem}>
              <Text style={styles.notifTitle}>Maya wants to study Figma</Text>
              <Text style={styles.notifSub}>Jakarta Selatan · 2m ago</Text>
            </View>
            <View style={styles.notifItem}>
              <Text style={styles.notifTitle}>Session confirmed with Nadia</Text>
              <Text style={styles.notifSub}>Tomorrow · 19.00</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Clock & Weather Widgets */}
      <View style={styles.widgetsGrid}>
        <ClockWidget />
        <WeatherWidget />
      </View>

      {/* Statistics */}
      <View style={styles.statsCard}>
        <View style={styles.statHeader}>
          <View style={styles.metricTabs}>
            <Pressable
              onPress={() => setMetric('hours')}
              style={[styles.metricTab, metric === 'hours' && styles.metricTabActive]}
            >
              <Text style={[styles.metricTabText, metric === 'hours' && styles.metricTabTextActive]}>
                Learning Hours
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMetric('courses')}
              style={[styles.metricTab, metric === 'courses' && styles.metricTabActive]}
            >
              <Text
                style={[styles.metricTabText, metric === 'courses' && styles.metricTabTextActive]}
              >
                My Courses
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setPeriod((p) => (p === 'Weekly' ? 'Monthly' : 'Weekly'))}
            style={styles.periodPill}
          >
            <Text style={styles.periodPillText}>{period}</Text>
            <Ionicons name="chevron-down" size={13} color={colors.muted} />
          </Pressable>
        </View>

        {metric === 'hours' ? (
          <LineChart data={chartData} />
        ) : (
          <View style={{ gap: 12, marginTop: 16 }}>
            {courses.map((course) => {
              const progress = course.progress ?? 0;
              return (
                <View key={course.id}>
                  <View style={styles.courseLabelRow}>
                    <Text style={styles.courseLabel} numberOfLines={1}>
                      {course.title}
                    </Text>
                    <Text style={styles.coursePct}>{progress}%</Text>
                  </View>
                  <View style={{ marginTop: 6 }}>
                    <ProgressBar value={progress / 100} height={6} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* Open a new class */}
      <View style={styles.openClassCard}>
        <View style={{ flex: 1 }}>
          <View style={styles.communityBadge}>
            <Text style={styles.communityBadgeText}>COMMUNITY</Text>
          </View>
          <Text style={styles.openClassTitle}>Buka kelas baru</Text>
          <Text style={styles.openClassDesc}>
            Buat sesi belajar dan ajak partner bergabung lewat voice.
          </Text>
          <Pressable
            onPress={() => router.push('/open-class')}
            style={({ pressed }) => [styles.openClassBtn, pressed && { opacity: 0.82 }]}
          >
            <Ionicons name="add" size={14} color="#ffffff" />
            <Text style={styles.openClassBtnText}>Buka kelas</Text>
          </Pressable>
        </View>
        <PremiumArt />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 26,
    backgroundColor: '#f1f1f2',
    minHeight: 166,
    paddingHorizontal: 24,
    paddingVertical: 28,
    justifyContent: 'center',
  },
  heroBg: {
    ...StyleSheet.absoluteFill,
  },
  heroBlob: {
    position: 'absolute',
    borderRadius: 999,
  },
  heroBlobTop: {
    width: 160,
    height: 160,
    right: -40,
    top: -64,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  heroBlobBottom: {
    width: 192,
    height: 192,
    left: 24,
    bottom: -96,
    backgroundColor: 'rgba(161,161,170,0.25)',
  },
  heroBlobAccentTop: {
    width: 160,
    height: 160,
    right: -40,
    top: -64,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  heroBlobAccentBottom: {
    width: 176,
    height: 176,
    left: 32,
    bottom: -80,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  greetingBody: {
    paddingRight: 96,
    paddingBottom: 14,
    zIndex: 2,
  },
  datePill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  datePillText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2.2,
    color: colors.muted,
  },
  greetingTitle: {
    marginTop: 8,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 31,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  greetingSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.muted,
  },
  greetingAvatarWrap: {
    position: 'absolute',
    right: 16,
    bottom: -8,
    borderRadius: 68,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroMark: {
    position: 'absolute',
    right: 20,
    top: 16,
    width: 56,
    height: 56,
    opacity: 0.95,
  },
  accentBody: {
    paddingRight: 72,
    paddingBottom: 18,
    zIndex: 2,
  },
  accentKicker: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2.2,
    color: 'rgba(255,255,255,0.7)',
  },
  accentTitle: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 25,
    letterSpacing: -0.3,
    color: '#ffffff',
  },
  accentSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  ratingBadge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  ratingBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  accentCta: {
    position: 'absolute',
    bottom: 14,
    right: 18,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  accentCtaText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    left: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 3,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  continueCard: {
    borderRadius: 22,
    backgroundColor: colors.card,
    padding: 16,
    ...shadow.card,
  },
  continueTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptyContinueBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueTextCol: {
    flex: 1,
    minWidth: 0,
  },
  continueKicker: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    color: colors.faint,
  },
  continueTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  continueSub: {
    fontSize: 11,
    color: colors.faint,
  },
  darkPillBtn: {
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  darkPillBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  continueFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  continueCount: {
    marginLeft: 6,
    fontSize: 10,
    color: colors.faint,
  },
  continueArrows: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coursesHeading: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.ink,
  },
  filterTabs: {
    marginTop: 12,
    gap: 16,
    paddingBottom: 4,
  },
  filterTab: {
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  filterTabActive: {
    borderBottomColor: colors.ink,
  },
  filterTabText: {
    fontSize: 12,
    color: colors.faint,
  },
  filterTabTextActive: {
    fontWeight: '600',
    color: colors.ink,
  },
  coursesList: {
    marginTop: 14,
    gap: 10,
  },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...shadow.card,
  },
  courseInfo: {
    flex: 1,
    minWidth: 0,
  },
  courseTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  courseAuthor: {
    fontSize: 11,
    color: colors.faint,
  },
  viewCourseBtn: {
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  viewCourseText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  rightTopWrap: {
    position: 'relative',
    zIndex: 20,
  },
  rightTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchWrap: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    ...shadow.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  bellDot: {
    position: 'absolute',
    right: 12,
    top: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.red,
  },
  notifCard: {
    marginTop: 10,
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadow.floating,
  },
  notifHeader: {
    paddingHorizontal: 4,
    paddingBottom: 4,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: colors.faint,
  },
  notifItem: {
    borderRadius: 12,
    backgroundColor: '#f6f6f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  notifTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.ink,
  },
  notifSub: {
    fontSize: 10,
    color: colors.faint,
  },
  widgetsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  widgetCard: {
    flex: 1,
    borderRadius: 22,
    padding: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  clockShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  weatherShadow: {
    shadowColor: '#3b82c4',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  clockDecor: {
    position: 'absolute',
    right: -24,
    top: -32,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  weatherDecor: {
    position: 'absolute',
    right: -20,
    top: -24,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  widgetKicker: {
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 1.6,
    color: 'rgba(255,255,255,0.55)',
  },
  clockRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  clockMain: {
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 30,
    letterSpacing: -0.6,
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
  },
  clockSec: {
    marginLeft: 2,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.45)',
    fontVariant: ['tabular-nums'],
  },
  widgetSub: {
    marginTop: 8,
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
  },
  widgetLocRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  widgetLocText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.45)',
  },
  weatherBody: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  weatherTemp: {
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 30,
    letterSpacing: -0.6,
    color: '#ffffff',
  },
  weatherDesc: {
    marginTop: 4,
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
  },
  weatherStats: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  weatherStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  weatherStatText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
  },
  statsCard: {
    borderRadius: 22,
    backgroundColor: colors.card,
    padding: 16,
    ...shadow.card,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  metricTab: {
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  metricTabActive: {
    borderBottomColor: colors.ink,
  },
  metricTabText: {
    fontSize: 12,
    color: colors.faint,
  },
  metricTabTextActive: {
    fontWeight: '600',
    color: colors.ink,
  },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 8,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  periodPillText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink,
  },
  courseLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  courseLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '500',
    color: colors.ink,
  },
  coursePct: {
    fontSize: 11,
    color: colors.faint,
  },
  openClassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 24,
    backgroundColor: colors.card,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  communityBadge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  communityBadgeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    color: '#ffffff',
  },
  openClassTitle: {
    marginTop: 8,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  openClassDesc: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: colors.muted,
    maxWidth: 210,
  },
  openClassBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  openClassBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
});
