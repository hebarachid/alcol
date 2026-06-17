import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { sessionService } from '../../src/services/sessions';
import { Session, Comment } from '../../src/types';
import { Colors, FontSize, Spacing, Radius } from '../../src/theme';
import { DrinkCup } from '../../src/components/DrinkCup';
import { formatTimeAgo, formatDuration, formatUnits } from '../../src/utils';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [session, setSession] = useState<Session | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [localCheered, setLocalCheered] = useState(false);
  const [cheerCount, setCheerCount] = useState(0);

  useEffect(() => {
    if (!id || !user) return;
    (async () => {
      const [s, c] = await Promise.all([
        sessionService.getSession(id, user.id),
        sessionService.getComments(id),
      ]);
      setSession(s);
      setComments(c as Comment[]);
      setLocalCheered(s.has_cheered);
      setCheerCount(s.cheers_count);
      setIsLoading(false);
    })();
  }, [id, user]);

  const handleCheers = async () => {
    if (!user || !session) return;
    setLocalCheered((c) => !c);
    setCheerCount((n) => (localCheered ? n - 1 : n + 1));
    await sessionService.toggleCheers(session.id, user.id);
  };

  const handleComment = async () => {
    if (!user || !session || !commentText.trim()) return;
    const c = await sessionService.postComment(session.id, user.id, commentText.trim());
    setComments((prev) => [...prev, c as Comment]);
    setCommentText('');
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator color={Colors.teal} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  if (!session) return null;

  const fillPercent = Math.min((session.total_units / 12) * 100, 100);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Session</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* User */}
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>🧑</Text>
            </View>
            <View>
              <Text style={styles.displayName}>{session.user.display_name}</Text>
              <Text style={styles.meta}>
                @{session.user.username} · {session.ended_at ? formatTimeAgo(session.ended_at) : 'Live'}
              </Text>
            </View>
          </View>

          {/* Bar */}
          <Text style={styles.barName}>{session.bar.name}</Text>
          <Text style={styles.barLoc}>📍 {session.bar.city}</Text>

          {/* Cup + Stats */}
          <View style={styles.cupSection}>
            <DrinkCup fillPercent={fillPercent} size="lg" emoji={session.drinks[0]?.emoji ?? '🍺'} />
            <View style={styles.statsGrid}>
              {[
                { label: 'DRINKS', value: session.total_drinks },
                { label: 'UNITS', value: formatUnits(session.total_units), accent: true },
                { label: 'DURATION', value: formatDuration(session.duration_seconds) },
                { label: 'CHEERS', value: cheerCount },
              ].map((s) => (
                <View key={s.label} style={styles.statBox}>
                  <Text style={[styles.statValue, (s as any).accent && styles.statValueAccent]}>
                    {s.value}
                  </Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Drink breakdown */}
          {session.drinks.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>DRINKS</Text>
              {session.drinks.map((d, i) => (
                <View key={d.id || i} style={[styles.drinkRow, i < session.drinks.length - 1 && styles.drinkRowBorder]}>
                  <Text style={styles.drinkEmoji}>{d.emoji}</Text>
                  <Text style={styles.drinkName}>{d.name}</Text>
                  <Text style={styles.drinkUnits}>{d.units} units</Text>
                </View>
              ))}
            </View>
          )}

          {/* Caption */}
          {session.caption && (
            <Text style={styles.caption}>{session.caption}</Text>
          )}

          {/* Photos */}
          {session.photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosRow}>
              {session.photos.map((url, i) => (
                <Image key={i} source={{ uri: url }} style={styles.photo} />
              ))}
            </ScrollView>
          )}

          {/* Cheers button */}
          <TouchableOpacity
            style={[styles.cheersBtn, localCheered && styles.cheersBtnActive]}
            onPress={handleCheers}
          >
            <Text style={styles.cheersBtnIcon}>{localCheered ? '🍻' : '🥂'}</Text>
            <Text style={[styles.cheersBtnText, localCheered && styles.cheersBtnTextActive]}>
              {localCheered ? 'Cheers!' : 'Cheers'} · {cheerCount}
            </Text>
          </TouchableOpacity>

          {/* Comments */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>COMMENTS ({comments.length})</Text>
            {comments.length === 0 && (
              <Text style={styles.noComments}>No comments yet. Be the first! 🍺</Text>
            )}
            {comments.map((c) => (
              <View key={c.id} style={styles.commentRow}>
                <View style={styles.commentAvatar}>
                  <Text style={{ fontSize: 14 }}>🧑</Text>
                </View>
                <View style={styles.commentContent}>
                  <Text style={styles.commentUser}>{c.user.display_name}</Text>
                  <Text style={styles.commentText}>{c.content}</Text>
                  <Text style={styles.commentTime}>{formatTimeAgo(c.created_at)}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Comment input */}
        <View style={styles.commentInput}>
          <TextInput
            style={styles.commentBox}
            placeholder="Add a comment…"
            placeholderTextColor={Colors.muted}
            value={commentText}
            onChangeText={setCommentText}
            selectionColor={Colors.teal}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !commentText.trim() && styles.sendBtnDisabled]}
            onPress={handleComment}
            disabled={!commentText.trim()}
          >
            <Text style={styles.sendIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  back: { color: Colors.teal, fontSize: 24 },
  headerTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 20,
    color: Colors.cream,
    letterSpacing: 2,
  },
  scroll: { padding: Spacing.lg, paddingBottom: 20 },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 22 },
  displayName: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  meta: { color: Colors.muted, fontSize: FontSize.sm },

  barName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 32,
    color: Colors.cream,
    letterSpacing: 1,
  },
  barLoc: { color: Colors.teal, fontSize: FontSize.sm, marginBottom: Spacing.lg },

  cupSection: {
    flexDirection: 'row',
    gap: Spacing.xl,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    alignItems: 'center',
  },
  statsGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: { width: '45%' },
  statValue: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  statValueAccent: { color: Colors.teal },
  statLabel: { fontSize: FontSize.xs, color: Colors.muted, letterSpacing: 2 },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },

  drinkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  drinkRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  drinkEmoji: { fontSize: 20, marginRight: 12 },
  drinkName: { flex: 1, color: Colors.cream, fontSize: FontSize.base },
  drinkUnits: { color: Colors.muted, fontSize: FontSize.sm },

  caption: {
    color: Colors.cream,
    fontSize: FontSize.base,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  photosRow: { marginBottom: Spacing.lg },

  photo: {
    width: 240,
    height: 180,
    borderRadius: Radius.lg,
    marginRight: 10,
    backgroundColor: Colors.surfaceUp,
  },

  cheersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    marginBottom: Spacing.lg,
  },
  cheersBtnActive: {
    borderColor: Colors.teal,
    backgroundColor: `${Colors.teal}15`,
  },
  cheersBtnIcon: { fontSize: 22 },
  cheersBtnText: { color: Colors.muted, fontSize: FontSize.lg, fontWeight: '600' },
  cheersBtnTextActive: { color: Colors.teal },

  noComments: { color: Colors.muted, fontSize: FontSize.base },
  commentRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceUp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentContent: { flex: 1 },
  commentUser: { color: Colors.cream, fontSize: FontSize.sm, fontWeight: '600' },
  commentText: { color: Colors.cream, fontSize: FontSize.base, marginTop: 2, lineHeight: 20 },
  commentTime: { color: Colors.muted, fontSize: FontSize.xs, marginTop: 3 },

  commentInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  commentBox: {
    flex: 1,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: Colors.cream,
    fontSize: FontSize.base,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.3 },
  sendIcon: { color: Colors.bg, fontSize: 18, fontWeight: '700' },
});
