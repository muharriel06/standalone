import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Pill } from '@/components/ui';
import { STANDALONE_DISCORD } from '@/data/study-seed';
import {
  discordChannelUrl,
  discordWebChannelUrl,
  fetchVoiceStatus,
  isVoiceApiConfigured,
  joinVoice,
  leaveVoice,
  type VoiceStatus,
} from '@/lib/services/voice-service';
import { useStore } from '@/lib/store';
import { colors, radius, spacing } from '@/lib/theme';

export function VoiceRoomCard({ channelLabel }: { channelLabel: string }) {
  const { user, showToast } = useStore();
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await fetchVoiceStatus();
      if (active) setStatus(result);
    })();
    return () => {
      active = false;
    };
  }, []);

  const openDiscord = useCallback(async () => {
    const guildId = status?.guildId;
    const channelId = status?.channelIds?.[channelLabel];
    if (guildId && channelId) {
      try {
        await Linking.openURL(discordChannelUrl(guildId, channelId));
        return;
      } catch {
        await Linking.openURL(discordWebChannelUrl(guildId, channelId)).catch(() => undefined);
        return;
      }
    }
    await Linking.openURL(STANDALONE_DISCORD.inviteUrl).catch(() => undefined);
  }, [channelLabel, status]);

  const handleJoin = async () => {
    setBusy(true);
    setNote(null);

    if (joined) {
      const result = await leaveVoice(channelLabel, user?.discordId ?? '');
      setBusy(false);
      setJoined(false);
      setNote(result.message ?? 'Akses voice dicabut.');
      showToast('Keluar dari voice');
      return;
    }

    const result = await joinVoice(channelLabel, user?.discordId ?? '');
    setBusy(false);
    setNote(result.message ?? null);

    if (result.ok) {
      setJoined(true);
      showToast(`Akses voice dibuka · #${result.channelLabel ?? channelLabel}`);
    } else {
      showToast(result.message ?? 'Gagal membuka akses voice');
    }

    if (result.ok || result.fallbackToDiscord) {
      await openDiscord();
    }
  };

  const ready = Boolean(status?.ok && status.ready);
  const label = !isVoiceApiConfigured()
    ? 'Backend voice belum dikonfigurasi'
    : status === null
      ? 'Memeriksa bot Discord…'
      : ready
        ? `Bot siap · #${channelLabel}`
        : `Bot belum aktif${status.reason ? ` · ${status.reason}` : ''}`;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <Ionicons name="logo-discord" size={18} color={colors.discord} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Discord voice</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {label}
          </Text>
        </View>
        <Pill
          label={joined ? 'Terhubung' : ready ? 'Siap' : 'Manual'}
          tone={joined ? 'green' : ready ? 'blue' : 'amber'}
        />
      </View>

      {!user?.discordId ? (
        <Text style={styles.hint}>
          Tautkan Discord User ID di Settings agar akses voice bisa dibuka otomatis. Tanpa
          tautan, tombol ini tetap membuka Discord.
        </Text>
      ) : null}

      {note ? <Text style={styles.note}>{note}</Text> : null}

      <View style={styles.actions}>
        <Button
          label={busy ? 'Memproses…' : joined ? 'Keluar voice' : 'Join voice'}
          icon={joined ? 'exit-outline' : 'headset-outline'}
          variant={joined ? 'light' : 'dark'}
          onPress={handleJoin}
          disabled={busy}
          small
        />
        <Button
          label="Buka Discord"
          icon="open-outline"
          variant="light"
          onPress={() => void openDiscord()}
          small
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#eef0ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.ink,
  },
  subtitle: {
    marginTop: 1,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  hint: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.faint,
  },
  note: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.sub,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
