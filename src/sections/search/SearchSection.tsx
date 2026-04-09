import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSearch } from '../../hooks/useSearch';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';

export default function SearchSection() {
  const { results, loading, query, search } = useSearch();
  const [inputValue, setInputValue] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'user' | 'portfolio'>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(inputValue);
  };

  const filteredResults = typeFilter === 'all'
    ? results
    : results.filter((r) => r.type === typeFilter);

  return (
    <SectionWrapper>
      <div className="max-w-3xl mx-auto py-8">
        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Search</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">Find Creators & Work</h1>
          <p className="text-white/50 text-sm">Find creators, portfolios, and cosplay content</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by name, username, skill, tag..."
            className="flex-1 bg-white/[0.03] border border-white/[0.06] rounded-lg px-4 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/20 transition-colors"
          />
          <button
            type="submit"
            className="bg-white text-black px-6 py-2 rounded-lg font-display text-sm font-medium hover:bg-transparent hover:text-white border border-white transition-all duration-300"
          >
            Search
          </button>
        </form>

        {/* Type Filters */}
        <div className="flex gap-2 mb-8">
          {(['all', 'user', 'portfolio'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-full border transition-all duration-300 ${
                typeFilter === type
                  ? 'bg-white text-black border-white'
                  : 'border-white/[0.1] text-white/50 hover:text-white hover:border-white/30'
              }`}
            >
              {type === 'all' ? 'All' : type === 'user' ? 'Creators' : 'Portfolios'}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : results.length === 0 && query ? (
          <div className="text-center py-20 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-white/50">No results for "{query}"</p>
          </div>
        ) : filteredResults.length > 0 ? (
          <div className="space-y-3">
            {filteredResults.map((result) => (
              <Link
                key={result.id}
                to={result.link}
                className="flex items-center gap-4 p-5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300 group"
              >
                {result.image && (
                  result.type === 'user' ? (
                    <Avatar src={result.image} alt={result.title} size="md" />
                  ) : (
                    <div className="w-12 h-12 overflow-hidden rounded-lg bg-white/[0.03] flex-shrink-0">
                      <img src={result.image} alt="" className="w-full h-full object-cover" />
                    </div>
                  )
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-display font-bold group-hover:text-white transition-colors truncate">{result.title}</p>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">{result.type}</span>
                  </div>
                  {result.subtitle && (
                    <p className="font-mono text-xs text-white/40 truncate">{result.subtitle}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </SectionWrapper>
  );
}
