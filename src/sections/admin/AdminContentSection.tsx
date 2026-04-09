import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useUIStore } from '../../store/uiStore';
import Spinner from '../../components/ui/Spinner';
import type { PortfolioItem } from '../../types/portfolio.types';

export default function AdminContentSection() {
  const [content, setContent] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const { addToast } = useUIStore();

  const fetchContent = () => {
    setLoading(true);
    adminService.getAllContent().then(setContent).finally(() => setLoading(false));
  };

  useEffect(() => { fetchContent(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this content?')) return;
    try {
      await adminService.deleteContent(id);
      addToast('Content removed', 'success');
      fetchContent();
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  const categories = ['all', ...Array.from(new Set(content.map((c) => c.category)))];

  const filtered = content.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.author_name ?? '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#a1a1aa] mb-2">Moderation</p>
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#18181b]">Content</h1>
        <p className="text-[#71717a] text-sm mt-1">{content.length} portfolio submissions</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-[5px] border border-[#e4e4e7] p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1aa]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search by title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] placeholder:text-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 focus:border-[#d4d4d8] transition-all"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2.5 rounded-[5px] border border-[#e4e4e7] bg-[#f4f4f5] text-sm text-[#18181b] focus:outline-none focus:ring-2 focus:ring-[#18181b]/10 cursor-pointer capitalize"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="capitalize">
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-[#e4e4e7] py-16 text-center">
          <svg className="w-12 h-12 mx-auto text-[#d4d4d8] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1">
            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
          </svg>
          <p className="text-[#a1a1aa] text-sm">No content found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-[5px] border border-[#e4e4e7] p-4 hover:shadow-md hover:border-[#d4d4d8] transition-all duration-300 group"
            >
              <div className="flex items-center gap-4">
                {/* Thumbnail */}
                <div className="w-16 h-12 rounded-[5px] overflow-hidden bg-[#f4f4f5] flex-shrink-0">
                  {item.images[0] ? (
                    <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#d4d4d8]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-display font-bold text-sm text-[#18181b] truncate">{item.title}</h3>
                    <span className="inline-flex items-center font-mono text-[10px] uppercase tracking-[0.15em] px-2.5 py-0.5 rounded-[5px] bg-[#f4f4f5] text-[#71717a] border border-[#e4e4e7] flex-shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#a1a1aa]">by {item.author_name}</p>
                </div>

                {/* Actions */}
                <button
                  onClick={() => handleDelete(item._id)}
                  className="px-3 py-1.5 rounded-[5px] text-[11px] font-medium bg-[#18181b] text-white hover:bg-[#27272a] transition-all duration-200 opacity-0 group-hover:opacity-100 flex-shrink-0"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer info */}
      <div className="mt-4 text-right">
        <p className="font-mono text-[10px] text-[#a1a1aa]">
          Showing {filtered.length} of {content.length} items
        </p>
      </div>
    </div>
  );
}
