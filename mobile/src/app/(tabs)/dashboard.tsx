import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ClassCard } from '@/components/class-card';
import { PageHeader, Screen } from '@/components/screen';
import { Avatar, Button, Card, Pill, ProgressBar, SectionHeading } from '@/components/ui';
import { COURSES, MONTHLY_HOURS, WEEKLY_HOURS, type WeeklyHour } from '@/data/study-seed';
import {
  classIsCompleted,
  isWeeklyMember,
  nextReminder,
  suggestDashboardAction,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function DashboardScreen() {
  const { user, classes } = useStore();
  const [metric, setMetric] = useState<'hours' | 'courses'>('hours');
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const firstName = user?.name.split(' ')[0] ?? 'there';

  const todayLabel = useMemo(
    () =>
      new Date()
        .toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
        .toUpperCase(),
    []
  );

  const agentAction = useMemo(
    () => (user ? suggestDashboardAction(classes, user.name) : null),
    [classes, user]
  );
  const agentClass = useMemo(
    () => (agentAction?.classId ? classes.find((cls) => cls.id === agentAction.classId) : undefined),
    [agentAction, classes]
  );

  const reminder = useMemo(
    () => (user ? nextReminder(classes, user.name) : null),
    [classes, user]
  );

  const joined = useMemo(
    () => (user ? classes.filter((cls) => isWeeklyMember(cls, user.name)) : []),
    [classes, user]
  );

  const continueClass = useMemo(
    () => joined.find((cls) => !classIsCompleted(cls)) ?? joined[0] ?? classes[0],
    [joined, classes]
  );

  const upcoming = useMemo(() => {
    return [...classes]
      .filter((cls) => !classIsCompleted(cls))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
      .slice(0, 3);
  }, [classes]);

  const reviewsGiven = useMemo(
    () =>
      user
        ? classes.reduce(
            (total, cls) =>
              total + (cls.reviews ?? []).filter((review) => review.userName === user.name).length,
            0
          )
        : 0,
    [classes, user]
  );

  const weeklyHours = WEEKLY_HOURS.reduce((sum, item) => sum + item.value, 0);
  const chart: WeeklyHour[] = period === 'weekly' ? WEEKLY_HOURS : MONTHLY_HOURS;

  const handleAgent = () => {
    if (!agentAction) return;
    if (agentAction.action === 'open-class') {
      router.push('/open-class');
      return;
    }
    if (agentAction.classId) {
      router.push({ pathname: '/class/[id]', params: { id: agentAction.classId } });
      return;
    }
    router.push('/(tabs)/partners');
  };

  if (!user) return null;

  return (
    <Screen>
      <PageHeader
        kicker={todayLabel}
        title={`Hello ${firstName}!`}
        subtitle="It's good to see you again."
        right={<Avatar name={user.name} size={46} />}
      />

      <View style={styles.statsRow}>
        <MiniStat icon="time-outline" label="Jam belajar" value={`${weeklyHours.toFixed(1)}h`} />
        <MiniStat icon="people-outline" label="Kelas diikuti" value={`${joined.length}`} />
        <MiniStat icon="star-outline" label="Review" value={`${reviewsGiven}`} />
      </View>

      {agentAction ? (
        <Pressable
          onPress={handleAgent}
          style={({ pressed }) => [styles.agentCard, pressed && { opacity: 0.92 }]}
        >
          <View style={styles.agentGlow} />
          <View style={styles.agentBadge}>
            <Ionicons name="sparkles" size={12} color="#fff" />
            <Text style={styles.agentBadgeText}>AI co-pilot</Text>
          </View>
          <Text style={styles.agentTitle}>{agentAction.title}</Text>
          <Text style={styles.agentDetail}>{agentAction.detail}</Text>
          <View style={styles.agentCta}>
            <Text style={styles.agentCtaText}>{agentAction.cta}</Text>
            <Ionicons name="arrow-forward" size={14} color="#fff" />
          </View>
        </Pressable>
      ) : null}

      {continueClass ? (
        <Card>
          <View style={styles.continueRow}>
            <View style={styles.continueGlyph}>
              <Ionicons name="play" size={20} color={colors.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>Continue learning</Text>
              <Text style={styles.continueTitle} numberOfLines={1}>
                {continueClass.topic}
              </Text>
              <Text style={styles.continueMeta} numberOfLines={1}>
                by {continueClass.hostName}
              </Text>
            </View>
            <Pill label={`${continueClass.participants.length}/${continueClass.seats}`} tone="neutral" />
          </View>
          <View style={{ marginTop: spacing.md, gap: 6 }}>
            <ProgressBar value={continueClass.participants.length / continueClass.seats} height={6} />
            <Text style={styles.continueMeta}>
              {continueClass.participants.length} dari {continueClass.seats} kursi terisi
            </Text>
          </View>
          <View style={{ marginTop: spacing.md }}>
            <Button
              label="Lanjut belajar"
              variant="dark"
              small
              icon="arrow-forward"
              onPress={() =>
                router.push({ pathname: '/class/[id]', params: { id: continueClass.id } })
              }
            />
          </View>
        </Card>
      ) : null}

      {reminder ? (
        <Card style={styles.reminder}>
          <View style={styles.reminderIcon}>
            <Ionicons name="notifications" size={18} color={colors.blue} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.reminderTitle}>{reminder.title}</Text>
            <Text style={styles.reminderDetail}>{reminder.detail}</Text>
          </View>
        </Card>
      ) : null}

      <View>
        <SectionHeading
          title="Kelas berikutnya"
          subtitle="Komunitas yang sedang aktif"
          right={
            <Pressable onPress={() => router.push('/(tabs)/partners')} hitSlop={8}>
              <Text style={styles.link}>Lihat semua</Text>
            </Pressable>
          }
        />
        <View style={{ gap: spacing.md }}>
          {upcoming.map((cls) => (
            <ClassCard
              key={cls.id}
              cls={cls}
              userName={user.name}
              onPress={() => router.push({ pathname: '/class/[id]', params: { id: cls.id } })}
            />
          ))}
        </View>
      </View>

      <Card>
        <View style={styles.statHeader}>
          <View style={styles.metricTabs}>
            <MetricTab
              label="Learning Hours"
              active={metric === 'hours'}
              onPress={() => setMetric('hours')}
            />
            <MetricTab
              label="My Courses"
              active={metric === 'courses'}
              onPress={() => setMetric('courses')}
            />
          </View>
          {metric === 'hours' ? (
            <View style={styles.periodTabs}>
              <PeriodTab
                label="Weekly"
                active={period === 'weekly'}
                onPress={() => setPeriod('weekly')}
              />
              <PeriodTab
                label="Monthly"
                active={period === 'monthly'}
                onPress={() => setPeriod('monthly')}
              />
            </View>
          ) : null}
        </View>

        {metric === 'hours' ? (
          <BarChart data={chart} />
        ) : (
          <View style={{ gap: spacing.md, marginTop: spacing.md }}>
            {COURSES.map((course) => (
              <View key={course.id} style={{ gap: 6 }}>
                <View style={styles.courseLabelRow}>
                  <Text style={styles.courseLabel} numberOfLines={1}>
                    {course.title}
                  </Text>
                  <Text style={styles.coursePct}>{course.progress ?? 0}%</Text>
                </View>
                <ProgressBar value={(course.progress ?? 0) / 100} height={6} />
              </View>
            ))}
          </View>
        )}
      </Card>

      <Pressable
        onPress={() => router.push('/open-class')}
        style={({ pressed }) => [styles.openClass, pressed && { opacity: 0.92 }]}
      >
        <View style={{ flex: 1 }}>
          <Pill label="Community" tone="dark" />
          <Text style={styles.openClassTitle}>Buka kelas baru</Text>
          <Text style={styles.openClassText}>
            Buat sesi belajar dan ajak partner bergabung.
          </Text>
        </View>
        <View style={styles.openClassIcon}>
          <Ionicons name="add" size={24} color={colors.ink} />
        </View>
      </Pressable>
    </Screen>
  );
}

function MiniStat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.miniStat}>
      <Ionicons name={icon} size={16} color={colors.muted} />
      <Text style={styles.miniStatValue}>{value}</Text>
      <Text style={styles.miniStatLabel}>{label}</Text>
    </View>
  );
}

function MetricTab({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.metricTab, active && styles.metricTabActive]}>
      <Text style={[styles.metricTabText, active && styles.metricTabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function PeriodTab({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.periodTab, active && styles.periodTabActive]}>
      <Text style={[styles.periodTabText, active && styles.periodTabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function BarChart({ data }: { data: WeeklyHour[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <View style={styles.chart}>
      {data.map((item) => (
        <View key={item.day} style={styles.chartCol}>
          <View style={styles.chartBarTrack}>
            <View
              style={[
                styles.chartBar,
                { height: Math.max(6, (item.value / max) * 84) },
                item.value === max && { backgroundColor: colors.ink },
              ]}
            />
          </View>
          <Text style={styles.chartDay}>{item.day.toUpperCase()}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  miniStat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 3,
    ...shadow.card,
  },
  miniStatValue: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  miniStatLabel: {
    fontSize: 10,
    color: colors.muted,
    textAlign: 'center',
  },
  agentCard: {
    backgroundColor: colors.dark,
    borderRadius: radius.lg,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: 4,
  },
  agentGlow: {
    position: 'absolute',
    right: -40,
    top: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(99,102,241,0.35)',
  },
  agentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  agentBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  agentTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  agentDetail: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    lineHeight: 18,
  },
  agentCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  agentCtaText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  continueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  continueGlyph: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.faint,
  },
  continueTitle: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  continueMeta: {
    fontSize: 11,
    color: colors.muted,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  reminderIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  reminderDetail: {
    marginTop: 2,
    fontSize: 12,
    color: colors.muted,
  },
  link: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.blue,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  metricTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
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
    fontWeight: '600',
    color: colors.faint,
  },
  metricTabTextActive: {
    color: colors.ink,
    fontWeight: '700',
  },
  periodTabs: {
    flexDirection: 'row',
    backgroundColor: colors.lineSoft,
    borderRadius: radius.pill,
    padding: 2,
  },
  periodTab: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  periodTabActive: {
    backgroundColor: colors.card,
    ...shadow.card,
  },
  periodTabText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.muted,
  },
  periodTabTextActive: {
    color: colors.ink,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  chartBarTrack: {
    height: 90,
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: 20,
    borderRadius: 7,
    backgroundColor: colors.line,
  },
  chartDay: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.faint,
  },
  courseLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseLabel: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  coursePct: {
    fontSize: 11,
    color: colors.faint,
  },
  openClass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  openClassTitle: {
    marginTop: spacing.sm,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  openClassText: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
  },
  openClassIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.lineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
