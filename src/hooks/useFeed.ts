import { useState, useCallback } from 'react';
import { Session } from '../types';
import { sessionService } from '../services/sessions';
import { useAuthStore } from '../store/authStore';

export function useFeed() {
  const user = useAuthStore((s) => s.user);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(
    async (reset = false) => {
      if (!user) return;
      if (isLoading) return;

      const nextPage = reset ? 0 : page;
      setIsLoading(true);
      setError(null);

      try {
        const data = await sessionService.getFeed(user.id, nextPage);
        if (reset) {
          setSessions(data);
        } else {
          setSessions((prev) => [...prev, ...data]);
        }
        setHasMore(data.length === 20);
        setPage(reset ? 1 : nextPage + 1);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    },
    [user, page, isLoading]
  );

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadFeed(true);
    setIsRefreshing(false);
  }, [loadFeed]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) loadFeed();
  }, [isLoading, hasMore, loadFeed]);

  const toggleCheers = useCallback(
    async (sessionId: string) => {
      if (!user) return;
      const newState = await sessionService.toggleCheers(sessionId, user.id);
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                has_cheered: newState,
                cheers_count: newState ? s.cheers_count + 1 : s.cheers_count - 1,
              }
            : s
        )
      );
    },
    [user]
  );

  return {
    sessions,
    isLoading,
    isRefreshing,
    hasMore,
    error,
    loadFeed,
    refresh,
    loadMore,
    toggleCheers,
  };
}
