import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAIRecommend } from '../../hooks/useAI';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import ImageUpload from '../../components/ui/ImageUpload';
import type { AIRecommendation } from '../../types/ai.types';

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export default function CosplayStudioSection() {
  const user = useAuthStore((s) => s.user);
  const { result, history, loading, recommend, loadHistory } = useAIRecommend(user?._id);

  const [input, setInput] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedRec, setSelectedRec] = useState<AIRecommendation | null>(null);

  const handleRecommend = async () => {
    if (!input.trim() || !user) return;
    await recommend({ input_text: input, input_image_url: referenceImage || undefined });
    setFilterCategory('all');
  };

  const handleLoadHistory = async () => {
    await loadHistory();
    setShowHistory(!showHistory);
  };

  const filteredRecs = result?.output.filter(
    (r) => filterCategory === 'all' || r.category === filterCategory
  ) || [];

  const categories = result ? ['all', ...Array.from(new Set(result.output.map((r) => r.category)))] : ['all'];

  return (
    <SectionWrapper>
      <div className="max-w-5xl mx-auto py-8 space-y-8">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 p-6 sm:p-8">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-violet-500/12 via-transparent to-cyan-500/10" />
          <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-3">AI-powered</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">Cosplay Studio</h1>
              <p className="text-white/55 text-sm mt-2 max-w-xl">
                Describe your build and get material, tool, and technique recommendations.
              </p>
            </div>
            <Link
              to="/studio/3d"
              className="shrink-0 font-mono text-xs uppercase tracking-wider text-white/80 bg-white/10 hover:bg-white/15 px-4 py-2.5 rounded-lg transition-colors"
            >
              3D viewer →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Textarea
              label="Describe your cosplay"
              placeholder="e.g. Levi Ackerman Survey Corps uniform, green cloak, 3D Maneuver Gear, dual blades…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[140px]"
            />
            <div className="flex flex-wrap gap-2">
              {[
                'Levi Ackerman - AoT Survey Corps uniform, cloak, ODM gear',
                'Raiden Shogun - Genshin armor, electro accents, polearm',
                'Akatsuki cloak - Itachi props, Sharingan look',
                'Sailor Moon - fuku, tiara, boots, wand',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="px-3 py-1.5 rounded-full border border-white/10 bg-white/4 hover:bg-white/8 text-left text-[11px] text-white/50 hover:text-white/80 transition-colors"
                >
                  {prompt.length > 52 ? `${prompt.slice(0, 52)}…` : prompt}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleRecommend} loading={loading} disabled={!input.trim() || !user}>
                Get recommendations
              </Button>
              <Button variant="ghost" onClick={handleLoadHistory}>
                {showHistory ? 'Hide history' : 'History'}
              </Button>
            </div>
            {!user && (
              <p className="text-sm text-white/40 font-mono">
                <Link to="/login" className="text-white/70 hover:text-white underline-offset-2 hover:underline">Sign in</Link>
                {' '}to run the AI.
              </p>
            )}
          </div>
          <div>
            <ImageUpload
              label="Reference image (optional)"
              value={referenceImage}
              onChange={setReferenceImage}
            />
          </div>
        </div>

        {showHistory && history.length > 0 && (
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-3">Previous queries</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {history.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInput(h.input_text)}
                  className="shrink-0 px-4 py-2.5 rounded-xl border border-white/10 bg-white/4 hover:bg-white/8 text-left max-w-[240px] transition-colors"
                >
                  <p className="text-sm text-white/75 truncate">{h.input_text}</p>
                  <p className="font-mono text-[10px] text-white/35 mt-0.5">{h.output.length} results</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-mono uppercase tracking-wider transition-colors ${
                    filterCategory === cat
                      ? 'border-white bg-white text-black'
                      : 'border-white/10 text-white/45 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRecs.map((rec, i) => (
                <RecommendationCard key={i} rec={rec} index={i} onClick={() => setSelectedRec(rec)} />
              ))}
            </div>
            {selectedRec && (
              <RecommendationDetail rec={selectedRec} onClose={() => setSelectedRec(null)} />
            )}
          </div>
        )}

        {!result && (
          <p className="text-sm text-white/40 text-center sm:text-left">
            Run a query to see recommendations. For mockups and Meshy 3D, go to{' '}
            <Link to="/studio/3d" className="text-white/70 hover:text-white underline-offset-2 hover:underline font-mono text-xs">
              /studio/3d
            </Link>
            .
          </p>
        )}
      </div>
    </SectionWrapper>
  );
}

const CATEGORY_LABEL: Record<string, string> = {
  material: 'Material',
  tool: 'Tool',
  technique: 'Technique',
};

function RecommendationCard({ rec, index, onClick }: { rec: AIRecommendation; index: number; onClick: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="rounded-xl border border-white/10 bg-white/4 hover:bg-white/8 transition-colors cursor-pointer group p-5 flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-black text-white/10 group-hover:text-white/20 transition-colors">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border border-white/10 text-white/50">
            {CATEGORY_LABEL[rec.category] || rec.category}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: rec.score >= 8 ? '#fff' : rec.score >= 5 ? '#a1a1aa' : '#52525b' }}
          />
          <span className="font-mono text-xs font-bold text-white/60">{rec.score}/10</span>
        </div>
      </div>
      <h3 className="font-display font-bold text-[15px] leading-snug mb-2 group-hover:text-white transition-colors">{rec.name}</h3>
      <p className="text-xs text-white/40 leading-relaxed line-clamp-2 mb-4">{rec.explanation}</p>
      {rec.steps && rec.steps.length > 0 && (
        <div className="mb-4 space-y-1.5">
          {rec.steps.slice(0, 2).map((step, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="font-mono text-[10px] text-white/20 mt-0.5 shrink-0">{i + 1}.</span>
              <span className="text-[11px] text-white/35 leading-relaxed line-clamp-1">{step}</span>
            </div>
          ))}
          {rec.steps.length > 2 && (
            <span className="font-mono text-[10px] text-white/20 pl-5">+{rec.steps.length - 2} more steps</span>
          )}
        </div>
      )}
      <div className="mt-auto pt-3 border-t border-white/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {rec.difficulty && (
            <span
              className={`font-mono text-[9px] uppercase tracking-wider ${
                rec.difficulty === 'beginner'
                  ? 'text-white/40'
                  : rec.difficulty === 'intermediate'
                    ? 'text-white/50'
                    : 'text-white/60'
              }`}
            >
              {DIFFICULTY_LABEL[rec.difficulty]}
            </span>
          )}
          {rec.difficulty && rec.estimated_cost && <span className="text-white/10">·</span>}
          {rec.estimated_cost && <span className="font-mono text-[9px] text-white/30">{rec.estimated_cost}</span>}
        </div>
        <svg
          className="w-4 h-4 text-white/15 group-hover:text-white/40 group-hover:translate-x-0.5 transition-all"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function RecommendationDetail({ rec, onClose }: { rec: AIRecommendation; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 bg-bg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/8 hover:bg-white/12 transition-colors"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border border-white/10 text-white/50">
              {CATEGORY_LABEL[rec.category] || rec.category}
            </span>
            <span className="font-mono text-[10px] text-white/30">Rank #{rec.rank}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight mb-2">{rec.name}</h2>
          <div className="flex flex-wrap items-center gap-3 mb-6 text-white/40">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs">Score:</span>
              <span className="font-mono text-sm font-bold text-white/80">{rec.score}/10</span>
            </div>
            {rec.difficulty && (
              <>
                <span className="text-white/10">·</span>
                <span className="font-mono text-xs">{DIFFICULTY_LABEL[rec.difficulty]}</span>
              </>
            )}
            {rec.estimated_cost && (
              <>
                <span className="text-white/10">·</span>
                <span className="font-mono text-xs">{rec.estimated_cost}</span>
              </>
            )}
          </div>
          <div className="w-full h-1 bg-white/8 rounded-full mb-8 overflow-hidden">
            <div className="h-full rounded-full bg-white/60 transition-all duration-700" style={{ width: `${(rec.score / 10) * 100}%` }} />
          </div>
          <div className="mb-8">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-3">Overview</h3>
            <p className="text-sm text-white/70 leading-relaxed">{rec.explanation}</p>
          </div>
          {rec.steps && rec.steps.length > 0 && (
            <div className="mb-8">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-4">Step-by-step</h3>
              <div className="space-y-0">
                {rec.steps.map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="w-7 h-7 rounded-full border border-white/12 bg-white/5 flex items-center justify-center">
                        <span className="font-mono text-[11px] font-bold text-white/50">{i + 1}</span>
                      </div>
                      {i < rec.steps!.length - 1 && <div className="w-px flex-1 bg-white/8 my-1" />}
                    </div>
                    <div className="pb-5 pt-1">
                      <p className="text-sm text-white/60 leading-relaxed">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {rec.pro_tip && (
            <div className="rounded-xl border border-white/10 bg-white/4 p-4">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 mb-2">Pro tip</h3>
              <p className="text-sm text-white/60 leading-relaxed">{rec.pro_tip}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
