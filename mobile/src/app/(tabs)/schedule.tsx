import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { PageHeader, Screen } from '@/components/screen';
import { formatSessionDate } from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow } from '@/lib/theme';

export default function ScheduleScreen() {
  const { sessions, deleteSession, openDiscord } = useStore();

  const sorted = useMemo(
    () => [...sessions].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [sessions]
  );

  const online = sessions.filter((session) => session.mode === 'Online').length;
  const uniquePartners = new Set(sessions.map((session) => session.partnerId)).size;

  return (
    <Screen topInset={false}>
      <PageHeader
        kicker="Planner"
        title="Study schedule"
        subtitle="Keep every session with your study partners in one place."
        right={
          <Pressable
            onPress={() => router.push('/schedule-session')}
            style={({ pressed }) => [styles.newBtn, pressed && { opacity: 0.82 }]}
          >
            <Ionicons name="calendar-outline" size={15} color="#ffffff" />
            <Text style={styles.newBtnText}>New session</Text>
          </Pressable>
        }
      />

      <View style={styles.statsStack}>
        {[
          ['Upcoming sessions', String(sessions.length)],
          ['Study partners', String(uniquePartners)],
          ['Online sessions', String(online)],
        ].map(([label, value]) => (
          <View key={label} style={styles.statCard}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.list}>
        {sorted.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptySub}>
              Find a study partner and schedule your first session.
            </Text>
          </View>
        ) : (
          sorted.map((session) => {
            const date = formatSessionDate(session.date);
            return (
              <View key={session.id} style={styles.sessionCard}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateWeekday}>{date.weekday}</Text>
                  <Text style={styles.dateDay}>{date.day}</Text>
                  <Text style={styles.dateMonth}>{date.month}</Text>
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.sessionTitle} numberOfLines={1}>
                    {session.topic}{' '}
                    <Text style={styles.sessionPartner}>with {session.partnerName}</Text>
                  </Text>
                  <View style={styles.metaRow}>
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
                    <View
                      style={[
                        styles.modeBadge,
                        {
                          backgroundColor:
                            session.mode === 'Online' ? colors.blueSoft : colors.greenSoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeText,
                          { color: session.mode === 'Online' ? colors.blue : colors.green },
                        ]}
                      >
                        {session.mode}
                      </Text>
                    </View>
                  </View>
                </View>

                {session.mode === 'Online' ? (
                  <Pressable
                    onPress={() => void openDiscord(session.location)}
                    style={({ pressed }) => [styles.voiceButton, pressed && { opacity: 0.85 }]}
                  >
                    <Ionicons name="mic" size={13} color="#ffffff" />
                    <Text style={styles.voiceText}>Join voice</Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => void deleteSession(session.id)}
                  hitSlop={8}
                  style={styles.trashBtn}
                  accessibilityLabel="Delete session"
                >
                  <Ionicons name="trash-outline" size={16} color={colors.faint} />
                </Pressable>
              </View>
            );
          })
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  newBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  statsStack: {
    gap: 12,
  },
  statCard: {
    borderRadius: 20,
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 16,
    ...shadow.card,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.ink,
  },
  statLabel: {
    marginTop: 2,
    fontSize: 11,
    color: colors.muted,
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 22,
    backgroundColor: colors.card,
    padding: 40,
    alignItems: 'center',
    ...shadow.card,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    padding: 16,
    ...shadow.card,
  },
  dateBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateWeekday: {
    fontSize: 9,
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.6)',
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 20,
  },
  dateMonth: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.6)',
  },
  sessionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  sessionPartner: {
    fontWeight: '400',
    color: colors.faint,
  },
  metaRow: {
    marginTop: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 12,
    rowGap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: colors.muted,
  },
  modeBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  modeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.discord,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  voiceText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  trashBtn: {
    padding: 6,
  },
});
