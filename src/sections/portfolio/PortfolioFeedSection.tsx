import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortfolioFeed } from '../../hooks/usePortfolio';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import type { PortfolioCategory, PortfolioFilters } from '../../types/portfolio.types';

const categories: { label: string; value: PortfolioCategory | '' }[] = [
  { label: 'All', value: '' },
  { label: 'Costume', value: 'costume' },
  { label: 'Prop', value: 'prop' },
  { label: 'Makeup', value: 'makeup' },
  { label: 'Photography', value: 'photography' },
  { label: 'Mixed', value: 'mixed' },
];

export default function PortfolioFeedSection() {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory | ''>('');
  const [searchTerm, setSearchTerm] = useState('');
  const isAuth = useAuthStore((s) => s.isAuthenticated);

  const filters: PortfolioFilters = {};
  if (activeCategory) filters.category = activeCategory;
  if (searchTerm) filters.search = searchTerm;

  const { items, loading } = usePortfolioFeed(filters);

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Gallery</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">Portfolio</h1>
            {!loading && (
              <p className="text-white/40 text-sm font-mono mt-1">{items.length} works</p>
            )}
          </div>
          {isAuth && (
            <Link
              to="/portfolio/new"
              className="bg-white text-black px-5 py-2 text-sm font-display font-medium hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300"
            >
              + New Item
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-full border transition-all duration-300 ${
                  activeCategory === cat.value
                    ? 'bg-white text-black border-white'
                    : 'border-white/[0.1] text-white/50 hover:text-white hover:border-white/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search portfolios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white/[0.03] border border-white/[0.06] rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/20 transition-colors sm:ml-auto w-full sm:w-64"
          />
        </div>

        {/* Bento Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-white/40 mb-2">No portfolio items found</p>
            <p className="text-white/30 text-xs">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, i) => {
              const isHero = i === 0;
              return isHero ? (
                /* Hero Card - spans 2 cols, 2 rows on lg */
                <Link
                  key={item._id}
                  to={`/portfolio/${item._id}`}
                  className="group relative overflow-hidden rounded-lg border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 sm:col-span-2 lg:row-span-2"
                >
                  <div className="aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[420px] overflow-hidden bg-white/[0.03]">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 bg-white/10 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/10 inline-block mb-3">{item.category}</span>
                    <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold mb-2">{item.title}</h2>
                    <p className="text-sm text-white/60 line-clamp-2 mb-3 max-w-lg hidden sm:block">{item.description}</p>
                    <div className="flex items-center gap-3">
                      <p className="font-mono text-xs text-white/50">{item.author_name}</p>
                      {item.tags.length > 0 && (
                        <div className="hidden sm:flex gap-1.5">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="font-mono text-[10px] text-white/40">#{tag}</span>
                          ))}
                        </div>
                      )}
                      {(item.like_count ?? 0) > 0 && (
                        <span className="ml-auto font-mono text-[10px] text-white/40 flex items-center gap-1">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
                          {item.like_count}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ) : (
                /* Regular Cards */
                <Link
                  key={item._id}
                  to={`/portfolio/${item._id}`}
                  className="group overflow-hidden rounded-lg border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-white/[0.03]">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-display font-bold text-sm group-hover:text-white transition-colors">{item.title}</h3>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/50 flex-shrink-0">{item.category}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] text-white/40">{item.author_name}</p>
                      {(item.like_count ?? 0) > 0 && (
                        <span className="font-mono text-[10px] text-white/40 flex items-center gap-1">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
                          {item.like_count}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
