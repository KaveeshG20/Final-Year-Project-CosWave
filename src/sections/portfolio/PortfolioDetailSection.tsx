import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePortfolioItem } from '../../hooks/usePortfolio';
import { useAuthStore } from '../../store/authStore';
import { usePortfolioCRUD } from '../../hooks/usePortfolio';
import { useUIStore } from '../../store/uiStore';
import { useState } from 'react';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { formatDate } from '../../utils/formatDate';

export default function PortfolioDetailSection() {
  const { id } = useParams<{ id: string }>();
  const { item, loading } = usePortfolioItem(id);
  const user = useAuthStore((s) => s.user);
  const { remove } = usePortfolioCRUD(user?._id);
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [deleting, setDeleting] = useState(false);

  if (loading) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex items-center justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (!item) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center py-20 text-center">
          <p className="text-white/40 mb-4">Item not found</p>
          <Link to="/portfolio" className="text-sm text-white/40 hover:text-white transition-colors font-mono">Back to portfolio</Link>
        </div>
      </SectionWrapper>
    );
  }

  const isOwner = user?._id === item.user_id;

  const handleDelete = async () => {
    if (!confirm('Delete this portfolio item?')) return;
    setDeleting(true);
    try {
      await remove(item._id);
      addToast('Item deleted', 'success');
      navigate('/portfolio');
    } catch {
      addToast('Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Link to="/portfolio" className="group inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono">
            <span>&larr;</span> Back to Portfolio
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Image Column */}
          <div className="lg:col-span-3">
            <div className="aspect-[4/3] overflow-hidden bg-surface rounded-lg border border-white/[0.06] mb-3">
              <img
                src={item.images[activeImage]}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            {item.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {item.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-20 h-16 overflow-hidden rounded-lg border transition-all duration-300 ${
                      i === activeImage ? 'border-white' : 'border-white/[0.06] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="lg:col-span-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08] inline-block mb-4">{item.category}</span>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-2">{item.title}</h1>
            <Link
              to={`/profile/${item.author_username || ''}`}
              className="text-sm text-white/40 hover:text-white font-mono transition-colors mb-6 inline-block"
            >
              by {item.author_name}
            </Link>
            <p className="text-white/50 leading-relaxed mb-6">{item.description}</p>

            {/* Tags */}
            {item.tags.length > 0 && (
              <div className="mb-6">
                <h4 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span key={tag} className="font-mono text-[10px] text-white/40 border border-white/[0.08] px-2.5 py-1 rounded-full">#{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Meta */}
            <div className="text-xs text-white/40 font-mono space-y-1 mb-6">
              <p>Created: {formatDate(item.created_at)}</p>
              <p>Updated: {formatDate(item.updated_at)}</p>
            </div>

            {/* Owner Actions */}
            {isOwner && (
              <div className="flex gap-3 border-t border-white/[0.06] pt-6 mt-6">
                <Button variant="outline" size="sm" onClick={() => navigate(`/portfolio/${item._id}/edit`)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={handleDelete} loading={deleting}>Delete</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
