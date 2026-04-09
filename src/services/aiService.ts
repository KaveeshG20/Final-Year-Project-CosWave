import type { AIRecommendationResult, AIRecommendPayload } from '../types/ai.types';
import api from '../lib/axios';

export const aiService = {
  async recommend(_userId: string, payload: AIRecommendPayload): Promise<AIRecommendationResult> {
    const response = await api.post('/ai/recommend', { input_text: payload.input_text, input_image_url: payload.input_image_url });
    return response.data.data;
  },

  async getHistory(_userId: string): Promise<AIRecommendationResult[]> {
    const response = await api.get('/ai/history');
    return response.data.data;
  },
};
