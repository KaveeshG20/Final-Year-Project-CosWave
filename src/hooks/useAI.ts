import { useState, useCallback } from 'react';
import { aiService } from '../services/aiService';
import type { AIRecommendationResult, AIRecommendPayload } from '../types/ai.types';

export function useAIRecommend(userId?: string) {
  const [result, setResult] = useState<AIRecommendationResult | null>(null);
  const [history, setHistory] = useState<AIRecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);

  const recommend = useCallback(async (payload: AIRecommendPayload) => {
    if (!userId) throw new Error('Not authenticated');
    setLoading(true);
    try {
      const res = await aiService.recommend(userId, payload);
      setResult(res);
      setHistory(prev => [res, ...prev]);
      return res;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const loadHistory = useCallback(async () => {
    if (!userId) return;
    const h = await aiService.getHistory(userId);
    setHistory(h);
  }, [userId]);

  return { result, history, loading, recommend, loadHistory };
}
