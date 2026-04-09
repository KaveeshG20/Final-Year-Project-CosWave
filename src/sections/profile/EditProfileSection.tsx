import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMyProfile } from '../../hooks/useProfile';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Avatar from '../../components/ui/Avatar';
import type { ExperienceLevel, Visibility } from '../../types/profile.types';

const profileSchema = z.object({
  display_name: z.string().min(1, 'Display name required'),
  bio: z.string().max(300, 'Bio must be 300 characters or less'),
  skills: z.string(),
  experience_level: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  visibility: z.enum(['public', 'private']),
  instagram: z.string().optional(),
  twitter: z.string().optional(),
  deviantart: z.string().optional(),
  youtube: z.string().optional(),
  website: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function EditProfileSection() {
  const user = useAuthStore((s) => s.user);
  const { profile, loading, updateProfile } = useMyProfile(user?._id);
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: profile
      ? {
          display_name: profile.display_name,
          bio: profile.bio,
          skills: profile.skills.join(', '),
          experience_level: profile.experience_level,
          visibility: profile.visibility,
          instagram: profile.social_links?.instagram || '',
          twitter: profile.social_links?.twitter || '',
          deviantart: profile.social_links?.deviantart || '',
          youtube: profile.social_links?.youtube || '',
          website: profile.social_links?.website || '',
        }
      : undefined,
  });

  if (loading) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex items-center justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true);
    try {
      await updateProfile({
        display_name: data.display_name,
        bio: data.bio,
        skills: data.skills.split(',').map((s) => s.trim()).filter(Boolean),
        experience_level: data.experience_level as ExperienceLevel,
        visibility: data.visibility as Visibility,
        social_links: {
          instagram: data.instagram || undefined,
          twitter: data.twitter || undefined,
          deviantart: data.deviantart || undefined,
          youtube: data.youtube || undefined,
          website: data.website || undefined,
        },
      });
      addToast('Profile updated!', 'success');
      navigate(`/profile/${profile?.username}`);
    } catch {
      addToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        {/* Centered Header */}
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4 text-center">Settings</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Edit Profile</h1>
          <p className="text-white/50">Update your creator profile</p>
        </div>

        {profile && (
          <div className="flex items-center gap-4 mb-8 p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <Avatar src={profile.avatar_url} alt={profile.display_name} size="lg" />
            <div>
              <p className="font-display font-bold">{profile.display_name}</p>
              <p className="text-white/50 text-sm font-mono">@{profile.username}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input label="Display Name" error={errors.display_name?.message} {...register('display_name')} />
          <Textarea label="Bio" error={errors.bio?.message} {...register('bio')} />
          <Input label="Skills (comma separated)" placeholder="sewing, foam crafting, painting" {...register('skills')} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Experience Level</label>
              <select
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                {...register('experience_level')}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Visibility</label>
              <select
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                {...register('visibility')}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>

          <div className="border-t border-white/[0.06] pt-6 mt-6">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-4">Social Links</h3>
            <div className="space-y-4">
              <Input label="Instagram" placeholder="https://instagram.com/..." {...register('instagram')} />
              <Input label="Twitter" placeholder="https://twitter.com/..." {...register('twitter')} />
              <Input label="DeviantArt" placeholder="https://deviantart.com/..." {...register('deviantart')} />
              <Input label="YouTube" placeholder="https://youtube.com/..." {...register('youtube')} />
              <Input label="Website" placeholder="https://..." {...register('website')} />
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/[0.06]">
            <Button type="submit" loading={saving}>Save Changes</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
