export type ProjectVisibility = 'private' | 'team' | 'public';
export type MemberRole = 'owner' | 'member' | 'viewer';

export interface Project {
  _id: string;
  owner_id: string;
  title: string;
  description: string;
  deadline: string;
  target_event_id?: string;
  visibility: ProjectVisibility;
  cover_image?: string;
  created_at: string;
  updated_at: string;
  // Computed fields
  owner_name?: string;
  member_count?: number;
  is_member?: boolean;
  my_role?: MemberRole | null;
  task_stats?: TaskStats;
}

export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  progress: number; // 0-100
}

export interface ProjectMember {
  _id: string;
  project_id: string;
  user_id: string;
  role: MemberRole;
  joined_at: string;
  // Joined
  display_name?: string;
  avatar_url?: string;
  email?: string;
}

export interface ProjectCreatePayload {
  title: string;
  description: string;
  deadline: string;
  target_event_id?: string;
  visibility: ProjectVisibility;
  cover_image?: string;
}

export interface ProjectUpdatePayload extends Partial<ProjectCreatePayload> {}

export interface InvitePayload {
  email: string;
  role?: MemberRole;
}
