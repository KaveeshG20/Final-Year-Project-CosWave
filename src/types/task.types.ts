export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  _id: string;
  project_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  due_date: string;
  assigned_to?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Joined
  assignee_name?: string;
  assignee_avatar?: string;
}

export interface TaskCreatePayload {
  title: string;
  description: string;
  due_date: string;
  status?: TaskStatus;
  assigned_to?: string;
}

export interface TaskUpdatePayload extends Partial<TaskCreatePayload> {
  status?: TaskStatus;
}
