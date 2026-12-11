import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvatarStack } from '@/components/ui';
import type { CommunityClass } from '@/data/study-seed';
import {
  classHasStarted,
  classIsCompleted,
  classJoinState,
  classReviewStats,
  findUserReview,
  formatSessionDate,
  isWeeklyMember,
} from '@/lib/helpers';
import { colors, radius, shadow } from '@/lib/theme';

export function ClassCard({
  cls,
  userId,
  allowVoice = false,
  voiceBusy = null,
  onDetail,
  onJoin,
  onJoinDiscord,
  onReview,
  onDecline,
  onPress,
}: {
  cls: CommunityClass;
  userId: string;
  allowVoice?: boolean;
  voiceBusy?: string | null;
  onDetail?: (cls: CommunityClass) => void;
  onJoin?: (cls: CommunityClass) => void;
  onJoinDiscord?: (channel: string) => void;
  onReview?: (cls: CommunityClass) => void;
  onDecline?: (cls: CommunityClass) => void;
  onPress?: () => void;
}) {
  const date = formatSessionDate(cls.date);
  const joined = cls.participants.includes(userId);
  const weekMember = isWeeklyMember(cls, userId);
  const seatsLeft = Math.max(cls.seats - cls.participants.length, 0);
  const full = seatsLeft === 0;
  const state = classJoinState(cls);
  const completed = classIsCompleted(cls);
  const rating = classReviewStats(cls);
  const myReview = findUserReview(cls, userId);

  const openDetail = () => {
    if (onDetail) onDetail(cls);
    else if (onPress) onPress();
  };

  const declineButton = onDecline ? (
    <Pressable
      onPress={() => onDecline(cls)}
      style={({ pressed }) => [styles.declineBtn, pressed && { opacity: 0.75 }]}
    >
      <Text style={styles.declineText}>Decline</Text>
    </Pressable>
  ) : null;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.dateBox}>
          <Text style={styles.dateWeekday}>{date.weekday}</Text>
          <Text style={styles.dateDay}>{date.day}</Text>
          <Text style={styles.dateMonth}>{date.month}</Text>
        </View>
        <View style={styles.titleCol}>
          <Text style={styles.topic} numberOfLines={1}>
            {cls.topic}
          </Text>
          <Text style={styles.host} numberOfLines={1}>
            hosted by {cls.hostHandle}
          </Text>
        </View>
        <View
          style={[
            styles.modeBadge,
            { backgroundColor: cls.mode === 'Online' ? colors.blueSoft : colors.greenSoft },
          ]}
        >
          <Text
            style={[
              styles.modeText,
              { color: cls.mode === 'Online' ? colors.blue : colors.green },
            ]}
          >
            {cls.mode}
          </Text>
        </View>
      </View>

      {cls.note ? (
        <Text style={styles.note} numberOfLines={2}>
          {cls.note}
        </Text>
      ) : null}

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={15} color={colors.muted} />
          <Text style={styles.metaText}>{cls.time}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons
            name={cls.mode === 'Online' ? 'headset-outline' : 'location-outline'}
            size={15}
            color={colors.muted}
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {cls.mode === 'Online' ? `#${cls.channel}` : cls.location}
          </Text>
        </View>
        {rating.count > 0 ? (
          <View style={styles.metaItem}>
            <Ionicons name="star" size={15} color={colors.ink} />
            <Text style={styles.metaText}>
              {rating.avg.toFixed(1)}{' '}
              <Text style={{ color: colors.faint }}>({rating.count})</Text>
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.participantsRow}>
          <AvatarStack
            userIds={cls.participants}
            extra={Math.max(cls.participants.length - 4, 0)}
            size={28}
          />
          <Text style={styles.seatsText}>
            {cls.participants.length}/{cls.seats} joined
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={openDetail}
            style={({ pressed }) => [styles.detailBtn, pressed && { opacity: 0.75 }]}
          >
            <Ionicons name="calendar-outline" size={15} color={colors.ink} />
            <Text style={styles.detailText}>Detail</Text>
          </Pressable>

          <View style={{ flex: 1, minWidth: 0 }}>
            {joined && allowVoice ? (
              completed ? (
                myReview ? (
                  <Pressable
                    onPress={() => onReview?.(cls)}
                    style={({ pressed }) => [
                      styles.actionFull,
                      { backgroundColor: colors.amberSoft },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Ionicons name="star" size={15} color="#f59e0b" />
                    <Text style={[styles.actionText, { color: colors.amber }]}>
                      Your rating {myReview.rating.toFixed(1)}
                    </Text>
                  </Pressable>
                ) : onReview ? (
                  <Pressable
                    onPress={() => onReview(cls)}
                    style={({ pressed }) => [
                      styles.actionFull,
                      { backgroundColor: colors.ink },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Ionicons name="star-outline" size={15} color="#ffffff" />
                    <Text style={[styles.actionText, { color: '#ffffff' }]}>Review</Text>
                  </Pressable>
                ) : (
                  <View style={[styles.actionFull, { backgroundColor: '#f4f4f5' }]}>
                    <Ionicons name="checkmark" size={15} color={colors.muted} />
                    <Text style={[styles.actionText, { color: colors.muted, fontWeight: '500' }]}>
                      Completed
                    </Text>
                  </View>
                )
              ) : cls.mode === 'Online' ? (
                classHasStarted(cls) ? (
                  <View style={styles.splitRow}>
                    <Pressable
                      onPress={() => onJoinDiscord?.(cls.channel ?? 'General Study')}
                      style={({ pressed }) => [
                        styles.actionFlex,
                        { backgroundColor: colors.discord },
                        pressed && { opacity: 0.88 },
                      ]}
                    >
                      <Ionicons name="mic" size={15} color="#ffffff" />
                      <Text style={[styles.actionText, { color: '#ffffff' }]} numberOfLines={1}>
                        {voiceBusy === (cls.channel ?? 'General Study')
                          ? 'Menghubungkan…'
                          : 'Join voice'}
                      </Text>
                    </Pressable>
                    {declineButton}
                  </View>
                ) : (
                  <View style={styles.splitRow}>
                    <View
                      style={[
                        styles.actionFlex,
                        { backgroundColor: '#f4f4f5', paddingHorizontal: 10 },
                      ]}
                    >
                      <Ionicons name="time-outline" size={15} color={colors.muted} />
                      <Text
                        style={[styles.actionText, { color: colors.muted, fontWeight: '500' }]}
                        numberOfLines={1}
                      >
                        Starts {date.month} {date.day} · {cls.time}
                      </Text>
                    </View>
                    {declineButton}
                  </View>
                )
              ) : (
                <View style={styles.splitRow}>
                  <View style={[styles.actionFlex, { backgroundColor: colors.greenSoft }]}>
                    <Ionicons name="checkmark" size={15} color={colors.green} />
                    <Text style={[styles.actionText, { color: colors.green }]}>Joined</Text>
                  </View>
                  {declineButton}
                </View>
              )
            ) : weekMember ? (
              <View style={styles.splitRow}>
                <View style={[styles.actionFlex, { backgroundColor: colors.greenSoft }]}>
                  <Ionicons name="checkmark" size={15} color={colors.green} />
                  <Text style={[styles.actionText, { color: colors.green }]}>Accepted</Text>
                </View>
                {declineButton}
              </View>
            ) : completed ? (
              <View style={[styles.actionFull, { backgroundColor: '#f4f4f5' }]}>
                <Ionicons name="checkmark" size={15} color={colors.muted} />
                <Text style={[styles.actionText, { color: colors.muted, fontWeight: '500' }]}>
                  Completed
                </Text>
              </View>
            ) : !state.open ? (
              <View style={[styles.actionFull, { backgroundColor: '#f4f4f5' }]}>
                <Ionicons name="time-outline" size={15} color={colors.muted} />
                <Text style={[styles.actionText, { color: colors.muted, fontWeight: '500' }]}>
                  {state.label}
                </Text>
              </View>
            ) : full ? (
              <View style={[styles.actionFull, { backgroundColor: '#f4f4f5' }]}>
                <Text style={[styles.actionText, { color: colors.muted, fontWeight: '500' }]}>
                  Full
                </Text>
              </View>
            ) : (
              <Pressable
                onPress={() => onJoin?.(cls)}
                style={({ pressed }) => [
                  styles.actionFull,
                  { backgroundColor: colors.ink },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name="checkmark" size={15} color="#ffffff" />
                <Text style={[styles.actionText, { color: '#ffffff' }]}>Accept</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 20,
    ...shadow.subtle,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  dateBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dateWeekday: {
    fontSize: 8,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.55)',
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
    color: '#ffffff',
  },
  dateMonth: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.55)',
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
    paddingTop: 2,
  },
  topic: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.ink,
  },
  host: {
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: colors.faint,
  },
  modeBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  modeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  note: {
    marginTop: 14,
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
  },
  metaRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 16,
    rowGap: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: colors.muted,
  },
  footer: {
    marginTop: 16,
  },
  participantsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  seatsText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
  actionsRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.ink,
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionFull: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  actionFlex: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  declineBtn: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  declineText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
});
