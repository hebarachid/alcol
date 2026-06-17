import { supabase } from './supabase';
import { User, UserStats, WeeklyStats } from '../types';
import { subDays, startOfDay, format } from 'date-fns';

export const userService = {
  // ── Create profile ───────────────────────────────────────────────────────
  async createProfile(userId: string, email: string | null, username: string, display_name: string) {
    const { error } = await supabase.from('users').insert({
      id: userId,
      email,
      username: username.toLowerCase(),
      display_name,
      level: 1,
      xp: 0,
    });
    if (error) throw error;
  },

  // ── Get profile ────────────────────────────────────────────────────────────
  async getProfile(userId: string): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;

    const [
      { count: followers },
      { count: following },
      { count: sessions },
    ] = await Promise.all([
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
      supabase.from('sessions').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('is_active', false),
    ]);

    return {
      ...data,
      followers_count: followers ?? 0,
      following_count: following ?? 0,
      sessions_count: sessions ?? 0,
      total_units: 0, // computed below in getStats
    };
  },

  // ── Update profile ─────────────────────────────────────────────────────────
  async updateProfile(userId: string, updates: Partial<Pick<User, 'display_name' | 'bio' | 'city' | 'avatar_url'>>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ── Upload avatar ──────────────────────────────────────────────────────────
  async uploadAvatar(userId: string, uri: string): Promise<string> {
    const fileName = `${userId}/avatar.jpg`;
    const formData = new FormData();
    formData.append('file', { uri, name: 'avatar.jpg', type: 'image/jpeg' } as any);

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, formData, { contentType: 'image/jpeg', upsert: true });

    if (error) throw error;

    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(data.path);
    await userService.updateProfile(userId, { avatar_url: urlData.publicUrl });
    return urlData.publicUrl;
  },

  // ── Follow / unfollow ──────────────────────────────────────────────────────
  async toggleFollow(followerId: string, followingId: string): Promise<boolean> {
    const { data: existing } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();

    if (existing) {
      await supabase.from('follows').delete()
        .eq('follower_id', followerId)
        .eq('following_id', followingId);
      return false;
    } else {
      await supabase.from('follows').insert({ follower_id: followerId, following_id: followingId });
      return true;
    }
  },

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const { data } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();
    return !!data;
  },

  // ── Get user stats ─────────────────────────────────────────────────────────
  async getStats(userId: string): Promise<UserStats> {
    // Last 7 days
    const sevenDaysAgo = startOfDay(subDays(new Date(), 6)).toISOString();

    const [
      { data: sessions },
      { data: weekSessions },
      { count: bars },
      { count: cheers },
      { data: rankData },
    ] = await Promise.all([
      supabase.from('sessions')
        .select('total_units, total_drinks, duration_seconds, bar_id, ended_at')
        .eq('user_id', userId).eq('is_active', false),
      supabase.from('sessions')
        .select('total_units, total_drinks, ended_at')
        .eq('user_id', userId).eq('is_active', false)
        .gte('ended_at', sevenDaysAgo),
      supabase.from('sessions')
        .select('bar_id', { count: 'exact' })
        .eq('user_id', userId).eq('is_active', false),
      supabase.from('cheers')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId),
      supabase.from('users')
        .select('id')
        .gt('xp', supabase.from('users').select('xp').eq('id', userId).maybeSingle())
        .limit(1000),
    ]);

    const totalUnits = sessions?.reduce((s, r) => s + (r.total_units || 0), 0) ?? 0;
    const totalDrinks = sessions?.reduce((s, r) => s + (r.total_drinks || 0), 0) ?? 0;
    const longest = sessions?.reduce((m, r) => Math.max(m, r.duration_seconds || 0), 0) ?? 0;

    // Build weekly array
    const weekly: WeeklyStats[] = Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), 6 - i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const daySessions = weekSessions?.filter((s) =>
        s.ended_at?.startsWith(dateStr)
      ) || [];
      return {
        day: format(d, 'EEE'),
        date: dateStr,
        units: daySessions.reduce((s, r) => s + (r.total_units || 0), 0),
        drinks: daySessions.reduce((s, r) => s + (r.total_drinks || 0), 0),
        sessions: daySessions.length,
      };
    });

    return {
      sessions_count: sessions?.length ?? 0,
      total_units: totalUnits,
      total_drinks: totalDrinks,
      bars_visited: bars ?? 0,
      cheers_given: cheers ?? 0,
      night_streak: 0, // computed separately
      longest_session_seconds: longest,
      favourite_bar: null,
      favourite_drink: null,
      global_rank: (rankData?.length ?? 0) + 1,
      weekly,
    };
  },

  // ── Search users ───────────────────────────────────────────────────────────
  async searchUsers(query: string, limit = 20) {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, display_name, avatar_url, level')
      .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // ── Get followers/following ───────────────────────────────────────────────
  async getFollowers(userId: string) {
    const { data, error } = await supabase
      .from('follows')
      .select('follower:users!follower_id(id, username, display_name, avatar_url, level)')
      .eq('following_id', userId);

    if (error) throw error;
    return (data || []).map((r: any) => r.follower);
  },

  async getFollowing(userId: string) {
    const { data, error } = await supabase
      .from('follows')
      .select('following:users!following_id(id, username, display_name, avatar_url, level)')
      .eq('follower_id', userId);

    if (error) throw error;
    return (data || []).map((r: any) => r.following);
  },

  // ── Get badges ─────────────────────────────────────────────────────────────
  async getBadges(userId: string) {
    const { data, error } = await supabase
      .from('badges')
      .select('*')
      .eq('user_id', userId)
      .order('earned_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },
};
