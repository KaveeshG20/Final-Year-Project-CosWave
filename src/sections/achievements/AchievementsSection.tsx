import { useEffect, useState } from 'react';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import { achievementService } from '../../services/achievementService';
import type { AchievementSummary } from '../../types/achievement.types';

const CATEGORY_STYLES: Record<string, { chip: string; glow: string; bar: string }> = {
  projects: {
    chip: 'text-indigo-200 bg-indigo-500/20 border-indigo-400/30',
    glow: 'from-indigo-500/15 to-violet-500/10',
    bar: 'bg-indigo-400',
  },
  tasks: {
    chip: 'text-cyan-200 bg-cyan-500/20 border-cyan-400/30',
    glow: 'from-cyan-500/15 to-sky-500/10',
    bar: 'bg-cyan-400',
  },
  portfolio: {
    chip: 'text-fuchsia-200 bg-fuchsia-500/20 border-fuchsia-400/30',
    glow: 'from-fuchsia-500/15 to-pink-500/10',
    bar: 'bg-fuchsia-400',
  },
  community: {
    chip: 'text-amber-200 bg-amber-500/20 border-amber-400/30',
    glow: 'from-amber-500/15 to-orange-500/10',
    bar: 'bg-amber-400',
  },
  profile: {
    chip: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/30',
    glow: 'from-emerald-500/15 to-teal-500/10',
    bar: 'bg-emerald-400',
  },
};

export default function AchievementsSection() {
  const [data, setData] = useState<AchievementSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await achievementService.getMine();
        setData(result);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load achievements');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <SectionWrapper>
      <div className="max-w-5xl mx-auto py-6">
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Progress</p>
        <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight mb-2">Achievements</h1>
        <p className="text-white/55 max-w-2xl">
          Track your cosplay milestones and unlock badges as you build, share, and collaborate.
        </p>

        {loading && (
          <div className="min-h-[40vh] flex items-center justify-center">
            <Spinner size="lg" />
          </div>
        )}

        {!loading && error && (
          <p className="text-white/50 text-sm mt-4">{error}</p>
        )}

        {!loading && data && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 mt-6">
              <div className="rounded-xl border border-white/10 bg-gradient-to-br from-indigo-500/10 to-violet-500/5 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 mb-1">Unlocked</p>
                <p className="font-display text-2xl font-black text-white">
                  {data.earned_count}/{data.total_count}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 mb-1">Points</p>
                <p className="font-display text-2xl font-black text-white">{data.total_points}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-gradient-to-br from-amber-500/10 to-orange-500/5 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 mb-1">In Progress</p>
                <p className="font-display text-2xl font-black text-white">
                  {data.total_count - data.earned_count}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.badges.map((badge) => (
                <div key={badge._id} className="relative overflow-hidden rounded-xl border border-white/10 bg-white/2 p-4">
                  <div
                    className={`absolute inset-0 pointer-events-none bg-gradient-to-br ${
                      (CATEGORY_STYLES[badge.category] || CATEGORY_STYLES.projects).glow
                    }`}
                  />
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <h3 className="font-display text-lg font-bold text-white/90 relative">{badge.name}</h3>
                    <span className="font-mono text-[10px] text-white/50 relative">{badge.points} pts</span>
                  </div>
                  <p className="text-sm text-white/45 mb-3 relative">{badge.description}</p>
                  <div className="relative flex items-center justify-between mb-2">
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-full border ${
                        (CATEGORY_STYLES[badge.category] || CATEGORY_STYLES.projects).chip
                      }`}
                    >
                      {badge.category}
                    </span>
                    {badge.is_earned && (
                      <span className="font-mono text-[10px] text-emerald-300">Unlocked</span>
                    )}
                  </div>
                  <p className="font-mono text-[10px] text-white/40 relative">
                    {badge.progress_value}/{badge.criteria_value}
                  </p>
                  <div className="h-1.5 mt-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full ${
                        badge.is_earned
                          ? (CATEGORY_STYLES[badge.category] || CATEGORY_STYLES.projects).bar
                          : 'bg-white/35'
                      }`}
                      style={{ width: `${Math.round(badge.progress_ratio * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </SectionWrapper>
  );
}
