import { useState } from 'react';
import { useAIRecommend } from '../../hooks/useAI';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

export default function AIRecommendSection() {
  const user = useAuthStore((s) => s.user);
  const { result, history, loading, recommend, loadHistory } = useAIRecommend(user?._id);
  const [input, setInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const handleRecommend = async () => {
    if (!input.trim() || !user) return;
    try {
      await recommend({
        input_text: input,
        input_image_url: imageUrl || undefined,
      });
    } catch {
      // error
    }
  };

  const handleLoadHistory = async () => {
    await loadHistory();
    setShowHistory(true);
  };

  return (
    <SectionWrapper>
      <div className="max-w-3xl mx-auto py-8">
        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">AI Assistant</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">Material Recommendations</h1>
          <p className="text-white/50 text-sm">
            Describe a character or cosplay idea and get material & technique suggestions
          </p>
        </div>

        {/* Input */}
        <div className="mb-8 p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
          <Textarea
            label="Character Description"
            placeholder="e.g., I want to cosplay Naruto in Sage Mode. I need the orange and black outfit with the red coat. I also need the frog eyes makeup and the scroll prop."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[120px]"
          />
          <Input
            label="Reference Image URL (optional)"
            placeholder="https://example.com/reference.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <div className="flex gap-3 mt-4">
            <Button onClick={handleRecommend} loading={loading} disabled={!input.trim()}>
              Get Recommendations
            </Button>
            <Button variant="ghost" onClick={handleLoadHistory}>View History</Button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="p-5 rounded-lg border border-white/[0.06] bg-white/[0.02] mb-8">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="font-display text-xl font-bold">Recommendations</h2>
              <Badge variant="light">{result.output.length} results</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {result.output.map((rec, i) => (
                <div key={i} className="rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300 overflow-hidden">
                  {rec.image_url ? (
                    <div className="w-full h-40 overflow-hidden">
                      <img
                        src={rec.image_url}
                        alt={rec.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-40 bg-white/[0.03] flex items-center justify-center">
                      <span className="font-mono text-xs text-white/20 uppercase tracking-widest">{rec.category}</span>
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="font-display font-bold">{rec.name}</h3>
                      <span className="font-mono text-xs text-white/40 flex-shrink-0">
                        {rec.score.toFixed(1)}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08] inline-block mb-2">{rec.category}</span>
                    <p className="text-sm text-white/50 mt-2">{rec.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {showHistory && history.length > 0 && (
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-white/40 border-b border-white/[0.06] pb-3 mb-4">Previous Queries</div>
            <div className="space-y-3">
              {history.map((h, i) => (
                <div key={i} className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300">
                  <p className="text-sm mb-1 text-white/50">"{h.input_text}"</p>
                  <p className="font-mono text-xs text-white/40">{h.output.length} recommendations</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
