import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { barService } from '../../services/bars';
import { userService } from '../../services/users';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

type Tab = 'bars' | 'people';

export default function ExploreScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('bars');
  const [query, setQuery] = useState('');
  const [bars, setBars] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    setIsLoading(true);
    try {
      const data = await barService.getTrendingBars(20);
      setBars(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      if (tab === 'bars') loadTrending();
      else setUsers([]);
      return;
    }
    setIsLoading(true);
    try {
      if (tab === 'people') {
        const data = await userService.searchUsers(q);
        setUsers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const renderBar = ({ item, index }: { item: any; index: number }) => (
    <TouchableOpacity
      style={styles.barRow}
      onPress={() => router.push(`/bar/${item.id}`)}
    >
      <View style={styles.barRank}>
        <Text style={styles.rankText}>#{index + 1}</Text>
      </View>
      <View style={[styles.barIcon, (item as any).recent_checkins > 100 && styles.barIconHot]}>
        <Text style={styles.barEmoji}>🍺</Text>
      </View>
      <View style={styles.barInfo}>
        <View style={styles.barNameRow}>
          <Text style={styles.barName} numberOfLines={1}>{item.name}</Text>
          {(item as any).recent_checkins > 50 && (
            <View style={styles.hotChip}>
              <Text style={styles.hotText}>HOT</Text>
            </View>
          )}
        </View>
        <Text style={styles.barMeta}>
          📍 {item.city} · {(item as any).recent_checkins ?? item.checkin_count} check-ins
        </Text>
      </View>
      {item.rating && (
        <Text style={styles.rating}>⭐ {item.rating}</Text>
      )}
    </TouchableOpacity>
  );

  const renderUser = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.userRow}
      onPress={() => router.push(`/user/${item.id}`)}
    >
      <View style={styles.userAvatar}>
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.userAvatarImg} />
        ) : (
          <Text style={styles.userAvatarEmoji}>🧑</Text>
        )}
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userDisplayName}>{item.display_name}</Text>
        <Text style={styles.userHandle}>@{item.username}</Text>
      </View>
      <View style={styles.levelChip}>
        <Text style={styles.levelText}>Lv {item.level}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>EXPLORE</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder={tab === 'bars' ? 'Search bars, cities…' : 'Search people…'}
            placeholderTextColor={Colors.muted}
            value={query}
            onChangeText={handleSearch}
            selectionColor={Colors.teal}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['bars', 'people'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => { setTab(t); setQuery(''); }}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'bars' ? '🍺 Bars' : '👥 People'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={Colors.teal} style={{ marginTop: 40 }} />
      ) : (
        <>
          {tab === 'bars' && (
            <FlatList
              data={bars}
              keyExtractor={(b) => b.id}
              renderItem={renderBar}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                <Text style={styles.sectionLabel}>
                  {query ? 'SEARCH RESULTS' : '🔥 TRENDING THIS WEEK'}
                </Text>
              }
            />
          )}

          {tab === 'people' && (
            <FlatList
              data={users}
              keyExtractor={(u) => u.id}
              renderItem={renderUser}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                query ? (
                  <Text style={styles.sectionLabel}>SEARCH RESULTS</Text>
                ) : (
                  <View style={styles.peopleEmpty}>
                    <Text style={styles.peopleEmptyText}>
                      Search for friends by name or @username
                    </Text>
                  </View>
                )
              }
            />
          )}
        </>
      )}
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

  searchRow: { padding: Spacing.lg, paddingBottom: Spacing.sm },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    gap: 10,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: Colors.cream,
    fontSize: FontSize.base,
    paddingVertical: 13,
  },
  clearIcon: { color: Colors.muted, fontSize: 14 },

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 8,
    marginBottom: Spacing.md,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceUp,
  },
  tabActive: {
    backgroundColor: `${Colors.teal}22`,
    borderColor: Colors.teal,
  },
  tabText: { color: Colors.muted, fontSize: FontSize.sm, fontWeight: '600' },
  tabTextActive: { color: Colors.teal },

  list: { paddingHorizontal: Spacing.lg, paddingBottom: 100 },
  sectionLabel: {
    fontSize: FontSize.xs,
    color: Colors.muted,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: Spacing.md,
    marginTop: 4,
  },

  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: 10,
    gap: 12,
  },
  barRank: { width: 28, alignItems: 'center' },
  rankText: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 18,
    color: Colors.muted,
    letterSpacing: 1,
  },
  barIcon: {
    width: 44,
    height: 44,
    backgroundColor: Colors.surfaceUp,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barIconHot: { borderColor: Colors.danger, backgroundColor: `${Colors.danger}15` },
  barEmoji: { fontSize: 22 },
  barInfo: { flex: 1 },
  barNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barName: {
    color: Colors.cream,
    fontSize: FontSize.base,
    fontWeight: '600',
    flex: 1,
  },
  hotChip: {
    backgroundColor: `${Colors.teal}22`,
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  hotText: { color: Colors.teal, fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  barMeta: { color: Colors.muted, fontSize: FontSize.sm, marginTop: 2 },
  rating: { color: Colors.muted, fontSize: FontSize.sm },

  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: 10,
    gap: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceUp,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarImg: { width: 44, height: 44, borderRadius: 22 },
  userAvatarEmoji: { fontSize: 22 },
  userInfo: { flex: 1 },
  userDisplayName: { color: Colors.cream, fontSize: FontSize.base, fontWeight: '600' },
  userHandle: { color: Colors.muted, fontSize: FontSize.sm },
  levelChip: {
    backgroundColor: `${Colors.brass}22`,
    borderWidth: 1,
    borderColor: `${Colors.brass}55`,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  levelText: { color: Colors.brassLight, fontSize: FontSize.sm, fontWeight: '600' },

  peopleEmpty: { paddingTop: 40, alignItems: 'center' },
  peopleEmptyText: { color: Colors.muted, fontSize: FontSize.base },
});
