import { useParams, Link } from 'react-router-dom';
import { useProfile } from '../../hooks/useProfile';
import { usePortfolioFeed } from '../../hooks/usePortfolio';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../../components/ui/Avatar';
import Spinner from '../../components/ui/Spinner';
import SectionWrapper from '../../components/layout/SectionWrapper';

export default function ProfileHeroSection() {
  const { username } = useParams<{ username: string }>();
  const { profile, loading, error } = useProfile(username);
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

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Label */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-6">Creator Profile</p>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <Avatar src={profile.avatar_url} alt={profile.display_name} size="xl" />
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">{profile.display_name}</h1>
              {isOwner && (
                <Link to="/profile/edit" className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08] hover:text-white hover:border-white/20 transition-colors self-start">
                  Edit Profile
                </Link>
              )}
            </div>
            <p className="font-mono text-sm text-white/50 mb-3">@{profile.username}</p>
            <p className="text-white/60 max-w-lg leading-relaxed mb-4">{profile.bio}</p>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">{profile.experience_level}</span>
              <span className="text-xs text-white/40 font-mono">{userPortfolio.length} works</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Works</p>
            <p className="font-display font-bold text-white text-xl">{userPortfolio.length}</p>
          </div>
          <div className="p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Skills</p>
            <p className="font-display font-bold text-white text-xl">{profile.skills.length}</p>
          </div>
          <div className="p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Level</p>
            <p className="font-display font-bold text-white text-xl capitalize">{profile.experience_level}</p>
          </div>
          <div className="p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Links</p>
            <p className="font-display font-bold text-white text-xl">{socialEntries.length}</p>
          </div>
        </div>

        {/* Skills */}
        {profile.skills.length > 0 && (
          <div className="mb-8">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span key={skill} className="font-mono text-[10px] text-white/50 border border-white/[0.08] px-2.5 py-1 rounded-full">{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Social Links */}
        {socialEntries.length > 0 && (
          <div className="mb-8">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-3">Links</h3>
            <div className="flex flex-wrap gap-4">
              {socialEntries.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/40 hover:text-white transition-colors capitalize font-mono"
                >
                  {platform} &nearr;
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio Grid */}
        {userPortfolio.length > 0 && (
          <div className="border-t border-white/[0.06] pt-6 mt-6">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-4">Portfolio</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {userPortfolio.map((item) => (
                <Link key={item._id} to={`/portfolio/${item._id}`} className="group relative overflow-hidden rounded-lg border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300">
                  <div className="aspect-[4/3] overflow-hidden bg-surface">
                    <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="font-display font-bold text-sm">{item.title}</p>
                    <p className="text-xs text-white/40 font-mono">{item.category}</p>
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
