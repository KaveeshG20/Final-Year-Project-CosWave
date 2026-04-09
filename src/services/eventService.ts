import type { CosEvent, EventCreatePayload, EventUpdatePayload, Registration } from '../types/event.types';
import api from '../lib/axios';

export const eventService = {
  async getAll(): Promise<CosEvent[]> {
    const response = await api.get('/events');
    return response.data.data;
  },

  async getById(id: string, _userId?: string): Promise<CosEvent> {
    const response = await api.get(`/events/${id}`);
    return response.data.data;
  },

  async create(_userId: string, payload: EventCreatePayload): Promise<CosEvent> {
    const response = await api.post('/events', payload);
    return response.data.data;
  },

  async update(id: string, payload: EventUpdatePayload): Promise<CosEvent> {
    const response = await api.put(`/events/${id}`, payload);
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/events/${id}`);
  },

  async rsvp(eventId: string, _userId: string): Promise<Registration> {
    const response = await api.post(`/events/${eventId}/rsvp`);
    return response.data.data;
  },

  async cancelRsvp(eventId: string, _userId: string): Promise<void> {
    await api.delete(`/events/${eventId}/rsvp`);
  },
};
