import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PageHeader, Screen } from '@/components/screen';
import { Avatar } from '@/components/ui';
import {
  LEARNING_STYLE_OPTIONS,
  type StandaloneGender,
  type StandaloneLearningStyle,
} from '@/lib/models';
import { useStore } from '@/lib/store';
import { colors, radius, shadow } from '@/lib/theme';

export default function SettingsScreen() {
  const { user, configured, remote, saveProfile, linkDiscord, unlinkDiscord } = useStore();

  const [name, setName] = useState(user?.name ?? '');
  const [handle, setHandle] = useState(user?.handle ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [topicsText, setTopicsText] = useState((user?.topics ?? []).join(', '));
  const [location, setLocation] = useState(user?.location ?? '');
  const [availability, setAvailability] = useState(user?.availability ?? '');
  const [gender, setGender] = useState<StandaloneGender>(user?.gender ?? 'male');
  const [learningStyles, setLearningStyles] = useState<StandaloneLearningStyle[]>(
    user?.learningStyles ?? []
  );
  const [discordIdDraft, setDiscordIdDraft] = useState('');
  const [discordBusy, setDiscordBusy] = useState(false);
  const [discordMessage, setDiscordMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const toggleLearningStyle = (style: StandaloneLearningStyle) => {
    setLearningStyles((prev) =>
      prev.includes(style) ? prev.filter((item) => item !== style) : [...prev, style]
    );
  };

  const handleSave = async () => {
    const topics = Array.from(
      new Set(
        topicsText
          .split(',')
          .map((topic) => topic.trim())
          .filter(Boolean)
      )
    );
    const res = await saveProfile({
      ...user,
      gender,
      learningStyles,
      topics,
      location: location.trim(),
      availability: availability.trim(),
      name: name.trim() || user.name,
      handle: handle.trim() || user.handle,
      bio: bio.trim(),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleLinkDiscordOAuth = () => {
    if (!configured || !remote) {
      setDiscordMessage(
        configured
          ? 'Masuk dengan akun Supabase dulu untuk menautkan Discord, atau tempel Discord User ID.'
          : 'Supabase belum dikonfigurasi. Tempel Discord User ID atau jalankan dengan Supabase aktif.'
      );
      return;
    }
    setDiscordMessage(
      'Di mobile, salin Discord User ID (Discord → klik kanan namamu → Copy User ID) lalu tempel di kolom di bawah.'
    );
  };

  const handleLinkDiscordManual = async () => {
    setDiscordMessage(null);
    setDiscordBusy(true);
    const result = await linkDiscord(discordIdDraft);
    setDiscordBusy(false);
    if (!result.ok) {
      setDiscordMessage(result.message ?? 'Gagal menautkan Discord');
      return;
    }
    setDiscordIdDraft('');
  };

  const handleUnlinkDiscord = async () => {
    setDiscordMessage(null);
    setDiscordBusy(true);
    const result = await unlinkDiscord();
    setDiscordBusy(false);
    if (!result.ok) {
      setDiscordMessage(result.message ?? 'Gagal melepas Discord');
    }
  };

  return (
    <Screen topInset={false}>
      <PageHeader
        kicker="Account"
        title="Settings"
        subtitle="Update how study partners see you."
      />

      <View style={styles.formCard}>
        <View style={styles.profileRow}>
          <Avatar name={name || user.name} size={56} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.profileName} numberOfLines={1}>
              {name || user.name}
            </Text>
            <Text style={styles.profileHandle} numberOfLines={1}>
              {handle || user.handle}
            </Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Display name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nama kamu"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            value={handle}
            onChangeText={setHandle}
            placeholder="@username"
            placeholderTextColor={colors.faint}
            autoCapitalize="none"
            style={[styles.input, styles.mono]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Ceritakan cara belajarmu"
            placeholderTextColor={colors.faint}
            multiline
            style={[styles.input, styles.textarea]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Topik belajar</Text>
          <TextInput
            value={topicsText}
            onChangeText={setTopicsText}
            placeholder="Figma, UI Design, Spanish"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
          <Text style={styles.helper}>
            Pisahkan dengan koma. Kamu muncul di daftar study partner saat punya minimal satu topik.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Lokasi</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Kemang, Jakarta"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Waktu tersedia</Text>
          <TextInput
            value={availability}
            onChangeText={setAvailability}
            placeholder="Weekday evenings"
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Karakter avatar</Text>
          <View style={styles.avatarBox}>
            <Avatar name={name || user.name} size={48} shape="circle" />
            <View style={styles.genderGrid}>
              {(
                [
                  { value: 'male', label: 'Cowok' },
                  { value: 'female', label: 'Cewek' },
                ] as const
              ).map((option) => {
                const active = gender === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setGender(option.value)}
                    style={[styles.genderBtn, active && styles.genderBtnActive]}
                  >
                    <Text style={[styles.genderText, active && styles.genderTextActive]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Text style={styles.helper}>
            Avatar tampil sama di profil, partner, dan anggota kelas.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Gaya belajar</Text>
          <Text style={styles.helper}>
            Dipakai AI untuk mencocokkan partner dan mengingatkan sesi.
          </Text>
          <View style={styles.chips}>
            {LEARNING_STYLE_OPTIONS.map((option) => {
              const active = learningStyles.includes(option.id);
              return (
                <Pressable
                  key={option.id}
                  onPress={() => toggleLearningStyle(option.id)}
                  style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Akun Discord</Text>
          <Text style={styles.helper}>
            Dibutuhkan agar tombol Join voice bisa membuka akses ke channel Discord-mu.
          </Text>
          {user.discordId ? (
            <View style={styles.discordLinkedRow}>
              <View style={styles.discordLinkedPill}>
                <Ionicons name="checkmark" size={14} color="#047857" />
                <Text style={styles.discordLinkedText}>Terhubung · {user.discordId}</Text>
              </View>
              <Pressable
                onPress={handleUnlinkDiscord}
                disabled={discordBusy}
                style={styles.unlinkBtn}
              >
                <Text style={styles.unlinkBtnText}>Lepas</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Pressable
                onPress={handleLinkDiscordOAuth}
                style={({ pressed }) => [styles.oauthBtn, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.oauthBtnText}>Hubungkan lewat Discord</Text>
              </Pressable>
              <View style={styles.discordManualRow}>
                <TextInput
                  value={discordIdDraft}
                  onChangeText={setDiscordIdDraft}
                  placeholder="atau tempel Discord User ID"
                  placeholderTextColor={colors.faint}
                  keyboardType="number-pad"
                  style={styles.discordInput}
                />
                <Pressable
                  onPress={handleLinkDiscordManual}
                  disabled={discordBusy}
                  style={({ pressed }) => [styles.discordSaveBtn, pressed && { opacity: 0.82 }]}
                >
                  <Text style={styles.discordSaveText}>Simpan</Text>
                </Pressable>
              </View>
              {discordMessage ? <Text style={styles.discordMsg}>{discordMessage}</Text> : null}
            </View>
          )}
        </View>

        <View style={styles.saveRow}>
          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.82 }]}
          >
            <Text style={styles.saveBtnText}>Save changes</Text>
          </Pressable>
          {saved ? (
            <View style={styles.savedRow}>
              <Ionicons name="checkmark" size={14} color="#059669" />
              <Text style={styles.savedText}>Saved</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  formCard: {
    borderRadius: 24,
    backgroundColor: colors.card,
    padding: 24,
    gap: 16,
    ...shadow.card,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  profileName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  profileHandle: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: colors.faint,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.muted,
  },
  helper: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.faint,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    fontSize: 14,
    color: colors.ink,
  },
  mono: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  textarea: {
    height: undefined,
    minHeight: 84,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  avatarBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 8,
  },
  genderGrid: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  genderBtn: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 8,
    paddingVertical: 8,
  },
  genderBtnActive: {
    backgroundColor: colors.ink,
  },
  genderText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
  genderTextActive: {
    color: '#ffffff',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: {
    borderColor: colors.ink,
    backgroundColor: colors.ink,
  },
  chipIdle: {
    borderColor: colors.line,
    backgroundColor: '#ffffff',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.sub,
  },
  chipTextActive: {
    color: '#ffffff',
  },
  discordLinkedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  discordLinkedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  discordLinkedText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#047857',
  },
  unlinkBtn: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  unlinkBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.sub,
  },
  oauthBtn: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    backgroundColor: colors.discord,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  oauthBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },
  discordManualRow: {
    flexDirection: 'row',
    gap: 8,
  },
  discordInput: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: colors.ink,
  },
  discordSaveBtn: {
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discordSaveText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  discordMsg: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  saveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  saveBtn: {
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  savedText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#059669',
  },
});
