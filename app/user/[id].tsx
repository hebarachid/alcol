import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { userService } from '../../src/services/users';
import { sessionService } from '../../src/services/sessions';
import { Colors, FontSize, Spacing, Radius } from '../../src/theme';
import { getLevelTitle, getLevel } from '../../src/utils/drinks';
import { formatDate, formatDuration, formatUnits } from '../../src/utils';

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const [profile, setProfile] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = currentUser?.id === id;

  useEffect(() => {
    if (!id || !currentUser) return;
    (async () => {
      const [p, s, following] = await Promise.all([
        userService.getProfile(id),
        sessionService.getUserSessions(id, currentUser.id, 0),
        userService.isFollowing(currentUser.id, id),
      ]);
      setProfile(p);
      setSessions(s as any);
      setIsFollowing(following);
      setIsLoading(false);
    })();
  }, [id, currentUser]);

  const handleFollow = async () => {
    if (!currentUser || !id) return;
    setFollowLoading(true);
    const nowFollowing = await userService.toggleFollow(currentUser.id, id);
    setIsFollowing(nowFollowing);
    setProfile((p: any) => p ? {
      ...p,
      followers_count: nowFollowing ? p.followers_count + 1 : p.followers_count - 1,
    } : p);
    setFollowLoading(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator color={Colors.teal} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  if (!profile) return null;

  const level = getLevel(profile.xp ?? 0);
  const levelTitle = getLevelTitle(level);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>@{profile.username}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrap}>
            {profile.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarEmoji}>🧑</Text>
              </View>
            )}
          </View>

          <View style={styles.profileMeta}>
            <Text style={styles.displayName}>{profile.display_name}</Text>
            <Text style={styles.handle}>@{profile.username}</Text>
            {profile.city && <Text style={styles.city}>📍 {profile.city}</Text>}
            {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

            <View style={styles.levelPill}>
              <Text style={styles.levelText}>Lv {level} · {levelTitle}</Text>
            </View>
          </View>
        </View>

        {/* Follow button */}
        {!isOwnProfile && (
          <TouchableOpacity
            style={[styles.followBtn, isFollowing && styles.followBtnActive]}
            onPress={handleFollow}
            disabled={followLoading}
          >
            <Text style={[styles.followBtnText, isFollowing && styles.followBtnTextActive]}>
              {followLoading ? '…' : isFollowing ? '✓ Following' : '+ Follow'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.sessions_count}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.followers_count}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.following_count}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        {/* Recent sessions */}
        {sessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            {sessions.slice(0, 10).map((s: any) => (
              <TouchableOpacity
                key={s.id}
                style={styles.sessionRow}
                onPress={() => router.push(`/session/${s.id}`)}
              >
                <View style={styles.sessionIcon}>
                  <Text style={{ fontSize: 18 }}>🍺</Text>
                </View>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionBar}>{s.bar?.name ?? '—'}</Text>
                  <Text style={styles.sessionMeta}>
                    {s.ended_at ? formatDate(s.ended_at) : '—'} · {formatDuration(s.duration_seconds)}
                  </Text>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={styles.sessionUnits}>{formatUnits(s.total_units)}u</Text>
                  <Text style={styles.sessionDrinks}>{s.total_drinks} drinks</Text>
                </View>
                <Text style={styles.sessionArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {sessions.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🍺</Text>
            <Text style={styles.emptyText}>No sessions yet</Text>
          </View>
        )}
      </ScrollView>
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
    fontSize: 18,
    color: Colors.cream,
    letterSpacing: 2,
  },
  scroll: { padding: Spacing.lg, paddingBottom: 100 },

  profileCard: {
    flexDirection: 'row',
    gap: Spacing.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    alignItems: 'flex-start',
  },
  avatarWrap: {},
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: Colors.teal,
    backgroundColor: Colors.surfaceUp,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 34 },
  profileMeta: { flex: 1 },
  displayName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  handle: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 1 },
  city: { color: Colors.teal, fontSize: FontSize.sm, marginTop: 4 },
  bio: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 4, lineHeight: 18 },
  levelPill: {
    marginTop: 8,
    backgroundColor: `${Colors.brass}22`,
    borderWidth: 1,
    borderColor: `${Colors.brass}44`,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  levelText: { color: Colors.brassLight, fontSize: FontSize.sm, fontWeight: '600' },

  followBtn: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.teal,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  followBtnActive: {
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.teal,
  },
  followBtnText: { color: Colors.bg, fontSize: FontSize.base, fontWeight: '700' },
  followBtnTextActive: { color: Colors.teal },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm },
  statValue: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  statLabel: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.border },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    backgroundColor: Colors.surfaceUp,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sessionInfo: { flex: 1 },
  sessionBar: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  sessionMeta: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 1 },
  sessionRight: { alignItems: 'flex-end' },
  sessionUnits: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: FontSize.xl,
    color: Colors.teal,
    letterSpacing: 1,
  },
  sessionDrinks: { color: Colors.muted, fontSize: FontSize.sm },
  sessionArrow: { color: Colors.muted, fontSize: 20 },

  empty: { alignItems: 'center', paddingTop: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: Colors.muted, fontSize: FontSize.base },
});
