import { useState, useEffect, useCallback } from 'react';
import { portfolioService } from '../services/portfolioService';
import type { PortfolioItem, PortfolioCreatePayload, PortfolioUpdatePayload, PortfolioFilters } from '../types/portfolio.types';

export function usePortfolioFeed(filters?: PortfolioFilters) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await portfolioService.getAll(filters);
      setItems(res.items);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [filters?.category, filters?.tag, filters?.search]);

  useEffect(() => { fetch(); }, [fetch]);

  return { items, loading, refetch: fetch };
}

export function usePortfolioItem(id?: string) {
  const [item, setItem] = useState<PortfolioItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    portfolioService.getById(id).then(setItem).finally(() => setLoading(false));
  }, [id]);

  return { item, loading };
}

export function usePortfolioCRUD(userId?: string) {
  const create = async (payload: PortfolioCreatePayload) => {
    if (!userId) throw new Error('Not authenticated');
    return portfolioService.create(userId, payload);
  };

  const update = async (id: string, payload: PortfolioUpdatePayload) => {
    if (!userId) throw new Error('Not authenticated');
    return portfolioService.update(id, userId, payload);
  };

  const remove = async (id: string) => {
    if (!userId) throw new Error('Not authenticated');
    return portfolioService.delete(id, userId);
  };

  return { create, update, remove };
}
