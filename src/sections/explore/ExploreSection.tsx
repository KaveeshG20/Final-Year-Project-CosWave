import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profileService } from '../../services/profileService';
import { usePortfolioFeed } from '../../hooks/usePortfolio';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import type { Profile } from '../../types/profile.types';

function IconUsers() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="3.5" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a3.5 3.5 0 010 6.74" />
    </svg>
  );
}

function IconImage() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="1.5" />
      <path d="M21 15l-5-5L5 21" />
    </svg>
  );
}

function IconSpark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l2.7 5.6L21 9.5l-4.5 4.4L17.6 21 12 18l-5.6 3 1.1-7.1L3 9.5l6.3-.9L12 3z" />
    </svg>
  );
}

function IconCompass() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <path d="M14.5 9.5l-4 1.5-1.5 4 4-1.5 1.5-4z" />
    </svg>
  );
}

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
  const skillCloud = Array.from(allSkills).slice(0, 12);

  if (loading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  return (
    <SectionWrapper>
      <div className="py-8 space-y-12">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 p-7 sm:p-10">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-fuchsia-500/10 via-transparent to-cyan-500/10" />
          <div className="relative">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Discover</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-6xl font-black tracking-tight mb-3 flex items-center gap-3">
              <span className="text-fuchsia-300"><IconCompass /></span>
              Explore Creators
            </h1>
            <p className="text-white/60 text-sm sm:text-base max-w-2xl">
              Find creators, study builds, and discover new styles from the CosWave community.
            </p>
            {skillCloud.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {skillCloud.map((skill) => (
                  <span
                    key={skill}
                    className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/70 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: 'Creators', value: profiles.length, icon: <IconUsers /> },
            { label: 'Works', value: portfolioItems.length, icon: <IconImage /> },
            { label: 'Skills', value: allSkills.size, icon: <IconSpark /> },
            { label: 'Skills', value: allSkills.size, icon: <IconCompass /> },
            
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 p-5 bg-gradient-to-br from-white/5 to-white/[0.01]"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40 mb-2 flex items-center gap-2">
                <span className="text-white/65">{stat.icon}</span>
                {stat.label}
              </p>
              <p className="font-display text-3xl sm:text-4xl font-black text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {featured && (
          <div>
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4 flex items-center gap-2">
              <span className="text-violet-300"><IconSpark /></span>
              Featured Creator
            </p>
            <Link
              to={`/profile/${featured.username}`}
              className="group relative overflow-hidden flex flex-col sm:flex-row items-start gap-6 p-6 sm:p-8 rounded-2xl border border-white/10 bg-white/2 hover:bg-white/4 transition-all duration-300"
            >
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-violet-500/10 via-transparent to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden flex-shrink-0 border-2 border-white/10">
                <img src={featured.avatar_url} alt={featured.display_name} className="w-full h-full object-cover" />
              </div>
              <div className="relative flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h2 className="font-display text-xl sm:text-2xl font-bold group-hover:text-white transition-colors">{featured.display_name}</h2>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 bg-violet-500/20 px-3 py-1 rounded-full border border-violet-300/30">
                    {featured.experience_level}
                  </span>
                </div>
                <p className="font-mono text-xs text-white/40 mb-3">@{featured.username}</p>
                <p className="text-sm text-white/50 leading-relaxed mb-4 line-clamp-2">{featured.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {featured.skills.map((s) => (
                    <span key={s} className="font-mono text-[10px] text-white/65 border border-white/10 bg-white/4 px-2.5 py-1 rounded-full">
                      #{s}
                    </span>
                  ))}
                </div>
              </div>
              <span className="hidden sm:inline relative text-sm text-white/40 group-hover:text-white transition-colors flex-shrink-0 flex items-center gap-1">
                View Profile
                <span className="text-white/60">→</span>
              </span>
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 flex items-center gap-2">
                <span className="text-cyan-300"><IconUsers /></span>
                Creators
              </p>
              <span className="font-mono text-[10px] text-white/30">{otherProfiles.length}</span>
            </div>
            <div className="space-y-3">
              {otherProfiles.map((profile) => (
                <Link
                  key={profile._id}
                  to={`/profile/${profile.username}`}
                  className="group flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-white/2 hover:bg-white/4 transition-all duration-300"
                >
                  <Avatar src={profile.avatar_url} alt={profile.display_name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm group-hover:text-white transition-colors truncate">{profile.display_name}</p>
                    <p className="font-mono text-[10px] text-white/40">@{profile.username}</p>
                  </div>
                  <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-300/30 flex-shrink-0">
                    {profile.experience_level}
                  </span>
                </Link>
              ))}
              {otherProfiles.length === 0 && (
                <div className="rounded-xl border border-white/10 bg-white/2 p-6 text-sm text-white/45">
                  More creators will appear here as the community grows.
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 flex items-center gap-2">
                <span className="text-fuchsia-300"><IconImage /></span>
                Recent Works
              </p>
              <span className="font-mono text-[10px] text-white/30">{portfolioItems.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {portfolioItems.slice(0, 6).map((item) => (
                <Link
                  key={item._id}
                  to={`/portfolio/${item._id}`}
                  className="group relative overflow-hidden rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300"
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
              {portfolioItems.length === 0 && (
                <div className="col-span-2 rounded-xl border border-white/10 bg-white/2 p-6 text-sm text-white/45">
                  No portfolio works yet. Check back soon.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
