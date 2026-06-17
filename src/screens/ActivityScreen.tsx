import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { userService } from '../../services/users';
import { sessionService } from '../../services/sessions';
import { Colors, FontSize, Spacing, Radius } from '../../theme';
import { UserStats, Session } from '../../types';
import { formatDuration, formatDate } from '../../utils';
import { formatUnits } from '../../utils';
import { WEEKLY_UNIT_LIMIT } from '../../utils/drinks';

export default function ActivityScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setIsLoading(true);
      try {
        const [s, sessions] = await Promise.all([
          userService.getStats(user.id),
          sessionService.getUserSessions(user.id, user.id, 0),
        ]);
        setStats(s);
        setRecentSessions(sessions as any);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  if (isLoading || !stats) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator color={Colors.teal} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  const weeklyTotal = stats.weekly.reduce((s, d) => s + d.units, 0);
  const maxBarVal = Math.max(...stats.weekly.map((d) => d.units), 1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>ACTIVITY</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Stats grid */}
        <View style={styles.grid}>
          {[
            { label: 'SESSIONS', value: stats.sessions_count, icon: '🍺' },
            { label: 'TOTAL UNITS', value: formatUnits(stats.total_units), icon: '📊', accent: true },
            { label: 'BARS VISITED', value: stats.bars_visited, icon: '📍' },
            { label: 'CHEERS GIVEN', value: stats.cheers_given, icon: '🥂' },
            { label: 'NIGHT STREAK', value: `${stats.night_streak}🔥`, icon: '🔥' },
            { label: 'GLOBAL RANK', value: `#${stats.global_rank}`, icon: '🏆', accent: true },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={[styles.statValue, s.accent && styles.statValueAccent]}>
                {s.value}
              </Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Weekly chart */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>THIS WEEK</Text>
            <Text style={[
              styles.weekTotal,
              weeklyTotal > WEEKLY_UNIT_LIMIT && styles.weekTotalOver,
            ]}>
              {formatUnits(weeklyTotal)} / {WEEKLY_UNIT_LIMIT} units
            </Text>
          </View>

          <View style={styles.chart}>
            {stats.weekly.map((d, i) => {
              const pct = d.units / maxBarVal;
              return (
                <View key={d.date} style={styles.barCol}>
                  <Text style={styles.barValue}>
                    {d.units > 0 ? formatUnits(d.units) : ''}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { flex: pct },
                        d.units > 8 && styles.barFillOver,
                      ]}
                    />
                    <View style={[styles.barEmpty, { flex: 1 - pct }]} />
                  </View>
                  <Text style={styles.barDay}>{d.day}</Text>
                  {d.sessions > 0 && <View style={styles.barDot} />}
                </View>
              );
            })}
          </View>

          {weeklyTotal > WEEKLY_UNIT_LIMIT && (
            <Text style={styles.overLimit}>
              ⚠️ Over the NHS recommended 14 units per week
            </Text>
          )}
        </View>

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            {recentSessions.slice(0, 5).map((s: any) => (
              <TouchableOpacity
                key={s.id}
                style={styles.sessionRow}
                onPress={() => router.push(`/session/${s.id}`)}
              >
                <View style={styles.sessionIcon}>
                  <Text style={{ fontSize: 20 }}>🍺</Text>
                </View>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionBar} numberOfLines={1}>
                    {s.bar?.name ?? 'Unknown bar'}
                  </Text>
                  <Text style={styles.sessionMeta}>
                    {s.ended_at ? formatDate(s.ended_at) : '—'} ·{' '}
                    {formatDuration(s.duration_seconds)}
                  </Text>
                </View>
                <View style={styles.sessionStats}>
                  <Text style={styles.sessionUnits}>
                    {formatUnits(s.total_units)} units
                  </Text>
                  <Text style={styles.sessionDrinks}>
                    {s.total_drinks} drinks
                  </Text>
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

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: '31%',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: { fontSize: 22, marginBottom: 4 },
  statValue: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 24,
    color: Colors.cream,
    letterSpacing: 1,
  },
  statValueAccent: { color: Colors.teal },
  statLabel: { fontSize: 7, color: Colors.muted, letterSpacing: 1.5, textAlign: 'center' },

  section: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '600',
  },
  weekTotal: { fontSize: FontSize.sm, color: Colors.teal, fontWeight: '600' },
  weekTotalOver: { color: Colors.warning },

  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 120,
    gap: 6,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    gap: 4,
  },
  barValue: { fontSize: 7, color: Colors.muted },
  barTrack: {
    flex: 1,
    width: '80%',
    flexDirection: 'column-reverse',
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceUp,
  },
  barFill: {
    width: '100%',
    backgroundColor: Colors.teal,
    opacity: 0.85,
    borderRadius: 4,
    minHeight: 4,
  },
  barFillOver: { backgroundColor: Colors.warning },
  barEmpty: { width: '100%' },
  barDay: { fontSize: FontSize.xs, color: Colors.muted },
  barDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.teal,
  },
  overLimit: {
    color: Colors.warning,
    fontSize: FontSize.sm,
    marginTop: 12,
    lineHeight: 18,
  },

  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  sessionIcon: {
    width: 40,
    height: 40,
    backgroundColor: Colors.surfaceUp,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sessionInfo: { flex: 1 },
  sessionBar: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  sessionMeta: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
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
