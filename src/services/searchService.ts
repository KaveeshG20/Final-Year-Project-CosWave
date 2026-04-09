import type { SearchResult, SearchFilters } from '../types/search.types';
import api from '../lib/axios';

export const searchService = {
  async search(query: string, filters?: SearchFilters): Promise<SearchResult[]> {
    const params: Record<string, string> = { q: query };
    if (filters?.type && filters.type !== 'all') {
      params.type = filters.type;
    }
    if (filters?.category) {
      params.category = filters.category;
    }
    if (filters?.tags && filters.tags.length > 0) {
      params.tags = filters.tags.join(',');
    }
    const response = await api.get('/search', { params });
    return response.data.data;
  },
};
