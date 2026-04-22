import { useCallback, useEffect, useState } from 'react';
import { achievementService } from '../services/achievementService';
import type { AchievementSummary } from '../types/achievement.types';

export function useAchievements(username?: string) {
  const [data, setData] = useState<AchievementSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    try {
      const result = await achievementService.getByUsername(username);
      setData(result);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load achievements');
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
