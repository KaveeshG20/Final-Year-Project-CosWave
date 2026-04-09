import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEventCRUD } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import SectionWrapper from '../../components/layout/SectionWrapper';

const eventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  event_datetime: z.string().min(1, 'Date is required'),
  registration_deadline: z.string().min(1, 'Registration deadline is required'),
  location: z.string().min(1, 'Location is required'),
});

type EventForm = z.infer<typeof eventSchema>;

export default function NewEventSection() {
  const user = useAuthStore((s) => s.user);
  const { create } = useEventCRUD();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [coverImage, setCoverImage] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<EventForm>({
    resolver: zodResolver(eventSchema),
  });

  const onSubmit = async (data: EventForm) => {
    if (!user) return;
    setSaving(true);
    try {
      const event = await create(user._id, {
        title: data.title,
        description: data.description,
        event_datetime: data.event_datetime,
        registration_deadline: data.registration_deadline,
        location: data.location,
        cover_image: coverImage || undefined,
      });
      addToast('Event created!', 'success');
      navigate(`/events/${event._id}`);
    } catch {
      addToast('Failed to create event', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">New Event</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Create Event</h1>
          <p className="text-white/50">Organize a cosplay event for the community</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <ImageUpload label="Cover Image" value={coverImage} onChange={setCoverImage} />
          <Input label="Event Title" placeholder="Lanka Comic Con 2025" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" placeholder="Describe the event, activities, what to bring..." error={errors.description?.message} {...register('description')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Event Date & Time" type="datetime-local" error={errors.event_datetime?.message} {...register('event_datetime')} />
            <Input label="Registration Deadline" type="datetime-local" error={errors.registration_deadline?.message} {...register('registration_deadline')} />
          </div>
          <Input label="Location" placeholder="BMICH, Colombo" error={errors.location?.message} {...register('location')} />

          <div className="flex gap-4 pt-4 border-t border-white/[0.06]">
            <Button type="submit" loading={saving}>Create Event</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/events')}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
