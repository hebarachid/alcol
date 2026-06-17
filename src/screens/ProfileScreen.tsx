import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../store/authStore';
import { userService } from '../../services/users';
import { sessionService } from '../../services/sessions';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { Button } from '../../components/ui';
import { getLevel, getLevelTitle, LEVEL_THRESHOLDS } from '../../utils/drinks';
import { formatDuration, formatDate, formatUnits } from '../../utils';

const BADGE_META: Record<string, { emoji: string; name: string }> = {
  first_round: { emoji: '🍺', name: 'First Round' },
  night_owl: { emoji: '🌙', name: 'Night Owl' },
  explorer: { emoji: '📍', name: 'Explorer' },
  bar_hopper: { emoji: '🏃', name: 'Bar Hopper' },
  streak_3: { emoji: '🔥', name: '3-Day Streak' },
  streak_7: { emoji: '⚡', name: '7-Day Streak' },
  century: { emoji: '💯', name: 'Century' },
  social_butterfly: { emoji: '🦋', name: 'Social Butterfly' },
  local_legend: { emoji: '🏆', name: 'Local Legend' },
  globetrotter: { emoji: '🌍', name: 'Globetrotter' },
};

export default function ProfileScreen() {
  const { user, signOut, refreshProfile } = useAuthStore();
  const [badges, setBadges] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setIsLoading(true);
      const [b, s] = await Promise.all([
        userService.getBadges(user.id),
        sessionService.getUserSessions(user.id, user.id, 0),
      ]);
      setBadges(b);
      setSessions(s as any);
      setIsLoading(false);
    })();
  }, [user]);

  const handleAvatarPick = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setIsUploadingAvatar(true);
      await userService.uploadAvatar(user.id, result.assets[0].uri);
      await refreshProfile();
      setIsUploadingAvatar(false);
    }
  };

  if (!user) return null;

  const currentXP = user.xp;
  const level = getLevel(currentXP);
  const levelTitle = getLevelTitle(level);
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)];
  const prevThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const xpProgress = nextThreshold
    ? ((currentXP - prevThreshold) / (nextThreshold - prevThreshold)) * 100
    : 100;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>PROFILE</Text>
        <Button label="Sign out" variant="ghost" onPress={signOut} size="sm" />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar + bio */}
        <View style={styles.profileCard}>
          <TouchableOpacity onPress={handleAvatarPick} style={styles.avatarWrap}>
            {user.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarEmoji}>🧑</Text>
              </View>
            )}
            {isUploadingAvatar && (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator color={Colors.teal} />
              </View>
            )}
            <View style={styles.avatarEditBadge}>
              <Text style={{ fontSize: 10 }}>📷</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <Text style={styles.displayName}>{user.display_name}</Text>
            <Text style={styles.handle}>@{user.username}</Text>
            {user.city && <Text style={styles.city}>📍 {user.city}</Text>}
            {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
          </View>
        </View>

        {/* Level + XP bar */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View>
              <Text style={styles.levelBadge}>LEVEL {level}</Text>
              <Text style={styles.levelTitle}>{levelTitle}</Text>
            </View>
            <Text style={styles.xpText}>{currentXP} XP</Text>
          </View>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${xpProgress}%` }]} />
          </View>
          <Text style={styles.xpNext}>
            {nextThreshold - currentXP} XP to Level {level + 1}
          </Text>
        </View>

        {/* Follow stats */}
        <View style={styles.followRow}>
          <TouchableOpacity style={styles.followStat}>
            <Text style={styles.followNum}>{user.sessions_count}</Text>
            <Text style={styles.followLabel}>Sessions</Text>
          </TouchableOpacity>
          <View style={styles.followDivider} />
          <TouchableOpacity style={styles.followStat}>
            <Text style={styles.followNum}>{user.followers_count}</Text>
            <Text style={styles.followLabel}>Followers</Text>
          </TouchableOpacity>
          <View style={styles.followDivider} />
          <TouchableOpacity style={styles.followStat}>
            <Text style={styles.followNum}>{user.following_count}</Text>
            <Text style={styles.followLabel}>Following</Text>
          </TouchableOpacity>
        </View>

        {/* Badges */}
        {badges.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>BADGES</Text>
            <View style={styles.badgesWrap}>
              {badges.map((b) => {
                const meta = BADGE_META[b.badge_id] ?? { emoji: '🏅', name: b.badge_id };
                return (
                  <View key={b.id} style={styles.badgeChip}>
                    <Text style={styles.badgeEmoji}>{meta.emoji}</Text>
                    <Text style={styles.badgeName}>{meta.name}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Recent sessions */}
        {sessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            {sessions.slice(0, 5).map((s: any) => (
              <View key={s.id} style={styles.sessionRow}>
                <View>
                  <Text style={styles.sessionBar}>{s.bar?.name ?? '—'}</Text>
                  <Text style={styles.sessionDate}>
                    {s.ended_at ? formatDate(s.ended_at) : '—'} · {formatDuration(s.duration_seconds)}
                  </Text>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={styles.sessionUnits}>{formatUnits(s.total_units)}u</Text>
                  <Text style={styles.sessionDrinks}>{s.total_drinks} drinks</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {isLoading && <ActivityIndicator color={Colors.teal} style={{ marginTop: 20 }} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    color: Colors.brassLight,
    letterSpacing: 4,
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
    alignItems: 'center',
  },
  avatarWrap: { position: 'relative' },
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
  avatarOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.teal,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { flex: 1 },
  displayName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  handle: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 1 },
  city: { color: Colors.teal, fontSize: FontSize.sm, marginTop: 4 },
  bio: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 4, lineHeight: 18 },

  levelCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  levelBadge: {
    fontSize: FontSize.xs,
    color: Colors.teal,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 2,
  },
  levelTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 22,
    color: Colors.cream,
    letterSpacing: 1,
  },
  xpText: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 20,
    color: Colors.brassLight,
    letterSpacing: 1,
  },
  xpBar: {
    height: 6,
    backgroundColor: Colors.surfaceUp,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  xpFill: {
    height: '100%',
    backgroundColor: Colors.teal,
    borderRadius: 3,
  },
  xpNext: { color: Colors.muted, fontSize: FontSize.sm },

  followRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  followStat: { flex: 1, alignItems: 'center', padding: Spacing.sm },
  followNum: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  followLabel: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
  followDivider: { width: 1, backgroundColor: Colors.border },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },

  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${Colors.brass}22`,
    borderWidth: 1,
    borderColor: `${Colors.brass}44`,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeEmoji: { fontSize: 14 },
  badgeName: { color: Colors.brassLight, fontSize: FontSize.sm, fontWeight: '600' },

  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessionBar: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  sessionDate: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
  sessionRight: { alignItems: 'flex-end' },
  sessionUnits: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: FontSize.xl,
    color: Colors.teal,
    letterSpacing: 1,
  },
  sessionDrinks: { color: Colors.muted, fontSize: FontSize.sm },
});
