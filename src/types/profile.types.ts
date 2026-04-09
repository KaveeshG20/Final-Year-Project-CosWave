export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type Visibility = 'public' | 'private';

export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  deviantart?: string;
  youtube?: string;
  website?: string;
}

export interface Profile {
  _id: string;
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  skills: string[];
  experience_level: ExperienceLevel;
  social_links: SocialLinks;
  avatar_url: string;
  visibility: Visibility;
  updated_at: string;
}

export interface ProfileUpdatePayload {
  display_name?: string;
  bio?: string;
  skills?: string[];
  experience_level?: ExperienceLevel;
  social_links?: SocialLinks;
  visibility?: Visibility;
}
