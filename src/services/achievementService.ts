import api from '../lib/axios';
import type { AchievementSummary } from '../types/achievement.types';

export const achievementService = {
  async getMine(): Promise<AchievementSummary> {
    const response = await api.get('/achievements/me');
    return response.data.data;
  },

  async getByUsername(username: string): Promise<AchievementSummary> {
    const response = await api.get(`/achievements/user/${username}`);
    return response.data.data;
  },
};
