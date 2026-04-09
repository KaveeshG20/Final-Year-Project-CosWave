import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProject, useProjectCRUD } from '../../hooks/useProjects';
import { useEvents } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import Spinner from '../../components/ui/Spinner';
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

export default function EditProjectSection() {
  const { id } = useParams<{ id: string }>();
  const { project, loading: projectLoading } = useProject(id);
  const user = useAuthStore((s) => s.user);
  const { update } = useProjectCRUD(user?._id);
  const { events } = useEvents();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [coverImage, setCoverImage] = useState('');

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    if (project) {
      reset({
        title: project.title,
        description: project.description,
        deadline: project.deadline.split('T')[0],
        visibility: project.visibility,
        target_event_id: project.target_event_id || '',
      });
      setCoverImage(project.cover_image || '');
    }
  }, [project, reset]);

  if (projectLoading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (!project) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/40">Project not found</p>
          <Button variant="ghost" onClick={() => navigate('/projects')}>Back to Projects</Button>
        </div>
      </SectionWrapper>
    );
  }

  if (user?._id !== project.owner_id) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/40">Only the project owner can edit</p>
          <Button variant="ghost" onClick={() => navigate(`/projects/${id}`)}>Go Back</Button>
        </div>
      </SectionWrapper>
    );
  }

  const onSubmit = async (data: ProjectForm) => {
    if (!id) return;
    setSaving(true);
    try {
      await update(id, {
        title: data.title,
        description: data.description,
        deadline: data.deadline,
        visibility: data.visibility as ProjectVisibility,
        cover_image: coverImage || undefined,
        target_event_id: data.target_event_id || undefined,
      });
      addToast('Project updated!', 'success');
      navigate(`/projects/${id}`);
    } catch {
      addToast('Failed to update project', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Edit</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Edit Project</h1>
          <p className="text-white/50">Update your project details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <ImageUpload label="Cover Image (optional)" value={coverImage} onChange={setCoverImage} />
          <Input label="Project Title" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" error={errors.description?.message} {...register('description')} />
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
              <option value="">None</option>
              {events.map((e) => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" loading={saving}>Save Changes</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(`/projects/${id}`)}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
