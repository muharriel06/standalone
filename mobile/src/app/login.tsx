import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui';
import { DEFAULT_USER } from '@/lib/models';
import { useStore } from '@/lib/store';
import { radius, spacing } from '@/lib/theme';

type Mode = 'login' | 'register';
type IconName = ComponentProps<typeof Ionicons>['name'];

const LOGO = require('../../assets/images/logo-full.png');

export default function LoginScreen() {
  const { user, configured, signInWithPassword, signUpWithPassword, signInDemo } = useStore();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState(DEFAULT_USER.name);
  const [handle, setHandle] = useState(DEFAULT_USER.handle);
  const [email, setEmail] = useState(DEFAULT_USER.email);
  const [password, setPassword] = useState('standalone123');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (user) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  const clearError = () => {
    if (error) setError(null);
    if (notice) setNotice(null);
  };

  const submit = async () => {
    setError(null);
    setNotice(null);

    if (!configured) {
      if (name.trim().length < 2) {
        setError('Nama minimal 2 karakter.');
        return;
      }
      setBusy(true);
      await signInDemo({ name: name.trim(), email: email.trim() || DEFAULT_USER.email });
      setBusy(false);
      router.replace('/(tabs)/dashboard');
      return;
    }

    if (!email.trim()) {
      setError('Email wajib diisi.');
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Password wajib diisi.');
        return;
      }
      setBusy(true);
      const result = await signInWithPassword(email, password);
      setBusy(false);
      if (!result.ok) {
        setError(result.message ?? 'Gagal masuk.');
        return;
      }
      router.replace('/(tabs)/dashboard');
      return;
    }

    if (name.trim().length < 2 || handle.trim().length < 2) {
      setError('Nama dan username wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setBusy(true);
    const result = await signUpWithPassword({
      email,
      password,
      displayName: name,
      handle,
      gender,
    });
    setBusy(false);
    if (!result.ok) {
      if (result.message?.includes('Cek email')) {
        setNotice(result.message);
        return;
      }
      setError(result.message ?? 'Gagal mendaftar.');
      return;
    }
    router.replace('/(tabs)/dashboard');
  };

  const useDemo = async () => {
    setError(null);
    setBusy(true);
    await signInDemo({
      name: name.trim() || DEFAULT_USER.name,
      email: email.trim() || DEFAULT_USER.email,
    });
    setBusy(false);
    router.replace('/(tabs)/dashboard');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <Image source={LOGO} style={styles.brand} resizeMode="contain" />
            <Pressable
              onPress={() => router.replace('/')}
              style={styles.backPill}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke halaman utama"
            >
              <Ionicons name="arrow-back" size={13} color="#d4d4d8" />
              <Text style={styles.backText}>Kembali</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                {mode === 'login' ? 'Masuk ke Standalone' : 'Buat Akun Standalone'}
              </Text>
              <Text style={styles.cardSubtitle}>
                {mode === 'login'
                  ? 'Lanjutkan belajar bersama study partner-mu.'
                  : 'Daftar untuk mulai menemukan study partner dan sesi belajar.'}
              </Text>
            </View>

            <View style={styles.modeTabs}>
              {(
                [
                  { id: 'login', label: 'Login' },
                  { id: 'register', label: 'Daftar' },
                ] as const
              ).map((item) => {
                const active = mode === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setMode(item.id);
                      setError(null);
                    }}
                    style={[styles.modeTab, active && styles.modeTabActive]}
                  >
                    <Text style={[styles.modeText, active && styles.modeTextActive]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.form}>
              {mode === 'register' ? (
                <>
                  <Field label="Nama Tampilan" icon="person-outline">
                    <TextInput
                      value={name}
                      onChangeText={(value) => {
                        setName(value);
                        clearError();
                      }}
                      placeholder="Nama kamu"
                      placeholderTextColor="#52525b"
                      autoCapitalize="words"
                      style={styles.input}
                      returnKeyType="next"
                    />
                  </Field>

                  <Field label="Username Unik" icon="at-outline">
                    <TextInput
                      value={handle}
                      onChangeText={(value) => {
                        setHandle(value);
                        clearError();
                      }}
                      placeholder="@username"
                      placeholderTextColor="#52525b"
                      autoCapitalize="none"
                      style={styles.input}
                      returnKeyType="next"
                    />
                  </Field>

                  <Field label="Karakter Avatar">
                    <View style={styles.avatarRow}>
                      <Avatar
                        name={name.trim() || handle.trim() || 'standalone'}
                        size={48}
                        shape="circle"
                      />
                      <View style={styles.genderRow}>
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
                              style={[styles.gender, active && styles.genderActive]}
                            >
                              <Text
                                style={[
                                  styles.genderText,
                                  active && styles.genderTextActive,
                                ]}
                              >
                                {option.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  </Field>
                </>
              ) : null}

              <Field label="Email" icon="mail-outline">
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError();
                  }}
                  placeholder="kamu@email.com"
                  placeholderTextColor="#52525b"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  returnKeyType="next"
                />
              </Field>

              <Field label="Password" icon="lock-closed-outline">
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError();
                  }}
                  placeholder="Password"
                  placeholderTextColor="#52525b"
                  autoCapitalize="none"
                  secureTextEntry
                  style={styles.input}
                  returnKeyType="done"
                  onSubmitEditing={submit}
                />
              </Field>

              {notice ? <Text style={styles.notice}>{notice}</Text> : null}
              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                onPress={submit}
                disabled={busy}
                style={({ pressed }) => [
                  styles.submit,
                  (busy || pressed) && { opacity: busy ? 0.55 : 0.9 },
                ]}
              >
                <Text style={styles.submitText}>
                  {busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Daftar & Lanjut'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#000" />
              </Pressable>
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau</Text>
              <View style={styles.dividerLine} />
            </View>

            <Pressable
              onPress={useDemo}
              disabled={busy}
              style={({ pressed }) => [styles.demoButton, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.demoButtonText}>
                {configured ? 'Masuk cepat tanpa akun (mode demo)' : 'Masuk cepat sebagai @muhe'}
              </Text>
            </Pressable>

            <Text style={styles.note}>
              {configured
                ? 'Mode demo tidak menyimpan data ke server — hanya di perangkat ini.'
                : 'Supabase belum dikonfigurasi. Login masih lokal (tanpa verifikasi password).'}
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              © {new Date().getFullYear()} Standalone · Crafted{' '}
              <Text style={styles.footerStrong}>by muhe</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: IconName;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        {icon ? <Ionicons name={icon} size={16} color="#71717a" /> : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000000',
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.xxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    width: 96,
    height: 48,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  backText: {
    color: '#d4d4d8',
    fontSize: 11,
    fontWeight: '600',
  },
  card: {
    width: '100%',
    backgroundColor: '#09090b',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 28,
    padding: spacing.xl,
  },
  cardHeader: {
    alignItems: 'center',
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  cardSubtitle: {
    marginTop: 8,
    color: '#a1a1aa',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  modeTabs: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#000000',
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  modeTabActive: {
    backgroundColor: '#ffffff',
  },
  modeText: {
    color: '#a1a1aa',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  modeTextActive: {
    color: '#000000',
  },
  form: {
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  label: {
    color: '#a1a1aa',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: '#000000',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    minHeight: 46,
    color: '#ffffff',
    fontSize: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: '#000000',
    borderRadius: 14,
    padding: 8,
  },
  genderRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  gender: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  genderActive: {
    backgroundColor: '#ffffff',
  },
  genderText: {
    color: '#a1a1aa',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  genderTextActive: {
    color: '#000000',
  },
  error: {
    color: '#fca5a5',
    fontSize: 12,
    lineHeight: 18,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  notice: {
    color: '#86efac',
    fontSize: 12,
    lineHeight: 18,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)',
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  submit: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderRadius: radius.pill,
    paddingVertical: 14,
  },
  submitText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  divider: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  dividerText: {
    color: '#71717a',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  demoButton: {
    marginTop: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: radius.pill,
    paddingVertical: 11,
  },
  demoButtonText: {
    color: '#e4e4e7',
    fontSize: 12,
    fontWeight: '500',
  },
  note: {
    marginTop: spacing.md,
    color: '#71717a',
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    flexShrink: 1,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255,255,255,0.56)',
    fontSize: 12,
    textAlign: 'center',
  },
  footerStrong: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
