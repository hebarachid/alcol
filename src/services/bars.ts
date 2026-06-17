import { supabase } from './supabase';
import { Bar, NearbyBar } from '../types';

export const barService = {
  // ── Upsert bar from Google Places result ───────────────────────────────────
  async upsertBar(bar: NearbyBar): Promise<Bar> {
    const { data, error } = await supabase
      .from('bars')
      .upsert(
        {
          id: bar.id,
          name: bar.name,
          address: bar.address,
          city: bar.city,
          latitude: bar.latitude,
          longitude: bar.longitude,
          rating: bar.rating,
          photo_url: bar.photo_url,
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ── Increment check-in count ────────────────────────────────────────────────
  async incrementCheckins(barId: string) {
    await supabase.rpc('increment_bar_checkins', { p_bar_id: barId });
  },

  // ── Get bar details with leaderboard ──────────────────────────────────────
  async getBar(barId: string) {
    const { data: bar, error } = await supabase
      .from('bars')
      .select('*')
      .eq('id', barId)
      .single();

    if (error) throw error;

    // Top visitors
    const { data: topVisitors } = await supabase
      .from('sessions')
      .select('user_id, user:users(id, username, display_name, avatar_url)')
      .eq('bar_id', barId)
      .eq('is_active', false)
      .order('ended_at', { ascending: false });

    // Recent sessions at this bar
    const { data: recentSessions } = await supabase
      .from('sessions')
      .select('*, user:users(*), drinks:session_drinks(*)')
      .eq('bar_id', barId)
      .eq('is_active', false)
      .order('ended_at', { ascending: false })
      .limit(10);

    return { bar, topVisitors: topVisitors || [], recentSessions: recentSessions || [] };
  },

  // ── Get trending bars (most check-ins last 7 days) ─────────────────────────
  async getTrendingBars(limit = 20) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('sessions')
      .select('bar_id, bar:bars(*)')
      .eq('is_active', false)
      .gte('ended_at', sevenDaysAgo);

    if (error) throw error;

    // Count check-ins per bar
    const countMap = new Map<string, { bar: Bar; count: number }>();
    (data || []).forEach((s: any) => {
      if (!s.bar) return;
      const existing = countMap.get(s.bar_id);
      if (existing) existing.count++;
      else countMap.set(s.bar_id, { bar: s.bar, count: 1 });
    });

    return Array.from(countMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map((entry) => ({ ...entry.bar, recent_checkins: entry.count }));
  },

  // ── Get global leaderboard (bars by total check-ins) ──────────────────────
  async getGlobalLeaderboard(limit = 50) {
    const { data, error } = await supabase
      .from('bars')
      .select('*')
      .order('checkin_count', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },
};
