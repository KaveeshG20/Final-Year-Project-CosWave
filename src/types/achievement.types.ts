export interface BadgeProgress {
  _id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  criteria_key: string;
  criteria_value: number;
  progress_value: number;
  progress_ratio: number;
  is_earned: boolean;
}

export interface AchievementSummary {
  earned_count: number;
  total_count: number;
  total_points: number;
  metrics: Record<string, number>;
  badges: BadgeProgress[];
  new_badges: number;
}
