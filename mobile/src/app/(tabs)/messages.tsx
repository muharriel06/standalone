import { Ionicons } from '@expo/vector-icons';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PageHeader, Screen } from '@/components/screen';
import { Avatar, EmptyState } from '@/components/ui';
import { PARTNERS } from '@/data/study-seed';
import { useStore } from '@/lib/store';
import { colors, radius, shadow, spacing } from '@/lib/theme';

type Message = { from: 'me' | 'them'; text: string };

type Contact = {
  id: string;
  name: string;
  handle: string;
  location?: string;
  availability?: string;
};

const MOCK_THREADS: Record<string, Message[]> = {
  'maya-putri': [
    { from: 'them', text: 'Hai! Mau belajar Figma bareng minggu ini?' },
    { from: 'me', text: 'Boleh! Kamis malam gimana?' },
    { from: 'them', text: 'Oke, aku booking tempat di Kemang ya.' },
  ],
  'rizky-aditya': [
    { from: 'them', text: 'Foto analog terakhir kamu keren. Bisa sharing setting?' },
    { from: 'me', text: 'Siap, aku bawa catatan waktu meetup.' },
  ],
  'nadia-salsabila': [
    { from: 'them', text: 'Spanish session besok tetap jam 7?' },
    { from: 'me', text: 'Tetap. Sampai jumpa di Meet!' },
  ],
};

function buildContact(name: string): Contact {
  const partner = PARTNERS.find((item) => item.name === name);
  if (partner) {
    return {
      id: partner.id,
      name: partner.name,
      handle: partner.handle,
      location: partner.location,
      availability: partner.availability,
    };
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return { id: `contact-${slug || 'guest'}`, name, handle: `@${slug || 'guest'}` };
}

export default function MessagesScreen() {
  const { user, classes } = useStore();
  const [activeId, setActiveId] = useState('');
  const [threads, setThreads] = useState<Record<string, Message[]>>(MOCK_THREADS);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const contacts = useMemo(() => {
    if (!user) return [];
    const names = new Set<string>();
    classes.forEach((cls) => {
      if (!cls.participants.includes(user.name)) return;
      cls.participants.forEach((name) => {
        if (name !== user.name) names.add(name);
      });
    });
    return Array.from(names).map(buildContact);
  }, [classes, user]);

  const active = contacts.find((contact) => contact.id === activeId) ?? contacts[0];
  const messages = active ? threads[active.id] ?? [] : [];

  if (!user) return null;

  if (!active) {
    return (
      <Screen>
        <PageHeader
          kicker="Inbox"
          title="Messages"
          subtitle="Ngobrol dengan study partner sebelum ketemu."
        />
        <EmptyState
          icon="chatbubbles-outline"
          title="Belum ada pesan"
          message="Ikuti kelas dulu — chat dengan teman sekelas akan muncul di sini."
        />
      </Screen>
    );
  }

  const sendMessage = () => {
    if (!draft.trim() || !active) return;
    setThreads((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), { from: 'me', text: draft.trim() }],
    }));
    setDraft('');
  };

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={styles.header}>
          <PageHeader
            kicker="Inbox"
            title="Messages"
            subtitle="Ngobrol dengan study partner sebelum ketemu."
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.contacts}
        >
          {contacts.map((contact) => {
            const isActive = contact.id === active.id;
            return (
              <Pressable
                key={contact.id}
                onPress={() => setActiveId(contact.id)}
                style={[styles.contact, isActive && styles.contactActive]}
              >
                <Avatar name={contact.name} size={40} />
                <Text
                  numberOfLines={1}
                  style={[styles.contactName, isActive && styles.contactNameActive]}
                >
                  {contact.name.split(' ')[0]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.chat}>
          <View style={styles.chatHeader}>
            <Avatar name={active.name} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={styles.chatName}>{active.name}</Text>
              <Text style={styles.chatMeta} numberOfLines={1}>
                {active.location
                  ? `${active.location}${active.availability ? ` · ${active.availability}` : ''}`
                  : active.handle}
              </Text>
            </View>
            <View style={styles.onlineDot} />
          </View>

          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.messages}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 ? (
              <Text style={styles.sayHi}>Say hello 👋</Text>
            ) : (
              messages.map((message, index) => (
                <View
                  key={index}
                  style={[
                    styles.bubbleRow,
                    message.from === 'me' ? { justifyContent: 'flex-end' } : null,
                  ]}
                >
                  <View
                    style={[styles.bubble, message.from === 'me' ? styles.bubbleMe : styles.bubbleThem]}
                  >
                    <Text style={message.from === 'me' ? styles.bubbleMeText : styles.bubbleThemText}>
                      {message.text}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={`Message ${active.name.split(' ')[0]}...`}
              placeholderTextColor={colors.faint}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={sendMessage}
            />
            <Pressable
              onPress={sendMessage}
              style={[styles.send, !draft.trim() && { opacity: 0.4 }]}
              disabled={!draft.trim()}
            >
              <Ionicons name="arrow-up" size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  contacts: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  contact: {
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    width: 72,
  },
  contactActive: {
    backgroundColor: colors.card,
    ...shadow.card,
  },
  contactName: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.muted,
  },
  contactNameActive: {
    color: colors.ink,
  },
  chat: {
    flex: 1,
    marginHorizontal: spacing.lg,
    marginBottom: 96,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.md,
    ...shadow.card,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  chatName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  chatMeta: {
    marginTop: 1,
    fontSize: 10.5,
    color: colors.faint,
  },
  onlineDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.green,
  },
  messages: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  sayHi: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.faint,
    marginTop: spacing.lg,
  },
  bubbleRow: {
    flexDirection: 'row',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 16,
  },
  bubbleMe: {
    backgroundColor: colors.dark,
    borderBottomRightRadius: 5,
  },
  bubbleThem: {
    backgroundColor: colors.lineSoft,
    borderBottomLeftRadius: 5,
  },
  bubbleMeText: {
    color: '#fff',
    fontSize: 12.5,
    lineHeight: 18,
  },
  bubbleThemText: {
    color: colors.ink,
    fontSize: 12.5,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    fontSize: 13,
    color: colors.ink,
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
