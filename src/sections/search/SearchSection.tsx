import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSearch } from '../../hooks/useSearch';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';

const PORTFOLIO_CATEGORIES = ['costume', 'prop', 'makeup', 'photography', 'mixed'] as const;

const SUGGESTED_QUERIES = [
  'photography',
  'armor build',
  'wig styling',
  'group cosplay',
] as const;

function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function IconSpark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M12 3l2.7 5.6L21 9.5l-4.5 4.4L17.6 21 12 18l-5.6 3 1.1-7.1L3 9.5l6.3-.9L12 3z" />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="3.5" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a3.5 3.5 0 010 6.74" />
    </svg>
  );
}

function IconImage() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

function IconSliders() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M9 10h6M15 16h6M7 7H3" />
    </svg>
  );
}

function IconChevronDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function SearchSection() {
  const { results, loading, query, search } = useSearch();
  const [inputValue, setInputValue] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'user' | 'portfolio'>('all');
  const [categoryFilter, setCategoryFilter] = useState('');

  const runSearch = (q: string) => {
    const trimmed = q.trim();
    setInputValue(trimmed);
    search(trimmed, {
      type: typeFilter,
      category: categoryFilter || undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(inputValue);
  };

  const handleTypeChange = (t: 'all' | 'user' | 'portfolio') => {
    setTypeFilter(t);
    if (t === 'user') setCategoryFilter('');
    if (query.trim()) {
      search(query, { type: t, category: t === 'user' ? undefined : categoryFilter || undefined });
    }
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    if (query.trim()) {
      search(query, {
        type: typeFilter,
        category: value || undefined,
      });
    }
  };

  const handleSuggestedClick = (q: string) => {
    setInputValue(q);
    search(q, {
      type: typeFilter,
      category: categoryFilter || undefined,
    });
  };

  const filteredResults = typeFilter === 'all'
    ? results
    : results.filter((r) => r.type === typeFilter);

  const showFilterEmpty = query && !loading && results.length > 0 && filteredResults.length === 0;
  const showNoResults = query && !loading && results.length === 0;
  const showResults = !loading && filteredResults.length > 0;
  const showIdleHints = !query && !loading;

  return (
    <SectionWrapper className="py-12 sm:py-14 lg:py-16">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-7 sm:p-9">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/12 via-transparent to-sky-500/10" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-sky-500/10 blur-3xl" />

          <div className="relative">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-3">Search</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3 flex flex-wrap items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-violet-300">
                <IconSearch />
              </span>
              Find Creators & Work
            </h1>
            <p className="text-white/55 text-sm sm:text-base max-w-2xl leading-relaxed">
              Names, usernames, skills, and tags. Narrow by creators, portfolios, or category.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.03)_inset]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25">
                <IconSearch />
              </span>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search by name, username, skill, tag..."
                className="w-full rounded-xl border border-white/[0.08] bg-black/40 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 focus:border-violet-400/40 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-white px-6 py-3 font-display text-sm font-semibold text-black hover:bg-violet-100 transition-colors sm:px-8"
            >
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
            {(['all', 'user', 'portfolio'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeChange(type)}
                className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-full border transition-all duration-200 ${
                  typeFilter === type
                    ? 'border-violet-400/50 bg-violet-500/20 text-white shadow-[0_0_20px_-8px_rgba(139,92,246,0.6)]'
                    : 'border-white/10 text-white/45 hover:border-white/25 hover:text-white/80'
                }`}
              >
                {type === 'all' ? 'All' : type === 'user' ? 'Creators' : 'Portfolios'}
              </button>
            ))}
            {typeFilter !== 'user' && (
              <div className="relative ml-0 sm:ml-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30">
                  <IconSliders />
                </span>
                <select
                  value={categoryFilter}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="appearance-none rounded-full border border-white/10 bg-black/30 py-2 pl-9 pr-8 text-xs font-mono text-white/70 focus:border-violet-400/35 focus:outline-none focus:ring-1 focus:ring-violet-500/25 transition-colors [&>option]:bg-surface"
                >
                  <option value="">All categories</option>
                  {PORTFOLIO_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-white/35">
                  <IconChevronDown />
                </span>
              </div>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] py-24">
            <Spinner size="lg" />
          </div>
        )}

        {showNoResults && (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
            <p className="font-display text-lg text-white/90 mb-2">No matches</p>
            <p className="text-white/45 text-sm mb-8 max-w-md mx-auto">
              Nothing turned up for{' '}
              <span className="text-violet-300/90 font-mono text-xs">&quot;{query}&quot;</span>
              . Try a shorter phrase or a different filter.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-3">Try instead</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_QUERIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSuggestedClick(q)}
                  className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white/75 hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {showFilterEmpty && (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] px-6 py-10 text-center">
            <p className="text-white/85 text-sm mb-1">No items in this tab for your search.</p>
            <p className="text-white/45 text-xs">Switch to All or pick Creators or Portfolios.</p>
          </div>
        )}

        {showResults && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 px-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                {filteredResults.length} result{filteredResults.length === 1 ? '' : 's'}
                {query ? (
                  <>
                    {' '}
                    for <span className="text-white/60">&quot;{query}&quot;</span>
                  </>
                ) : null}
              </p>
            </div>
            <ul className="space-y-3">
              {filteredResults.map((result) => (
                <li key={result.id}>
                  <Link
                    to={result.link}
                    className="group flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5 pl-4 sm:pl-5 hover:border-violet-400/25 hover:bg-white/[0.04] transition-all duration-200 relative overflow-hidden"
                  >
                    <span className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-gradient-to-b from-violet-500 to-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden />
                    {result.image && (
                      result.type === 'user' ? (
                        <Avatar src={result.image} alt={result.title} size="md" />
                      ) : (
                        <div className="h-14 w-14 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] flex-shrink-0">
                          <img src={result.image} alt="" className="h-full w-full object-cover" />
                        </div>
                      )
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <p className="font-display font-bold truncate text-white/95 group-hover:text-white transition-colors">
                          {result.title}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-white/65">
                          {result.type === 'user' ? <IconUsers /> : <IconImage />}
                          {result.type}
                        </span>
                      </div>
                      {result.subtitle ? (
                        <p className="truncate font-mono text-xs text-white/40">{result.subtitle}</p>
                      ) : null}
                    </div>
                    <span className="hidden shrink-0 text-white/25 group-hover:text-violet-300/80 sm:block text-xs font-mono" aria-hidden>
                      Open
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showIdleHints && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-violet-300/90">
                <IconUsers />
              </div>
              <p className="font-display text-sm font-semibold text-white/90 mb-1">Creators</p>
              <p className="text-xs text-white/45 leading-relaxed">Filter to profiles and skills.</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-sky-300/90">
                <IconImage />
              </div>
              <p className="font-display text-sm font-semibold text-white/90 mb-1">Portfolios</p>
              <p className="text-xs text-white/45 leading-relaxed">Posts and build photos by category.</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/50">
                <IconSpark />
              </div>
              <p className="font-display text-sm font-semibold text-white/90 mb-1">Quick start</p>
              <p className="text-xs text-white/45 leading-relaxed mb-3">Jump in with a popular term.</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUERIES.slice(0, 3).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSuggestedClick(q)}
                    className="rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[10px] font-mono uppercase tracking-wide text-white/55 hover:border-violet-400/35 hover:text-white/90 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
