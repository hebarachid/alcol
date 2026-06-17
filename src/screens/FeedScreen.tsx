import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import { useFeed } from '../../hooks/useFeed';
import { FeedCard } from '../../components/FeedCard';
import { Colors, FontSize, Spacing, Radius } from '../../theme';

export default function FeedScreen() {
  const user = useAuthStore((s) => s.user);
  const { sessions, isLoading, isRefreshing, hasMore, loadFeed, refresh, loadMore, toggleCheers } =
    useFeed();

  useEffect(() => {
    loadFeed(true);
  }, []);

  if (!user) return null;

  const renderHeader = () => (
    <View>
      {/* Stories */}
      <FlatList
        data={[{ id: 'add', name: 'Your Story', avatar: null }, ...([] as any[])]}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.storiesContent}
        style={styles.storiesList}
        renderItem={({ item, index }) => (
          <TouchableOpacity style={styles.story}>
            <View
              style={[
                styles.storyRing,
                index === 0 && styles.storyRingAdd,
              ]}
            >
              {item.avatar ? (
                <Image source={{ uri: item.avatar }} style={styles.storyAvatar} />
              ) : (
                <View style={[styles.storyAvatar, styles.storyAvatarFallback]}>
                  <Text style={styles.storyEmoji}>{index === 0 ? '+' : '🧑'}</Text>
                </View>
              )}
            </View>
            <Text style={styles.storyName} numberOfLines={1}>
              {index === 0 ? 'Your Story' : item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
      {sessions.length === 0 && !isLoading && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🍺</Text>
          <Text style={styles.emptyTitle}>Your feed is thirsty</Text>
          <Text style={styles.emptyBody}>
            Follow people to see their sessions here, or go out and start one yourself.
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* App bar */}
      <View style={styles.appBar}>
        <Text style={styles.logo}>ALCOL</Text>
        <View style={styles.appBarActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>✉️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <FeedCard
            session={item}
            onCheers={toggleCheers}
            currentUserId={user.id}
          />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={Colors.teal}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          hasMore && isLoading ? (
            <ActivityIndicator color={Colors.teal} style={{ padding: 20 }} />
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    letterSpacing: 4,
    color: Colors.brassLight,
  },
  appBarActions: { flexDirection: 'row', gap: 4 },
  iconBtn: { padding: 8 },
  iconBtnText: { fontSize: 20 },

  storiesList: { marginBottom: 8 },
  storiesContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: 14,
  },
  story: { alignItems: 'center', gap: 5, width: 60 },
  storyRing: {
    padding: 2,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.teal,
  },
  storyRingAdd: { borderColor: Colors.border, borderStyle: 'dashed' },
  storyAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.surfaceUp,
  },
  storyAvatarFallback: { alignItems: 'center', justifyContent: 'center' },
  storyEmoji: { fontSize: 22, color: Colors.muted },
  storyName: {
    color: Colors.muted,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },

  list: { paddingHorizontal: Spacing.lg, paddingBottom: 100 },

  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 26,
    color: Colors.cream,
    letterSpacing: 1,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyBody: {
    color: Colors.muted,
    fontSize: FontSize.base,
    textAlign: 'center',
    lineHeight: 22,
  },
});
