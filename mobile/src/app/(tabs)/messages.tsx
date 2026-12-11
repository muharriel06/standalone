import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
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
import { Avatar } from '@/components/ui';
import { PARTNER_ROOM } from '@/data/study-seed';
import { displayNameFor, partnerFor } from '@/lib/helpers';
import { DEFAULT_USER } from '@/lib/models';
import { fetchMessages, sendMessage } from '@/lib/services/chat-service';
import { useStore } from '@/lib/store';
import { colors, radius, shadow } from '@/lib/theme';

type Message = { id: string; fromMe: boolean; body: string; createdAt: string };

type Contact = {
  id: string;
  name: string;
  handle: string;
  location?: string;
  availability?: string;
};

const MOCK_THREADS: Record<string, { fromMe: boolean; body: string }[]> = {
  'maya-putri': [
    { fromMe: false, body: 'Hai! Mau belajar Figma bareng minggu ini?' },
    { fromMe: true, body: 'Boleh! Kamis malam gimana?' },
    { fromMe: false, body: 'Oke, aku booking tempat di Kemang ya.' },
  ],
  'rizky-aditya': [
    { fromMe: false, body: 'Foto analog terakhir kamu keren. Bisa sharing setting?' },
    { fromMe: true, body: 'Siap, aku bawa catatan waktu meetup.' },
  ],
  'nadia-salsabila': [
    { fromMe: false, body: 'Spanish session besok tetap jam 7?' },
    { fromMe: true, body: 'Tetap. Sampai jumpa di Meet!' },
  ],
};

function seedThreads(): Record<string, Message[]> {
  const now = Date.now();
  const result: Record<string, Message[]> = {};
  for (const [peerId, items] of Object.entries(MOCK_THREADS)) {
    result[peerId] = items.map((item, index) => ({
      id: `seed-${peerId}-${index}`,
      fromMe: item.fromMe,
      body: item.body,
      createdAt: new Date(now - (items.length - index) * 60_000).toISOString(),
    }));
  }
  return result;
}

function buildContact(userId: string, partnersList: ReturnType<typeof useStore>['partners']): Contact {
  const partner = partnersList.find((item) => item.id === userId) ?? partnerFor(userId);
  if (partner) {
    return {
      id: partner.id,
      name: partner.name,
      handle: partner.handle,
      location: partner.location,
      availability: partner.availability,
    };
  }
  if (userId === 'muhe') {
    return { id: 'muhe', name: DEFAULT_USER.name, handle: DEFAULT_USER.handle };
  }
  return { id: `contact-${userId}`, name: displayNameFor(userId), handle: `@${userId}` };
}

export default function MessagesScreen() {
  const { user, classes, partners, remote, showToast } = useStore();
  const [activeId, setActiveId] = useState('');
  const [threads, setThreads] = useState<Record<string, Message[]>>(seedThreads);
  const [draft, setDraft] = useState('');
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const contacts = useMemo(() => {
    if (!user) return [];
    const ids = new Set<string>();
    classes.forEach((cls) => {
      if (!cls.participants.includes(user.userId)) return;
      cls.participants.forEach((id) => {
        if (id !== user.userId) ids.add(id);
      });
    });
    return Array.from(ids).map((id) => buildContact(id, partners));
  }, [classes, partners, user]);

  const active = contacts.find((contact) => contact.id === activeId) ?? contacts[0];
  const messages = active ? threads[active.id] ?? [] : [];
  const loading = remote && Boolean(active && loadedId !== active.id);

  useEffect(() => {
    if (!active || !remote) return;
    let cancelled = false;
    void (async () => {
      const result = await fetchMessages(active.id);
      if (cancelled) return;
      if (result.ok) {
        setThreads((prev) => ({
          ...prev,
          [active.id]: result.messages.map((message) => ({
            id: message.id,
            fromMe: message.fromMe,
            body: message.body,
            createdAt: message.createdAt,
          })),
        }));
      }
      setLoadedId(active.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [active, remote]);

  if (!user) return null;

  if (!active) {
    return (
      <Screen topInset={false}>
        <PageHeader
          kicker="Inbox"
          title="Messages"
          subtitle="Talk to your study partners before meeting up."
        />
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptySub}>
            Accept a class first — chats with your classmates will show up here.
          </Text>
        </View>
      </Screen>
    );
  }

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !active) return;
    setDraft('');

    const optimistic: Message = {
      id: `local-${Date.now()}`,
      fromMe: true,
      body: text,
      createdAt: new Date().toISOString(),
    };

    setThreads((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []), optimistic],
    }));

    if (!remote) return;

    const result = await sendMessage(active.id, text);
    if (!result.ok) {
      showToast(result.message ?? 'Gagal mengirim pesan');
      setThreads((prev) => ({
        ...prev,
        [active.id]: [
          ...(prev[active.id] ?? []),
          {
            id: `err-${Date.now()}`,
            fromMe: false,
            body: `Gagal terkirim: ${result.message ?? 'tidak diketahui'}`,
            createdAt: new Date().toISOString(),
          },
        ],
      }));
    }
  };

  void PARTNER_ROOM;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen topInset={false}>
        <PageHeader
          kicker="Inbox"
          title="Messages"
          subtitle="Talk to your study partners before meeting up."
        />

        <View style={styles.contactsList}>
          {contacts.map((contact) => {
            const isActive = contact.id === active.id;
            const thread = threads[contact.id] ?? [];
            const last = thread[thread.length - 1];
            return (
              <Pressable
                key={contact.id}
                onPress={() => setActiveId(contact.id)}
                style={[styles.contactRow, isActive ? styles.contactActive : styles.contactIdle]}
              >
                <Avatar name={contact.name} size={40} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[styles.contactName, isActive && { color: '#ffffff' }]}
                    numberOfLines={1}
                  >
                    {contact.name}
                  </Text>
                  <Text
                    style={[
                      styles.contactLast,
                      isActive ? { color: 'rgba(255,255,255,0.6)' } : { color: colors.faint },
                    ]}
                    numberOfLines={1}
                  >
                    {last?.body ?? 'Say hello 👋'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.chatCard}>
          <View style={styles.chatHeader}>
            <Avatar name={active.name} size={40} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.chatName} numberOfLines={1}>
                {active.name}
              </Text>
              <Text style={styles.chatMeta} numberOfLines={1}>
                {active.location
                  ? `${active.location}${active.availability ? ` · ${active.availability}` : ''}`
                  : active.handle}
              </Text>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {loading ? (
              <Text style={styles.sayHi}>Memuat pesan…</Text>
            ) : messages.length === 0 ? (
              <Text style={styles.sayHi}>Say hello 👋</Text>
            ) : (
              messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.bubbleRow,
                    { justifyContent: message.fromMe ? 'flex-end' : 'flex-start' },
                  ]}
                >
                  <View
                    style={[styles.bubble, message.fromMe ? styles.bubbleMe : styles.bubbleThem]}
                  >
                    <Text style={message.fromMe ? styles.bubbleMeText : styles.bubbleThemText}>
                      {message.body}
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
              onSubmitEditing={handleSend}
            />
            <Pressable
              onPress={handleSend}
              style={({ pressed }) => [styles.sendBtn, pressed && { opacity: 0.82 }]}
            >
              <Text style={styles.sendBtnText}>Send</Text>
            </Pressable>
          </View>

          <Text style={styles.signedInText}>Signed in as {user.name}</Text>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  contactsList: {
    gap: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 12,
  },
  contactActive: {
    backgroundColor: colors.ink,
  },
  contactIdle: {
    backgroundColor: colors.card,
    ...shadow.card,
  },
  contactName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink,
  },
  contactLast: {
    fontSize: 11,
  },
  chatCard: {
    minHeight: 420,
    borderRadius: 22,
    backgroundColor: colors.card,
    padding: 16,
    ...shadow.card,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  chatName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  chatMeta: {
    fontSize: 10,
    color: colors.faint,
  },
  messagesScroll: {
    flex: 1,
    maxHeight: 280,
  },
  messagesContent: {
    paddingVertical: 16,
    gap: 8,
  },
  sayHi: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.faint,
    marginTop: 16,
  },
  bubbleRow: {
    flexDirection: 'row',
  },
  bubble: {
    maxWidth: '75%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bubbleMe: {
    backgroundColor: colors.ink,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: colors.lineSoft,
    borderBottomLeftRadius: 4,
  },
  bubbleMeText: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 18,
  },
  bubbleThemText: {
    color: colors.ink,
    fontSize: 12,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  input: {
    flex: 1,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: '#f4f4f5',
    paddingHorizontal: 16,
    fontSize: 12,
    color: colors.ink,
  },
  sendBtn: {
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sendBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  signedInText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 9,
    color: '#d4d4d8',
  },
});
