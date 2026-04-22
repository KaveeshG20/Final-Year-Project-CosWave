export type PortfolioCategory = 'costume' | 'prop' | 'makeup' | 'photography' | 'mixed';

export interface PortfolioItem {
  _id: string;
  user_id: string;
  title: string;
  description: string;
  category: PortfolioCategory;
  tags: string[];
  images: string[];
  visibility: 'public' | 'private';
  created_at: string;
  updated_at: string;
  // Joined fields
  author_name?: string;
  author_avatar?: string;
  author_username?: string;
  like_count?: number;
  is_liked?: boolean;
}

export interface PortfolioCreatePayload {
  title: string;
  description: string;
  category: PortfolioCategory;
  tags: string[];
  images: string[];
  visibility: 'public' | 'private';
}

export interface PortfolioUpdatePayload extends Partial<PortfolioCreatePayload> {}

export interface PortfolioFilters {
  category?: PortfolioCategory;
  tag?: string;
  search?: string;
}
