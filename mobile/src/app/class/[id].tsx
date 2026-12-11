import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { VoiceRoomCard } from '@/components/voice-room';
import {
  Avatar,
  Button,
  Card,
  ModalShell,
  Pill,
  ProgressBar,
  Stars,
} from '@/components/ui';
import {
  classHasStarted,
  classIsCompleted,
  classJoinState,
  classReviewStats,
  classWeekComplete,
  classWeekProgress,
  displayNameFor,
  findUserReview,
  formatLongDate,
  isWeeklyMember,
} from '@/lib/helpers';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

export default function ClassDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, classes, joinClass, declineClass, restartClass, submitReview } = useStore();

  const cls = classes.find((item) => item.id === id);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!user) return null;

  if (!cls) {
    return (
      <Screen>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Card>
          <Text style={styles.notFound}>Kelas tidak ditemukan.</Text>
        </Card>
      </Screen>
    );
  }

  const joined = isWeeklyMember(cls, user.userId);
  const joinState = classJoinState(cls);
  const started = classHasStarted(cls);
  const completed = classIsCompleted(cls);
  const seatsLeft = Math.max(0, cls.seats - cls.participants.length);
  const stats = classReviewStats(cls);
  const myReview = findUserReview(cls, user.userId);
  const progress = classWeekProgress(cls);
  const canJoin = !joined && joinState.open && seatsLeft > 0;
  const canReview = completed && cls.participants.includes(user.userId) && !myReview;
  const isHost =
    cls.hostId === user.userId ||
    cls.hostHandle === user.handle ||
    cls.hostHandle === `@${user.userId}`;
  const canRestart = isHost && (completed || classWeekComplete(cls));

  const handleJoin = () => {
    joinClass(cls);
  };

  const handleReviewSubmit = () => {
    submitReview(cls, rating, comment.trim() || undefined);
    setReviewOpen(false);
    setComment('');
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Class detail</Text>
        <View style={{ width: 38 }} />
      </View>

      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <Avatar name={cls.hostName} size={54} square />
          <View style={{ flex: 1 }}>
            <Text style={styles.topic}>{cls.topic}</Text>
            <Text style={styles.host}>
              {cls.hostName} · {cls.hostHandle}
            </Text>
            {stats.count > 0 ? (
              <View style={{ marginTop: 6 }}>
                <Stars value={stats.avg} showValue count={stats.count} />
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.pills}>
          <Pill
            label={cls.mode === 'Online' ? 'Online' : 'Offline'}
            tone={cls.mode === 'Online' ? 'blue' : 'green'}
            icon={cls.mode === 'Online' ? 'videocam-outline' : 'people-outline'}
          />
          <Pill label={`${seatsLeft} seats left`} tone={seatsLeft > 0 ? 'neutral' : 'red'} />
          {joined ? <Pill label="Kamu ikut" tone="green" icon="checkmark" /> : null}
          {completed ? <Pill label="Completed" tone="neutral" /> : null}
          {started && !completed ? <Pill label="Live" tone="amber" icon="radio" /> : null}
        </View>

        <View style={styles.infoRows}>
          <InfoRow
            icon="calendar-outline"
            label={formatLongDate(cls.date, cls.time)}
          />
          <InfoRow
            icon={cls.mode === 'Online' ? 'logo-discord' : 'location-outline'}
            label={cls.mode === 'Online' ? `#${cls.channel}` : cls.location ?? 'Offline'}
          />
          <InfoRow
            icon="people-outline"
            label={`${cls.participants.length} dari ${cls.seats} kursi terisi`}
          />
        </View>

        {cls.note ? <Text style={styles.note}>{cls.note}</Text> : null}

        <View style={styles.actions}>
          {canJoin ? (
            <Button label="Join class" icon="add-circle-outline" onPress={handleJoin} />
          ) : null}
          {joined && !completed ? (
            <Button
              label="Batal ikut"
              variant="light"
              icon="close-circle-outline"
              onPress={() => declineClass(cls)}
            />
          ) : null}
          {canReview ? (
            <Button
              label="Beri review"
              variant="light"
              icon="star-outline"
              onPress={() => setReviewOpen(true)}
            />
          ) : null}
        </View>

        {!canJoin && !joined ? (
          <Text style={styles.closedNote}>{seatsLeft === 0 ? 'Kelas sudah penuh.' : joinState.label} · enroll minimal 24 jam sebelum kelas.</Text>
        ) : null}
      </Card>

      {cls.mode === 'Online' && cls.channel ? (
        <VoiceRoomCard channelLabel={cls.channel} />
      ) : null}

      <Card>
        <View style={styles.progressHead}>
          <Text style={styles.sectionTitle}>Weekly cycle</Text>
          <Text style={styles.progressPct}>{Math.round(progress * 100)}%</Text>
        </View>
        <View style={{ marginTop: spacing.sm }}>
          <ProgressBar value={progress} height={7} />
        </View>
        <Text style={styles.progressHint}>
          {progress >= 1
            ? 'Minggu selesai — buka minggu baru untuk lanjut.'
            : 'Siklus kelas berjalan selama 7 hari.'}
        </Text>
        {canRestart ? (
          <View style={{ marginTop: spacing.md }}>
            <Button
              label="Buka minggu baru"
              variant="light"
              small
              icon="refresh"
              onPress={() => restartClass(cls)}
            />
          </View>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Participants</Text>
        <View style={styles.participants}>
          {cls.participants.map((userId) => (
            <View key={userId} style={styles.participant}>
              <Avatar name={displayNameFor(userId)} size={36} />
              <Text
                numberOfLines={1}
                style={[styles.participantName, userId === user.userId && styles.me]}
              >
                {displayNameFor(userId)}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {cls.reviews && cls.reviews.length > 0 ? (
        <Card>
          <Text style={styles.sectionTitle}>Reviews</Text>
          <View style={{ gap: spacing.md, marginTop: spacing.md }}>
            {cls.reviews.map((review, index) => (
              <View key={`${review.userId}-${index}`} style={styles.review}>
                <Avatar name={review.userName} size={32} />
                <View style={{ flex: 1 }}>
                  <View style={styles.reviewHead}>
                    <Text style={styles.reviewName}>{review.userName}</Text>
                    <Stars value={review.rating} size={12} />
                  </View>
                  {review.comment ? <Text style={styles.reviewText}>{review.comment}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <Button
        label="Jadwalkan sesi dengan host"
        variant="light"
        icon="calendar-outline"
        full
        onPress={() =>
          router.push({
            pathname: '/schedule-session',
            params: { partnerId: cls.hostId, partnerName: cls.hostName, topic: cls.topic },
          })
        }
      />

      <ModalShell visible={reviewOpen} onClose={() => setReviewOpen(false)} title="Beri review">
        <View style={{ gap: spacing.lg }}>
          <Text style={styles.reviewPrompt}>Bagaimana kelas {cls.topic}?</Text>
          <View style={styles.starPicker}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Pressable key={value} onPress={() => setRating(value)} hitSlop={6}>
                <Ionicons
                  name={value <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color="#f59e0b"
                />
              </Pressable>
            ))}
          </View>
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Tulis komentar (opsional)"
            placeholderTextColor={colors.faint}
            multiline
            style={styles.reviewInput}
          />
          <Button label="Kirim review" icon="send" onPress={handleReviewSubmit} full />
        </View>
      </ModalShell>
    </Screen>
  );
}

function InfoRow({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={15} color={colors.muted} />
      <Text style={styles.infoText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  topTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.sub,
  },
  hero: {
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  topic: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  host: {
    marginTop: 2,
    fontSize: 12,
    color: colors.muted,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  infoRows: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.sub,
  },
  note: {
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.sub,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  closedNote: {
    fontSize: 11,
    color: colors.amber,
  },
  progressHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  progressPct: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  progressHint: {
    marginTop: spacing.sm,
    fontSize: 11.5,
    color: colors.faint,
  },
  participants: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  participant: {
    alignItems: 'center',
    gap: 5,
    width: 62,
  },
  participantName: {
    fontSize: 10,
    color: colors.muted,
    textAlign: 'center',
  },
  me: {
    color: colors.ink,
    fontWeight: '700',
  },
  review: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  reviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  reviewText: {
    marginTop: 3,
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.muted,
  },
  reviewPrompt: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.sub,
  },
  starPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
  },
  reviewInput: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 14,
    color: colors.ink,
  },
  notFound: {
    textAlign: 'center',
    fontSize: 14,
    color: colors.muted,
    paddingVertical: spacing.xl,
  },
});
