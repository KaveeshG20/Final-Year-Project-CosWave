import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProjectCRUD } from '../../hooks/useProjects';
import { useEvents } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import SectionWrapper from '../../components/layout/SectionWrapper';
import type { ProjectVisibility } from '../../types/project.types';

const projectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().min(1, 'Description is required').max(500),
  deadline: z.string().min(1, 'Deadline is required'),
  visibility: z.enum(['private', 'team', 'public']),
  target_event_id: z.string().optional(),
});

type ProjectForm = z.infer<typeof projectSchema>;

export default function NewProjectSection() {
  const user = useAuthStore((s) => s.user);
  const { create } = useProjectCRUD(user?._id);
  const { events } = useEvents();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [coverImage, setCoverImage] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
    defaultValues: { visibility: 'team' },
  });

  const onSubmit = async (data: ProjectForm) => {
    setSaving(true);
    try {
      const project = await create({
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        visibility: data.visibility as ProjectVisibility,
        cover_image: coverImage || undefined,
        target_event_id: data.target_event_id || undefined,
      });
      addToast('Project created!', 'success');
      navigate(`/projects/${project._id}`);
    } catch {
      addToast('Failed to create project', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">New Project</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Create Project</h1>
          <p className="text-white/50">Create a cosplay build project and track progress</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <ImageUpload label="Cover Image (optional)" value={coverImage} onChange={setCoverImage} />
          <Input label="Project Title" placeholder="Naruto Sage Mode Build" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" placeholder="Describe the project goals, characters involved..." error={errors.description?.message} {...register('description')} />
          <Input label="Deadline" type="date" error={errors.deadline?.message} {...register('deadline')} />

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Visibility</label>
            <select
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
              {...register('visibility')}
            >
              <option value="private">Private - Only you</option>
              <option value="team">Team - Project members</option>
              <option value="public">Public - Everyone</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Target Event (optional)</label>
            <select
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
              {...register('target_event_id')}
            >
              <option value="">None - No target event</option>
              {events.map((e) => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" loading={saving}>Create Project</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/projects')}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
