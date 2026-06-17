import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Session } from '../../types';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { formatTimeAgo, formatDuration, formatUnits } from '../../utils';
import { DrinkCup } from './DrinkCup';

interface FeedCardProps {
  session: Session;
  onCheers: (sessionId: string) => void;
  currentUserId: string;
}

export function FeedCard({ session, onCheers, currentUserId }: FeedCardProps) {
  const router = useRouter();
  const [localCheered, setLocalCheered] = useState(session.has_cheered);
  const [cheerCount, setCheerCount] = useState(session.cheers_count);

  const isOwn = session.user_id === currentUserId;
  const fillPercent = Math.min((session.total_units / 12) * 100, 100);

  const handleCheers = () => {
    setLocalCheered((c) => !c);
    setCheerCount((n) => (localCheered ? n - 1 : n + 1));
    onCheers(session.id);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.95}
      onPress={() => router.push(`/session/${session.id}`)}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.avatarWrap}
          onPress={() => router.push(`/user/${session.user_id}`)}
        >
          {session.user.avatar_url ? (
            <Image source={{ uri: session.user.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarEmoji}>🧑</Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>{session.user.display_name}</Text>
          <Text style={styles.userHandle}>
            @{session.user.username} · {session.ended_at ? formatTimeAgo(session.ended_at) : 'Live'}
          </Text>
        </View>
        {isOwn && (
          <TouchableOpacity style={styles.menuBtn}>
            <Text style={styles.menuDots}>•••</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Bar name + location */}
      <View style={styles.barSection}>
        <TouchableOpacity onPress={() => router.push(`/bar/${session.bar_id}`)}>
          <Text style={styles.barName}>{session.bar.name}</Text>
        </TouchableOpacity>
        <Text style={styles.barLoc}>📍 {session.bar.city}</Text>
      </View>

      {/* Stats strip */}
      <View style={styles.statsStrip}>
        <StatBox label="DRINKS" value={session.total_drinks} />
        <View style={styles.divider} />
        <StatBox label="UNITS" value={formatUnits(session.total_units)} accent />
        <View style={styles.divider} />
        <StatBox label="DURATION" value={formatDuration(session.duration_seconds)} />
        <View style={styles.divider} />
        <DrinkCup
          fillPercent={fillPercent}
          emoji={session.drinks[0]?.emoji || '🍺'}
          size="sm"
          showLabel={false}
        />
      </View>

      {/* Drink chips */}
      {session.drinks.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroll}
          contentContainerStyle={styles.chips}
        >
          {session.drinks.slice(0, 8).map((d, i) => (
            <View key={d.id || i} style={styles.chip}>
              <Text style={styles.chipText}>
                {d.emoji} {d.name}
              </Text>
            </View>
          ))}
          {session.drinks.length > 8 && (
            <View style={styles.chip}>
              <Text style={styles.chipText}>+{session.drinks.length - 8} more</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Caption */}
      {session.caption && (
        <Text style={styles.caption}>{session.caption}</Text>
      )}

      {/* Photos */}
      {session.photos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photosRow}
        >
          {session.photos.map((url, i) => (
            <Image key={i} source={{ uri: url }} style={styles.photo} />
          ))}
        </ScrollView>
      )}

      {/* Action row */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleCheers}>
          <Text style={styles.actionIcon}>{localCheered ? '🍻' : '🥂'}</Text>
          <Text style={[styles.actionLabel, localCheered && styles.actionLabelActive]}>
            {cheerCount} Cheers
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => router.push(`/session/${session.id}`)}
        >
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionLabel}>{session.comments_count} Comments</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionIcon}>↗️</Text>
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

function StatBox({ label, value, accent }: { label: string; value: any; accent?: boolean }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    marginBottom: 14,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingBottom: Spacing.sm,
    gap: 12,
  },
  avatarWrap: {},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  avatarFallback: {
    backgroundColor: Colors.surfaceUp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 22 },
  headerInfo: { flex: 1 },
  userName: {
    color: Colors.cream,
    fontSize: FontSize.base,
    fontWeight: '600',
  },
  userHandle: {
    color: Colors.muted,
    fontSize: FontSize.sm,
    marginTop: 1,
  },
  menuBtn: { padding: 4 },
  menuDots: { color: Colors.muted, fontSize: 13 },

  barSection: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  barName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 26,
    color: Colors.cream,
    letterSpacing: 1,
  },
  barLoc: {
    color: Colors.teal,
    fontSize: FontSize.sm,
    marginTop: 1,
  },

  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceUp,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: FontSize.xl,
    color: Colors.cream,
    letterSpacing: 0.5,
  },
  statValueAccent: { color: Colors.teal },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 1.5,
    marginTop: 1,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },

  chipsScroll: { marginBottom: Spacing.sm },
  chips: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
    flexDirection: 'row',
  },
  chip: {
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  chipText: { color: Colors.muted, fontSize: FontSize.sm },

  caption: {
    color: Colors.cream,
    fontSize: FontSize.base,
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  photosRow: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
    paddingBottom: Spacing.md,
  },
  photo: {
    width: 220,
    height: 160,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceUp,
  },

  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
  },
  actionIcon: { fontSize: 16 },
  actionLabel: {
    color: Colors.muted,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  actionLabelActive: { color: Colors.teal },
});
