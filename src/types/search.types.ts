export interface SearchResult {
  type: 'user' | 'portfolio';
  id: string;
  title: string;
  subtitle: string;
  image?: string;
  link: string;
}

export interface SearchFilters {
  type?: 'user' | 'portfolio' | 'all';
  category?: string;
  tags?: string[];
}
