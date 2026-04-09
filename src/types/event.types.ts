export interface CosEvent {
  _id: string;
  created_by: string;
  title: string;
  description: string;
  location: string;
  cover_image?: string;
  event_datetime: string;
  registration_deadline: string;
  created_at: string;
  // Computed
  registration_count?: number;
  is_registered?: boolean;
  organizer_name?: string;
}

export interface EventCreatePayload {
  title: string;
  description: string;
  location: string;
  cover_image?: string;
  event_datetime: string;
  registration_deadline: string;
}

export interface EventUpdatePayload extends Partial<EventCreatePayload> {}

export interface Registration {
  _id: string;
  event_id: string;
  user_id: string;
  status: 'registered' | 'cancelled';
  created_at: string;
}
