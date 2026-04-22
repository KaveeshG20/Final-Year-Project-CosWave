import { useParams, Link } from 'react-router-dom';
import { useProfile } from '../../hooks/useProfile';
import { usePortfolioFeed } from '../../hooks/usePortfolio';
import { useAchievements } from '../../hooks/useAchievements';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import SectionWrapper from '../../components/layout/SectionWrapper';

function IconBriefcase() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
    </svg>
  );
}

function IconStar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l2.7 5.6L21 9.5l-4.5 4.4L17.6 21 12 18l-5.6 3 1.1-7.1L3 9.5l6.3-.9L12 3z" />
    </svg>
  );
}

function IconLinkShape() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 13a5 5 0 007.1 0l2.8-2.8a5 5 0 10-7.1-7.1L10 5" />
      <path d="M14 11a5 5 0 00-7.1 0L4.1 13.8a5 5 0 107.1 7.1L14 19" />
    </svg>
  );
}

function IconAward() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="5" />
      <path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5" />
    </svg>
  );
}

export default function ProfileHeroSection() {
  const { username } = useParams<{ username: string }>();
  const { profile, loading, error } = useProfile(username);
  const { data: achievementData } = useAchievements(username);
  const { items: portfolioItems } = usePortfolioFeed();
  const currentUser = useAuthStore((s) => s.user);
  const isOwner = profile?.user_id === currentUser?._id;

  if (loading) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex items-center justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (error || !profile) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/50">Profile not found</p>
          <Link to="/explore" className="text-sm text-white/40 hover:text-white transition-colors font-mono">Browse creators</Link>
        </div>
      </SectionWrapper>
    );
  }

  // Respect profile visibility - private profiles only visible to owner
  if (profile.visibility === 'private' && !isOwner) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/50 font-display text-xl font-black">Private Profile</p>
          <p className="text-white/40 text-sm">This creator has set their profile to private.</p>
          <Link to="/explore" className="text-sm text-white/40 hover:text-white transition-colors font-mono">Browse public creators</Link>
        </div>
      </SectionWrapper>
    );
  }

  const userPortfolio = portfolioItems.filter((i) => i.user_id === profile.user_id);
  const socialEntries = Object.entries(profile.social_links || {}).filter(([, v]) => v);
  const earnedBadges = (achievementData?.badges || []).filter((badge) => badge.is_earned);

  return (
    <SectionWrapper>
      <div className="py-8 space-y-8">
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 flex items-center gap-2">
          <span className="text-violet-300"><IconStar /></span>
          Creator Profile
        </p>

        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 p-6 sm:p-8">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-violet-500/12 via-transparent to-cyan-500/12" />
          <div className="relative flex flex-col sm:flex-row items-start gap-6">
            <Avatar src={profile.avatar_url} alt={profile.display_name} size="xl" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">{profile.display_name}</h1>
                {isOwner && (
                  <Link to="/profile/edit" className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 bg-violet-500/20 px-3 py-1 rounded-full border border-violet-300/30 hover:text-white transition-colors self-start">
                    Edit Profile
                  </Link>
                )}
              </div>
              <p className="font-mono text-sm text-white/50 mb-3">@{profile.username}</p>
              <p className="text-white/65 max-w-2xl leading-relaxed mb-4">{profile.bio || 'No bio added yet.'}</p>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-100 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-300/30">
                  {profile.experience_level}
                </span>
                <span className="text-xs text-white/50 font-mono flex items-center gap-1">
                  <IconBriefcase />
                  {userPortfolio.length} works
                </span>
                {achievementData && (
                  <span className="text-xs text-white/50 font-mono flex items-center gap-1">
                    <IconAward />
                    {achievementData.total_points} points
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border border-white/10 bg-gradient-to-br from-fuchsia-500/10 to-white/[0.01]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1 flex items-center gap-2">
              <IconBriefcase />
              Works
            </p>
            <p className="font-display font-black text-white text-2xl">{userPortfolio.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-gradient-to-br from-cyan-500/10 to-white/[0.01]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1 flex items-center gap-2">
              <IconStar />
              Skills
            </p>
            <p className="font-display font-black text-white text-2xl">{profile.skills.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-gradient-to-br from-violet-500/10 to-white/[0.01]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1 flex items-center gap-2">
              <IconAward />
              Level
            </p>
            <p className="font-display font-black text-white text-2xl capitalize">{profile.experience_level}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/10 bg-gradient-to-br from-emerald-500/10 to-white/[0.01]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1 flex items-center gap-2">
              <IconLinkShape />
              Links
            </p>
            <p className="font-display font-black text-white text-2xl">{socialEntries.length}</p>
          </div>
        </div>

        {achievementData && (
          <div className="rounded-xl border border-white/10 bg-white/2 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 flex items-center gap-2">
                <IconAward />
                Achievements
              </h3>
              <span className="font-mono text-[10px] text-white/35">
                {achievementData.earned_count}/{achievementData.total_count} unlocked
              </span>
            </div>
            {earnedBadges.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map((badge) => (
                  <span
                    key={badge._id}
                    title={badge.description}
                    className="font-mono text-[10px] text-white/80 border border-amber-300/30 bg-amber-500/15 px-2.5 py-1 rounded-full"
                  >
                    {badge.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-white/35">No badges unlocked yet.</p>
            )}
          </div>
        )}

        {profile.skills.length > 0 && (
          <div className="rounded-xl border border-white/10 bg-white/2 p-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-3 flex items-center gap-2">
              <IconStar />
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span key={skill} className="font-mono text-[10px] text-white/65 border border-white/10 bg-white/4 px-2.5 py-1 rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {socialEntries.length > 0 && (
          <div className="rounded-xl border border-white/10 bg-white/2 p-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-3 flex items-center gap-2">
              <IconLinkShape />
              Links
            </h3>
            <div className="flex flex-wrap gap-3">
              {socialEntries.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/50 hover:text-white transition-colors capitalize font-mono border border-white/10 bg-white/4 px-3 py-1.5 rounded-full"
                >
                  {platform}
                </a>
              ))}
            </div>
          </div>
        )}

        {userPortfolio.length > 0 && (
          <div className="pt-2">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-4 flex items-center gap-2">
              <IconBriefcase />
              Portfolio
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userPortfolio.map((item) => (
                <Link key={item._id} to={`/portfolio/${item._id}`} className="group relative overflow-hidden rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 bg-white/2">
                  <div className="aspect-[4/3] overflow-hidden bg-surface">
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold text-sm text-white/90">{item.title}</p>
                    <p className="text-xs text-white/45 font-mono">{item.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
