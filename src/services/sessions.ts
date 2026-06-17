import { supabase } from './supabase';
import { Session, SessionDrink, DrinkOption } from '../types';
import { generateId } from '../utils';

export const sessionService = {
  // ── Start a session ────────────────────────────────────────────────────────
  async startSession(userId: string, barId: string): Promise<Session> {
    const { data, error } = await supabase
      .from('sessions')
      .insert({
        user_id: userId,
        bar_id: barId,
        total_drinks: 0,
        total_units: 0,
        duration_seconds: 0,
        photos: [],
        is_active: true,
        started_at: new Date().toISOString(),
      })
      .select(`
        *,
        bar:bars(*),
        user:users(*)
      `)
      .single();

    if (error) throw error;

    // Award XP for starting session
    await supabase.rpc('add_xp', { user_id: userId, amount: 10 });

    return { ...data, drinks: [], has_cheered: false, cheers_count: 0, comments_count: 0 };
  },

  // ── Add a drink to active session ─────────────────────────────────────────
  async addDrink(
    sessionId: string,
    userId: string,
    drink: DrinkOption
  ): Promise<SessionDrink> {
    const drinkEntry: SessionDrink = {
      id: generateId(),
      drink_type: drink.type,
      emoji: drink.emoji,
      name: drink.name,
      units: drink.units,
      logged_at: new Date().toISOString(),
    };

    const { error: drinkError } = await supabase
      .from('session_drinks')
      .insert({ ...drinkEntry, session_id: sessionId });

    if (drinkError) throw drinkError;

    // Update session totals
    const { error: updateError } = await supabase.rpc('increment_session_drinks', {
      p_session_id: sessionId,
      p_units: drink.units,
    });

    if (updateError) throw updateError;

    // Award XP
    await supabase.rpc('add_xp', { user_id: userId, amount: 2 });

    return drinkEntry;
  },

  // ── End session ────────────────────────────────────────────────────────────
  async endSession(
    sessionId: string,
    userId: string,
    durationSeconds: number,
    caption?: string,
    photoUrls?: string[]
  ): Promise<Session> {
    const { data, error } = await supabase
      .from('sessions')
      .update({
        is_active: false,
        ended_at: new Date().toISOString(),
        duration_seconds: durationSeconds,
        caption: caption || null,
        photos: photoUrls || [],
      })
      .eq('id', sessionId)
      .select(`
        *,
        bar:bars(*),
        user:users(*),
        drinks:session_drinks(*)
      `)
      .single();

    if (error) throw error;

    // Award bonus XP
    if (caption) await supabase.rpc('add_xp', { user_id: userId, amount: 5 });
    if (photoUrls?.length) await supabase.rpc('add_xp', { user_id: userId, amount: 15 });

    // Check and award badges
    await supabase.rpc('check_badges', { p_user_id: userId });

    return { ...data, has_cheered: false };
  },

  // ── Get feed (people I follow) ─────────────────────────────────────────────
  async getFeed(userId: string, page = 0, perPage = 20): Promise<Session[]> {
    const from = page * perPage;
    const to = from + perPage - 1;

    // Resolve list of users the current user is following, then query sessions
    const { data: followingData, error: followingError } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId);

    if (followingError) throw followingError;

    const followingIds = (followingData || []).map((f: any) => f.following_id);

    const { data, error } = await supabase
      .from('sessions')
      .select(`
        *,
        bar:bars(*),
        user:users(*),
        drinks:session_drinks(*),
        cheers_count:cheers(count),
        comments_count:comments(count),
        has_cheered:cheers!inner(user_id)
      `)
      .eq('is_active', false)
      .in('user_id', followingIds.length ? followingIds : ['__none__'])
      .order('ended_at', { ascending: false })
      .range(from, to);

    if (error) throw error;
    return (data || []).map((s: any) => ({
      ...s,
      cheers_count: s.cheers_count?.[0]?.count ?? 0,
      comments_count: s.comments_count?.[0]?.count ?? 0,
      has_cheered: s.has_cheered?.some((c: any) => c.user_id === userId) ?? false,
    }));
  },

  // ── Get a single session ───────────────────────────────────────────────────
  async getSession(sessionId: string, currentUserId: string): Promise<Session> {
    const { data, error } = await supabase
      .from('sessions')
      .select(`
        *,
        bar:bars(*),
        user:users(*),
        drinks:session_drinks(*)
      `)
      .eq('id', sessionId)
      .single();

    if (error) throw error;

    const [{ count: cheers }, { count: comments }, { data: cheered }] =
      await Promise.all([
        supabase.from('cheers').select('*', { count: 'exact', head: true }).eq('session_id', sessionId),
        supabase.from('comments').select('*', { count: 'exact', head: true }).eq('session_id', sessionId),
        supabase.from('cheers').select('user_id').eq('session_id', sessionId).eq('user_id', currentUserId).single(),
      ]);

    return {
      ...data,
      cheers_count: cheers ?? 0,
      comments_count: comments ?? 0,
      has_cheered: !!cheered,
    };
  },

  // ── Toggle cheers ──────────────────────────────────────────────────────────
  async toggleCheers(sessionId: string, userId: string): Promise<boolean> {
    const { data: existing } = await supabase
      .from('cheers')
      .select('user_id')
      .eq('session_id', sessionId)
      .eq('user_id', userId)
      .single();

    if (existing) {
      await supabase.from('cheers').delete().eq('session_id', sessionId).eq('user_id', userId);
      return false;
    } else {
      await supabase.from('cheers').insert({ session_id: sessionId, user_id: userId });
      await supabase.rpc('add_xp', { user_id: userId, amount: 1 });
      return true;
    }
  },

  // ── Get comments ──────────────────────────────────────────────────────────
  async getComments(sessionId: string) {
    const { data, error } = await supabase
      .from('comments')
      .select(`*, user:users(id, username, display_name, avatar_url)`)
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // ── Post comment ──────────────────────────────────────────────────────────
  async postComment(sessionId: string, userId: string, content: string) {
    const { data, error } = await supabase
      .from('comments')
      .insert({ session_id: sessionId, user_id: userId, content })
      .select(`*, user:users(id, username, display_name, avatar_url)`)
      .single();

    if (error) throw error;
    await supabase.rpc('add_xp', { user_id: userId, amount: 2 });
    return data;
  },

  // ── Get user sessions ─────────────────────────────────────────────────────
  async getUserSessions(profileUserId: string, currentUserId: string, page = 0) {
    const { data, error } = await supabase
      .from('sessions')
      .select(`*, bar:bars(*), drinks:session_drinks(*)`)
      .eq('user_id', profileUserId)
      .eq('is_active', false)
      .order('ended_at', { ascending: false })
      .range(page * 20, page * 20 + 19);

    if (error) throw error;
    return data || [];
  },

  // ── Upload session photo ───────────────────────────────────────────────────
  async uploadPhoto(sessionId: string, userId: string, uri: string): Promise<string> {
    const fileName = `${userId}/${sessionId}/${Date.now()}.jpg`;
    const formData = new FormData();
    formData.append('file', { uri, name: fileName, type: 'image/jpeg' } as any);

    const { data, error } = await supabase.storage
      .from('session-photos')
      .upload(fileName, formData, { contentType: 'image/jpeg', upsert: false });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('session-photos')
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  },
};
