import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionWrapper from '../../components/layout/SectionWrapper';
import { portfolioService } from '../../services/portfolioService';
import type { PortfolioItem } from '../../types/portfolio.types';

export default function PortfolioPreviewSection() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    portfolioService.getAll()
      .then((res) => setItems(res.items.slice(0, 5)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || items.length < 5) return null;

  const hero = items[0];
  const tall = items[1];
  const row = items.slice(2);

  return (
    <SectionWrapper className="py-16! sm:py-20! lg:py-28! overflow-hidden bg-black!">

      {/* ── Header ── */}
      <div className="relative pt-8 sm:pt-12 lg:pt-16 mb-12 sm:mb-16 lg:mb-20">
        {/* Ghost watermark */}
        <div className="hidden lg:block absolute -top-6 left-1/2 -translate-x-1/2 font-display font-black text-[10rem] xl:text-[12rem] leading-none text-white/[0.04] select-none pointer-events-none whitespace-nowrap">
          PORTFOLIO
        </div>

        <div className="relative text-center">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-5 text-center">
            Community Highlights
          </p>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
            Featured Work<br className="hidden sm:block" />
            <span className="text-white/40"> from the Community</span>
          </h2>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">

        {/* Hero — large left */}
        <Link
          to={`/portfolio/${hero._id}`}
          className="group relative overflow-hidden bg-surface lg:col-span-7 rounded-lg"
          style={{ minHeight: '480px' }}
          onMouseEnter={() => setHoveredIndex(0)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <img
            src={hero.images[0]}
            alt={hero.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/10" />

          {/* Number watermark */}
          <span
            className="absolute -right-4 -top-6 font-display font-black leading-none select-none pointer-events-none transition-opacity duration-500"
            style={{ fontSize: '12rem', color: hoveredIndex === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)' }}
          >
            01
          </span>

          {/* Category badge */}
          <div className="absolute top-5 left-5 flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80">
              {hero.category}
            </span>
          </div>

          {/* Featured badge */}
          <div className="absolute top-5 right-5 bg-white text-black font-mono text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full font-bold">
            Featured
          </div>

          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-3">
              <img
                src={hero.author_avatar}
                alt={hero.author_name}
                className="w-6 h-6 rounded-full object-cover grayscale border border-white/30"
              />
              <span className="font-mono text-xs text-white/50">{hero.author_name}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-4 transition-transform duration-500 group-hover:translate-x-1">
              {hero.title}
            </h3>
            <div className="flex gap-2 flex-wrap">
              {hero.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-[10px] text-white/40 border border-white/10 px-2.5 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Hover CTA — matches Features "Explore" reveal */}
            <div
              className="flex items-center gap-2.5 text-white/70 pt-5 border-t border-white/10 mt-5 transition-all duration-500"
              style={{
                opacity: hoveredIndex === 0 ? 1 : 0,
                transform: hoveredIndex === 0 ? 'translateY(0)' : 'translateY(8px)',
              }}
            >
              <span className="text-xs font-mono tracking-widest uppercase font-medium">
                View Project
              </span>
              <svg
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Bottom sweep */}
          <div
            className="absolute bottom-0 left-0 h-0.5 bg-white transition-all duration-700 ease-out"
            style={{ width: hoveredIndex === 0 ? '100%' : '0%' }}
          />
        </Link>

        {/* Tall portrait — right */}
        <Link
          to={`/portfolio/${tall._id}`}
          className="group relative overflow-hidden bg-surface lg:col-span-5 rounded-lg"
          style={{ minHeight: '480px' }}
          onMouseEnter={() => setHoveredIndex(1)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <img
            src={tall.images[0]}
            alt={tall.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />

          {/* Number watermark */}
          <span
            className="absolute -left-3 -top-4 font-display font-black leading-none select-none pointer-events-none transition-opacity duration-500"
            style={{ fontSize: '10rem', color: hoveredIndex === 1 ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)' }}
          >
            02
          </span>

          {/* Category badge */}
          <div className="absolute top-5 left-5 flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80">
              {tall.category}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex items-center gap-2 mb-2">
              <img
                src={tall.author_avatar}
                alt={tall.author_name}
                className="w-6 h-6 rounded-full object-cover grayscale border border-white/30"
              />
              <span className="font-mono text-xs text-white/50">{tall.author_name}</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight transition-transform duration-500 group-hover:translate-x-1">
              {tall.title}
            </h3>
          </div>

          <div
            className="absolute bottom-0 left-0 h-0.5 bg-white transition-all duration-700 ease-out"
            style={{ width: hoveredIndex === 1 ? '100%' : '0%' }}
          />
        </Link>

        {/* Bottom row — 3 cards */}
        {row.map((item, i) => (
          <Link
            key={item._id}
            to={`/portfolio/${item._id}`}
            className="group relative overflow-hidden bg-surface lg:col-span-4 rounded-lg"
            style={{ minHeight: '280px' }}
            onMouseEnter={() => setHoveredIndex(i + 2)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <img
              src={item.images[0]}
              alt={item.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />

            {/* Number watermark */}
            <span
              className="absolute -right-2 -top-3 font-display font-black leading-none select-none pointer-events-none transition-opacity duration-500"
              style={{ fontSize: '7rem', color: hoveredIndex === i + 2 ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)' }}
            >
              0{i + 3}
            </span>

            {/* Category badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80">
                {item.category}
              </span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="font-display font-bold text-white text-base sm:text-lg leading-tight mb-1 transition-transform duration-500 group-hover:translate-x-1">
                {item.title}
              </h3>
              <p className="font-mono text-[10px] text-white/40 group-hover:text-white/60 transition-colors duration-300">
                {item.author_name}
              </p>
            </div>

            <div
              className="absolute bottom-0 left-0 h-0.5 bg-white transition-all duration-700 ease-out"
              style={{ width: hoveredIndex === i + 2 ? '100%' : '0%' }}
            />
          </Link>
        ))}
      </div>

      {/* ── Bottom CTA ── */}
      <div className="mt-12 sm:mt-16 flex justify-center">
        <Link
          to="/portfolio"
          className="group inline-flex items-center gap-4"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-white/45 group-hover:text-white transition-colors duration-300">
            View All Portfolios
          </span>
          <svg
            className="w-4 h-4 text-white/45 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
          >
            <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>

    </SectionWrapper>
  );
}
