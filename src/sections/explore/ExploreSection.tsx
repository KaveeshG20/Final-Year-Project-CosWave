import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profileService } from '../../services/profileService';
import { usePortfolioFeed } from '../../hooks/usePortfolio';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import type { Profile } from '../../types/profile.types';

export default function ExploreSection() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const { items: portfolioItems, loading: loadingPortfolio } = usePortfolioFeed();

  useEffect(() => {
    profileService.getAll().then(setProfiles).finally(() => setLoadingProfiles(false));
  }, []);

  const loading = loadingProfiles || loadingPortfolio;
  const featured = profiles[0];
  const otherProfiles = profiles.slice(1);
  const allSkills = new Set(profiles.flatMap((p) => p.skills));

  if (loading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Header */}
        <div className="mb-12">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Discover</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-3">Explore</h1>
          <p className="text-white/50 text-sm">Discover cosplayers and their amazing work</p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-4 gap-4 sm:gap-4 mb-12">
          {[
            { label: 'Creators', value: profiles.length },
            { label: 'Works', value: portfolioItems.length },
            { label: 'Skills', value: allSkills.size },
            { label: 'Kaveesh', value: 1 },

          ].map((stat) => (
            <div key={stat.label} className="text-center py-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-display text-2xl sm:text-3xl font-black">{stat.value}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Featured Creator Spotlight */}
        {featured && (
          <div className="mb-12">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-6">Featured Creator</p>
            <Link
              to={`/profile/${featured.username}`}
              className="group flex flex-col sm:flex-row items-start gap-6 p-6 sm:p-8 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/[0.08]">
                <img src={featured.avatar_url} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h2 className="font-display text-xl sm:text-2xl font-bold group-hover:text-white transition-colors">{featured.display_name}</h2>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">{featured.experience_level}</span>
                </div>
                <p className="font-mono text-xs text-white/40 mb-3">@{featured.username}</p>
                <p className="text-sm text-white/50 leading-relaxed mb-4 line-clamp-2">{featured.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {featured.skills.map((s) => (
                    <span key={s} className="font-mono text-[10px] text-white/50 border border-white/[0.08] px-2.5 py-1 rounded-full">#{s}</span>
                  ))}
                </div>
              </div>
              <span className="hidden sm:inline text-sm text-white/30 group-hover:text-white/70 transition-colors flex-shrink-0">View →</span>
            </Link>
          </div>
        )}

        {/* Two-Column: Creators + Works */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Creators Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">Creators</p>
              <span className="font-mono text-[10px] text-white/30">{otherProfiles.length}</span>
            </div>
            <div className="space-y-3">
              {otherProfiles.map((profile) => (
                <Link
                  key={profile._id}
                  to={`/profile/${profile.username}`}
                  className="group flex items-center gap-4 p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
                >
                  <Avatar src={profile.avatar_url} alt={profile.display_name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm group-hover:text-white transition-colors truncate">{profile.display_name}</p>
                    <p className="font-mono text-[10px] text-white/40">@{profile.username}</p>
                  </div>
                  <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08] flex-shrink-0">{profile.experience_level}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Works Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">Recent Works</p>
              <span className="font-mono text-[10px] text-white/30">{portfolioItems.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {portfolioItems.slice(0, 6).map((item) => (
                <Link
                  key={item._id}
                  to={`/portfolio/${item._id}`}
                  className="group relative overflow-hidden rounded-lg border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300"
                >
                  <div className="aspect-square overflow-hidden bg-white/[0.03]">
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <div>
                      <p className="font-display text-sm font-bold">{item.title}</p>
                      <p className="font-mono text-[10px] text-white/60">{item.author_name}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
