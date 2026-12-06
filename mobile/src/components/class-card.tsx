import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CommunityClass } from '@/data/study-seed';
import {
  classIsCompleted,
  classJoinState,
  classReviewStats,
  classWeekProgress,
  formatSessionDate,
  isWeeklyMember,
} from '@/lib/helpers';
import { colors, radius, shadow, spacing } from '@/lib/theme';
import { Avatar, Pill, ProgressBar } from '@/components/ui';

export function ClassCard({
  cls,
  userName,
  onPress,
}: {
  cls: CommunityClass;
  userName: string;
  onPress: () => void;
}) {
  const joined = isWeeklyMember(cls, userName);
  const joinState = classJoinState(cls);
  const completed = classIsCompleted(cls);
  const seatsLeft = Math.max(0, cls.seats - cls.participants.length);
  const stats = classReviewStats(cls);
  const date = formatSessionDate(cls.date);
  const progress = cls.cycleStartedAt ? classWeekProgress(cls) : 0;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.top}>
        <Avatar name={cls.hostName} size={46} square />
        <View style={{ flex: 1 }}>
          <Text style={styles.topic} numberOfLines={1}>
            {cls.topic}
          </Text>
          <Text style={styles.host} numberOfLines={1}>
            {cls.hostName} · {cls.hostHandle}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color={colors.muted} />
            <Text style={styles.meta}>
              {date.weekday} {date.day} {date.month} · {cls.time}
            </Text>
          </View>
        </View>
        {joined ? <Pill label="Joined" tone="green" icon="checkmark" /> : null}
      </View>

      <View style={styles.pills}>
        <Pill
          label={cls.mode === 'Online' ? 'Online' : 'Offline'}
          tone={cls.mode === 'Online' ? 'blue' : 'neutral'}
          icon={cls.mode === 'Online' ? 'videocam-outline' : 'location-outline'}
        />
        <Pill label={`${seatsLeft} seats left`} tone={seatsLeft > 0 ? 'neutral' : 'red'} />
        {stats.count > 0 ? (
          <Pill label={`★ ${stats.avg.toFixed(1)}`} tone="amber" />
        ) : null}
        {!joinState.open && !completed ? (
          <Pill label={joinState.label} tone="amber" />
        ) : null}
        {completed ? <Pill label="Completed" tone="neutral" /> : null}
      </View>

      <View style={styles.locationRow}>
        <Ionicons
          name={cls.mode === 'Online' ? 'logo-discord' : 'navigate-outline'}
          size={14}
          color={colors.muted}
        />
        <Text style={styles.location} numberOfLines={1}>
          {cls.mode === 'Online' ? `#${cls.channel}` : cls.location}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.faint} />
      </View>

      {cls.cycleStartedAt ? (
        <View style={{ gap: 6 }}>
          <View style={styles.progressLabel}>
            <Text style={styles.progressText}>Weekly cycle</Text>
            <Text style={styles.progressText}>{Math.round(progress * 100)}%</Text>
          </View>
          <ProgressBar value={progress} height={5} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  topic: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
  },
  host: {
    marginTop: 1,
    fontSize: 12,
    color: colors.muted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.sub,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  location: {
    flex: 1,
    fontSize: 12,
    color: colors.sub,
  },
  progressLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.faint,
  },
});
