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
import { barService } from '../../src/services/bars';
import { Colors, FontSize, Spacing, Radius } from '../../src/theme';
import { formatTimeAgo, formatDuration, formatUnits } from '../../src/utils';

export default function BarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    barService.getBar(id).then((d) => {
      setData(d);
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator color={Colors.teal} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  if (!data?.bar) return null;
  const { bar, topVisitors, recentSessions } = data;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{bar.name}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Hero */}
        {bar.photo_url ? (
          <Image source={{ uri: bar.photo_url }} style={styles.hero} />
        ) : (
          <View style={styles.heroPlaceholder}>
            <Text style={styles.heroEmoji}>🍺</Text>
          </View>
        )}

        {/* Bar info */}
        <View style={styles.infoCard}>
          <Text style={styles.barName}>{bar.name}</Text>
          <Text style={styles.barAddress}>📍 {bar.address}</Text>

          <View style={styles.metaRow}>
            {bar.rating && (
              <View style={styles.chip}>
                <Text style={styles.chipText}>⭐ {bar.rating}</Text>
              </View>
            )}
            <View style={styles.chip}>
              <Text style={styles.chipText}>🍺 {bar.checkin_count} total check-ins</Text>
            </View>
          </View>
        </View>

        {/* Top visitors */}
        {topVisitors.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>🏆 TOP REGULARS</Text>
            {topVisitors.slice(0, 5).map((v: any, i: number) => (
              <TouchableOpacity
                key={v.user?.id ?? i}
                style={styles.visitorRow}
                onPress={() => v.user?.id && router.push(`/user/${v.user.id}`)}
              >
                <Text style={styles.visitorRank}>#{i + 1}</Text>
                <View style={styles.visitorAvatar}>
                  {v.user?.avatar_url ? (
                    <Image source={{ uri: v.user.avatar_url }} style={styles.visitorAvatarImg} />
                  ) : (
                    <Text style={{ fontSize: 18 }}>🧑</Text>
                  )}
                </View>
                <Text style={styles.visitorName}>{v.user?.display_name ?? 'Unknown'}</Text>
                <Text style={styles.visitorHandle}>@{v.user?.username}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            {recentSessions.map((s: any) => (
              <TouchableOpacity
                key={s.id}
                style={styles.sessionRow}
                onPress={() => router.push(`/session/${s.id}`)}
              >
                <View style={styles.sessionAvatar}>
                  <Text style={{ fontSize: 18 }}>🧑</Text>
                </View>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionUser}>{s.user?.display_name ?? '—'}</Text>
                  <Text style={styles.sessionMeta}>
                    {s.ended_at ? formatTimeAgo(s.ended_at) : '—'} · {formatDuration(s.duration_seconds)}
                  </Text>
                </View>
                <View style={styles.sessionStats}>
                  <Text style={styles.sessionUnits}>{formatUnits(s.total_units)}u</Text>
                  <Text style={styles.sessionDrinks}>{s.total_drinks} drinks</Text>
                </View>
                <Text style={styles.sessionArrow}>›</Text>
              </TouchableOpacity>
            ))}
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
    fontSize: 20,
    color: Colors.cream,
    letterSpacing: 2,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scroll: { paddingBottom: 100 },
  hero: { width: '100%', height: 200, backgroundColor: Colors.surfaceUp },
  heroPlaceholder: {
    width: '100%',
    height: 140,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  heroEmoji: { fontSize: 48 },

  infoCard: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.md,
  },
  barName: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 32,
    color: Colors.cream,
    letterSpacing: 1,
    marginBottom: 4,
  },
  barAddress: { color: Colors.muted, fontSize: FontSize.base, marginBottom: Spacing.md },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  chipText: { color: Colors.muted, fontSize: FontSize.sm },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },

  visitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  visitorRank: {
    width: 28,
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 18,
    color: Colors.muted,
    letterSpacing: 1,
  },
  visitorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitorAvatarImg: { width: 36, height: 36, borderRadius: 18 },
  visitorName: { flex: 1, color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  visitorHandle: { color: Colors.muted, fontSize: FontSize.sm },

  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessionAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceUp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionInfo: { flex: 1 },
  sessionUser: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  sessionMeta: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 1 },
  sessionStats: { alignItems: 'flex-end' },
  sessionUnits: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: FontSize.xl,
    color: Colors.teal,
    letterSpacing: 1,
  },
  sessionDrinks: { color: Colors.muted, fontSize: FontSize.sm },
  sessionArrow: { color: Colors.muted, fontSize: 20, marginLeft: 4 },
});
