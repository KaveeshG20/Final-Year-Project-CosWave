export interface AIRecommendation {
  rank: number;
  category: 'material' | 'tool' | 'technique' | 'alternative';
  name: string;
  explanation: string;
  steps?: string[];
  score: number;
  image_url?: string;
  image_query?: string;
  estimated_cost?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  pro_tip?: string;
}

export interface AIRecommendationResult {
  _id: string;
  user_id: string;
  input_text: string;
  input_image_url?: string;
  output: AIRecommendation[];
  created_at: string;
}

export interface AIRecommendPayload {
  input_text: string;
  input_image_url?: string;
}
