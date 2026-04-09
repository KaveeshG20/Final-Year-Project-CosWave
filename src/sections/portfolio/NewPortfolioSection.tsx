import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePortfolioCRUD } from '../../hooks/usePortfolio';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import SectionWrapper from '../../components/layout/SectionWrapper';
import type { PortfolioCategory } from '../../types/portfolio.types';

const portfolioSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().min(1, 'Description is required').max(1000),
  category: z.enum(['costume', 'prop', 'makeup', 'photography', 'mixed']),
  tags: z.string(),
  visibility: z.enum(['public', 'private']),
});

type PortfolioForm = z.infer<typeof portfolioSchema>;

export default function NewPortfolioSection() {
  const user = useAuthStore((s) => s.user);
  const { create } = usePortfolioCRUD(user?._id);
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<PortfolioForm>({
    resolver: zodResolver(portfolioSchema),
    defaultValues: {
      category: 'costume',
      visibility: 'public',
    },
  });

  const onSubmit = async (data: PortfolioForm) => {
    setSaving(true);
    try {
      const item = await create({
        title: data.title,
        description: data.description,
        category: data.category as PortfolioCategory,
        tags: data.tags.split(',').map((t) => t.trim()).filter(Boolean),
        images: imageUrl ? [imageUrl] : [],
        visibility: data.visibility,
      });
      addToast('Portfolio item created!', 'success');
      navigate(`/portfolio/${item._id}`);
    } catch {
      addToast('Failed to create item', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">New Item</p>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Create Portfolio Item</h1>
          <p className="text-white/50">Share your cosplay work with the community</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <ImageUpload label="Image" value={imageUrl} onChange={setImageUrl} />
          <Input label="Title" placeholder="My Amazing Cosplay" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description" placeholder="Describe your work, materials, process..." error={errors.description?.message} {...register('description')} />

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Category</label>
            <select
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
              {...register('category')}
            >
              <option value="costume">Costume</option>
              <option value="prop">Prop</option>
              <option value="makeup">Makeup</option>
              <option value="photography">Photography</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>

          <Input label="Tags (comma separated)" placeholder="anime, naruto, armor" {...register('tags')} />

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Visibility</label>
            <select
              className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
              {...register('visibility')}
            >
              <option value="public">Public - Visible to everyone</option>
              <option value="private">Private - Only you</option>
            </select>
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" loading={saving}>Create Item</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/portfolio')}>Cancel</Button>
          </div>
        </form>
      </div>
    </SectionWrapper>
  );
}
