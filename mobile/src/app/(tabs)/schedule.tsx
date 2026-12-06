import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PageHeader, Screen } from '@/components/screen';
import { Button, EmptyState, Pill } from '@/components/ui';
import { STANDALONE_DISCORD } from '@/data/study-seed';
import { formatSessionDate } from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function ScheduleScreen() {
  const { sessions, deleteSession } = useStore();

  const sorted = useMemo(
    () => [...sessions].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [sessions]
  );

  const online = sessions.filter((session) => session.mode === 'Online').length;
  const partners = new Set(sessions.map((session) => session.partnerId)).size;

  return (
    <Screen>
      <PageHeader
        kicker="Planner"
        title="Study schedule"
        subtitle="Semua sesi dengan study partner kamu dalam satu tempat."
        right={
          <Pressable
            onPress={() => router.push('/schedule-session')}
            style={styles.addButton}
            hitSlop={6}
          >
            <Ionicons name="add" size={18} color="#fff" />
          </Pressable>
        }
      />

      <View style={styles.stats}>
        <StatCard value={`${sessions.length}`} label="Sesi mendatang" />
        <StatCard value={`${partners}`} label="Study partner" />
        <StatCard value={`${online}`} label="Sesi online" />
      </View>

      {sorted.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Belum ada sesi"
          message="Cari study partner dan jadwalkan sesi pertamamu."
          action={
            <Button
              label="New session"
              icon="add"
              onPress={() => router.push('/schedule-session')}
            />
          }
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {sorted.map((session) => {
            const date = formatSessionDate(session.date);
            return (
              <View key={session.id} style={styles.session}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateWeekday}>{date.weekday}</Text>
                  <Text style={styles.dateDay}>{date.day}</Text>
                  <Text style={styles.dateMonth}>{date.month}</Text>
                </View>

                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.sessionTitle} numberOfLines={1}>
                    {session.topic}{' '}
                    <Text style={styles.sessionPartner}>with {session.partnerName}</Text>
                  </Text>
                  <View style={styles.sessionMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={13} color={colors.muted} />
                      <Text style={styles.metaText}>{session.time}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={13} color={colors.muted} />
                      <Text style={styles.metaText} numberOfLines={1}>
                        {session.location}
                      </Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 2 }}>
                    <Pill
                      label={session.mode}
                      tone={session.mode === 'Online' ? 'blue' : 'green'}
                      icon={session.mode === 'Online' ? 'videocam-outline' : 'people-outline'}
                    />
                  </View>
                </View>

                <View style={{ gap: spacing.sm, alignItems: 'flex-end' }}>
                  {session.mode === 'Online' ? (
                    <Pressable
                      onPress={() => Linking.openURL(STANDALONE_DISCORD.inviteUrl)}
                      style={styles.voiceButton}
                    >
                      <Ionicons name="mic" size={13} color="#fff" />
                      <Text style={styles.voiceText}>Join</Text>
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => deleteSession(session.id)} hitSlop={8} style={styles.trash}>
                    <Ionicons name="trash-outline" size={16} color={colors.faint} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <Pressable onPress={() => router.push('/(tabs)/partners')} style={styles.discover}>
        <Ionicons name="people-outline" size={18} color={colors.ink} />
        <View style={{ flex: 1 }}>
          <Text style={styles.discoverTitle}>Cari study partner baru</Text>
          <Text style={styles.discoverText}>8 partner siap belajar bareng.</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.faint} />
      </Pressable>
    </Screen>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    ...shadow.card,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.ink,
  },
  statLabel: {
    marginTop: 2,
    fontSize: 11,
    color: colors.muted,
  },
  session: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  dateBox: {
    width: 56,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateWeekday: {
    fontSize: 8,
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  dateDay: {
    fontSize: 19,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 21,
  },
  dateMonth: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  sessionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  sessionPartner: {
    fontWeight: '400',
    color: colors.faint,
  },
  sessionMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.sub,
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.discord,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  voiceText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  trash: {
    padding: 4,
  },
  discover: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  discoverTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  discoverText: {
    marginTop: 1,
    fontSize: 11,
    color: colors.muted,
  },
});
