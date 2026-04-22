import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePortfolioItem } from '../../hooks/usePortfolio';
import { useAuthStore } from '../../store/authStore';
import { usePortfolioCRUD } from '../../hooks/usePortfolio';
import { useUIStore } from '../../store/uiStore';
import { useState, useEffect } from 'react';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import { formatDate } from '../../utils/formatDate';
import { portfolioService } from '../../services/portfolioService';

function IconArrowLeft() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

export default function PortfolioDetailSection() {
  const { id } = useParams<{ id: string }>();
  const { item, loading } = usePortfolioItem(id);
  const user = useAuthStore((s) => s.user);
  const { remove } = usePortfolioCRUD(user?._id);
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    if (item) {
      setLikeCount(item.like_count ?? 0);
      setIsLiked(item.is_liked ?? false);
      setActiveImage(0);
    }
  }, [item]);

  if (loading) {
    return (
      <SectionWrapper className="py-12 sm:py-14 lg:py-16">
        <div className="min-h-[55vh] flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
          <Spinner size="lg" />
        </div>
      </SectionWrapper>
    );
  }

  if (!item) {
    return (
      <SectionWrapper className="py-12 sm:py-14 lg:py-16">
        <div className="min-h-[50vh] flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-20 text-center">
          <p className="font-display text-lg text-white/80 mb-2">Item not found</p>
          <p className="text-sm text-white/40 mb-6">It may have been removed or the link is wrong.</p>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono uppercase tracking-wider text-white/70 hover:border-violet-400/40 hover:text-white transition-colors"
          >
            <IconArrowLeft />
            Back to portfolio
          </Link>
        </div>
      </SectionWrapper>
    );
  }

  const isOwner = user?._id === item.user_id;

  const handleLike = async () => {
    if (!user) return;
    setLiking(true);
    try {
      const result = await portfolioService.toggleLike(item!._id);
      setIsLiked(result.liked);
      setLikeCount(result.like_count);
    } catch {
      addToast('Failed to update like', 'error');
    } finally {
      setLiking(false);
    }
  };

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
    <SectionWrapper className="py-12 sm:py-14 lg:py-16">
      <div className="max-w-7xl mx-auto space-y-8">
        <Link
          to="/portfolio"
          className="group inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/45 transition-colors hover:border-violet-400/35 hover:bg-violet-500/10 hover:text-white/90"
        >
          <span className="text-white/35 transition-colors group-hover:text-violet-300">
            <IconArrowLeft />
          </span>
          Back to Portfolio
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-2 sm:p-3">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/8 via-transparent to-sky-500/8" />
              <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-black/40 aspect-[4/3]">
                <img
                  src={item.images[activeImage]}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
              {item.images.length > 1 && (
                <div className="relative mt-3 flex gap-2 overflow-x-auto pb-1">
                  {item.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border transition-all duration-200 ${
                        i === activeImage
                          ? 'border-violet-400/70 ring-2 ring-violet-500/40 opacity-100'
                          : 'border-white/10 opacity-55 hover:opacity-100 hover:border-white/25'
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-violet-500/6 via-transparent to-transparent" />
              <div className="relative space-y-6">
                <div>
                  <span className="mb-4 inline-block rounded-full border border-violet-400/25 bg-violet-500/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200/90">
                    {item.category}
                  </span>
                  <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-[2.25rem] lg:leading-tight">
                    {item.title}
                  </h1>
                </div>

                <Link
                  to={`/profile/${item.author_username || ''}`}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-black/20 p-3 transition-colors hover:border-violet-400/25 hover:bg-white/[0.04]"
                >
                  <Avatar
                    src={item.author_avatar}
                    alt={item.author_name || 'Author'}
                    size="md"
                    fallback={item.author_name}
                  />
                  <div className="min-w-0 text-left">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Creator</p>
                    <p className="truncate font-display text-sm font-semibold text-white/90">{item.author_name}</p>
                  </div>
                </Link>

                <p className="text-sm leading-relaxed text-white/55 sm:text-base">{item.description}</p>

                {item.tags.length > 0 && (
                  <div>
                    <h2 className="mb-3 font-mono text-[10px] uppercase tracking-[0.35em] text-white/40">Tags</h2>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <Link
                          key={tag}
                          to={`/search?q=${encodeURIComponent(tag)}`}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-white/55 transition-colors hover:border-violet-400/35 hover:bg-violet-500/10 hover:text-white/90"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 border-t border-white/[0.06] pt-6">
                  <button
                    type="button"
                    onClick={handleLike}
                    disabled={!user || liking}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isLiked
                        ? 'border-rose-400/40 bg-rose-500/15 text-rose-100'
                        : 'border-white/12 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill={isLiked ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                    </svg>
                    <span className="font-mono text-xs tabular-nums">{likeCount}</span>
                  </button>
                  {!user ? (
                    <p className="text-xs text-white/35">Sign in to like</p>
                  ) : null}
                </div>

                <dl className="grid gap-2 font-mono text-[11px] text-white/40 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2">
                    <span className="text-white/30">
                      <IconCalendar />
                    </span>
                    <div>
                      <dt className="text-[9px] uppercase tracking-wider text-white/30">Created</dt>
                      <dd className="text-white/55">{formatDate(item.created_at)}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2">
                    <span className="text-white/30">
                      <IconCalendar />
                    </span>
                    <div>
                      <dt className="text-[9px] uppercase tracking-wider text-white/30">Updated</dt>
                      <dd className="text-white/55">{formatDate(item.updated_at)}</dd>
                    </div>
                  </div>
                </dl>

                {isOwner && (
                  <div className="flex flex-wrap gap-2 border-t border-white/[0.06] pt-6">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/portfolio/${item._id}/edit`)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleDelete} loading={deleting}>
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
