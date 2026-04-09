import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEvent, useEventCRUD } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import Spinner from '../../components/ui/Spinner';
import SectionWrapper from '../../components/layout/SectionWrapper';

const eventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  event_datetime: z.string().min(1, 'Date is required'),
  registration_deadline: z.string().min(1, 'Registration deadline is required'),
  location: z.string().min(1, 'Location is required'),
});

type EventForm = z.infer<typeof eventSchema>;

export default function EditEventSection() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const { event, loading: eventLoading } = useEvent(id, user?._id);
  const { update } = useEventCRUD();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [coverImage, setCoverImage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset } = useForm<EventForm>({
    resolver: zodResolver(eventSchema),
  });

  useEffect(() => {
    if (event) {
      reset({
        title: event.title,
        description: event.description,
        event_datetime: event.event_datetime.slice(0, 16),
        registration_deadline: event.registration_deadline.slice(0, 16),
        location: event.location,
      });
      setCoverImage(event.cover_image || '');
    }
  }, [event, reset]);

  if (eventLoading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (!event) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/50">Event not found</p>
          <Button variant="ghost" onClick={() => navigate('/events')}>Back to Events</Button>
        </div>
      </SectionWrapper>
    );
  }

  if (user?.role !== 'admin' && user?._id !== event.created_by) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/50">You don't have permission to edit this event</p>
          <Button variant="ghost" onClick={() => navigate(`/events/${id}`)}>Go Back</Button>
        </div>
      </SectionWrapper>
    );
  }

  const onSubmit = async (data: EventForm) => {
    if (!id) return;
    setSaving(true);
    try {
      await update(id, {
        title: data.title,
        description: data.description,
        event_datetime: data.event_datetime,
        registration_deadline: data.registration_deadline,
        location: data.location,
        cover_image: coverImage || undefined,
      });
      addToast('Event updated!', 'success');
      navigate(`/events/${id}`);
    } catch {
      addToast('Failed to update event', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Edit Event</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Update Event</h1>
          <p className="text-white/50">Update event details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <ImageUpload label="Cover Image" value={coverImage} onChange={setCoverImage} />
          <Input label="Event Title" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" error={errors.description?.message} {...register('description')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Event Date & Time" type="datetime-local" error={errors.event_datetime?.message} {...register('event_datetime')} />
            <Input label="Registration Deadline" type="datetime-local" error={errors.registration_deadline?.message} {...register('registration_deadline')} />
          </div>
          <Input label="Location" error={errors.location?.message} {...register('location')} />

          <div className="flex gap-4 pt-4 border-t border-white/[0.06]">
            <Button type="submit" loading={saving}>Save Changes</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(`/events/${id}`)}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
