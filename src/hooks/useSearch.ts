import { useState } from 'react';
import { searchService } from '../services/searchService';
import type { SearchResult, SearchFilters } from '../types/search.types';

export function useSearch() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  const search = async (q: string, filters?: SearchFilters) => {
    setQuery(q);
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const data = await searchService.search(q, filters);
      setResults(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  return { results, loading, query, search };
}
