import { useState, useEffect, useCallback } from 'react';
import { eventService } from '../services/eventService';
import type { CosEvent, EventCreatePayload } from '../types/event.types';

export function useEvents() {
  const [events, setEvents] = useState<CosEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventService.getAll();
      setEvents(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { events, loading, refetch: fetch };
}

export function useEvent(id?: string, userId?: string) {
  const [event, setEvent] = useState<CosEvent | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await eventService.getById(id, userId);
      setEvent(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [id, userId]);

  useEffect(() => { fetch(); }, [fetch]);

  const rsvp = async () => {
    if (!id || !userId) return;
    await eventService.rsvp(id, userId);
    await fetch();
  };

  const cancelRsvp = async () => {
    if (!id || !userId) return;
    await eventService.cancelRsvp(id, userId);
    await fetch();
  };

  return { event, loading, refetch: fetch, rsvp, cancelRsvp };
}

export function useEventCRUD() {
  const create = async (userId: string, payload: EventCreatePayload) => {
    return eventService.create(userId, payload);
  };

  const update = async (id: string, payload: Partial<EventCreatePayload>) => {
    return eventService.update(id, payload);
  };

  const remove = async (id: string) => {
    return eventService.delete(id);
  };

  return { create, update, remove };
}
