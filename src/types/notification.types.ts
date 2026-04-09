export type NotificationType =
  | 'task_assigned'
  | 'task_due'
  | 'task_overdue'
  | 'project_deadline'
  | 'event_deadline'
  | 'invited';

export interface NotificationPayload {
  task_id?: string;
  project_id?: string;
  event_id?: string;
  message?: string;
  title?: string;
  due_date?: string;
  deadline?: string;
  event_datetime?: string;
  registration_deadline?: string;
}

export interface Notification {
  _id: string;
  user_id: string;
  type: NotificationType;
  payload: NotificationPayload;
  read_at: string | null;
  created_at: string;
}
