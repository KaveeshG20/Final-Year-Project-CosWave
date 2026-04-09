export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export type SortOrder = 'asc' | 'desc';

export interface SelectOption {
  label: string;
  value: string;
}

export interface TabItem {
  key: string;
  label: string;
}
