import { useState, useEffect, useCallback } from 'react';
import { profileService } from '../services/profileService';
import type { Profile, ProfileUpdatePayload } from '../types/profile.types';

export function useProfile(username?: string) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    try {
      const data = await profileService.getByUsername(username);
      setProfile(data);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  return { profile, loading, error, refetch: fetchProfile };
}

export function useMyProfile(userId?: string) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await profileService.getByUserId(userId);
      setProfile(data);
    } catch {
      // Profile may not exist yet
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const updateProfile = async (payload: ProfileUpdatePayload) => {
    if (!userId) return;
    const updated = await profileService.update(userId, payload);
    setProfile(updated);
    return updated;
  };

  return { profile, loading, updateProfile, refetch: fetchProfile };
}
