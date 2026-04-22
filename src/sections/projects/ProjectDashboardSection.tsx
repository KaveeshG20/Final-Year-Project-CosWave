import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProject, useProjectCRUD } from '../../hooks/useProjects';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { formatDate, isOverdue, isDueSoon } from '../../utils/formatDate';

const ROLE_COLORS: Record<string, string> = {
  owner:  '#818cf8',
  member: '#fbbf24',
  viewer: '#94a3b8',
};

function daysFromNow(date?: string | null) {
  if (!date) return null;
  const diff = Math.round((new Date(date).getTime() - Date.now()) / 86400000);
  return diff;
}

export default function ProjectDashboardSection() {
  const { id } = useParams<{ id: string }>();
  const { project, members, loading, error, refetch } = useProject(id);
  const user = useAuthStore((s) => s.user);
  const { remove, invite, removeMember } = useProjectCRUD();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'viewer'>('member');
  const [inviting, setInviting] = useState(false);

  if (loading) return (
    <SectionWrapper>
      <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
    </SectionWrapper>
  );

  if (error || !project) return (
    <SectionWrapper>
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-white/40">{error || 'Project not found'}</p>
        <Link to="/projects" className="text-sm text-white/40 hover:text-white transition-colors font-mono">← Back to projects</Link>
      </div>
    </SectionWrapper>
  );

  const isOwner  = user?._id === project.owner_id;
  const overdue  = isOverdue(project.deadline);
  const dueSoon  = isDueSoon(project.deadline);
  const days     = daysFromNow(project.deadline);
  const stats    = project.task_stats;
  const total    = stats?.total || 0;
  const progress = stats?.progress || 0;

  const deadlineColor = overdue ? '#f87171' : dueSoon ? '#fbbf24' : '#ffffff';

  const handleDelete = async () => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try { await remove(project._id); addToast('Project deleted', 'success'); navigate('/projects'); }
    catch { addToast('Failed to delete', 'error'); }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      await invite(project._id, { email: inviteEmail, role: inviteRole });
      addToast('Member invited!', 'success');
      setShowInvite(false); setInviteEmail(''); refetch();
    } catch { addToast('Failed to invite', 'error'); }
    finally { setInviting(false); }
  };

  return (
    <SectionWrapper>
      <div className="py-8 max-w-4xl mx-auto">

        {/* Breadcrumb */}
        <div className="mb-8">
          <Link className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono" to="/projects">
            ← Back to Projects
          </Link>
        </div>

        {/* ── Header ───────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 mb-10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight">{project.title}</h1>
              <span
                className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border"
                style={{
                  color: project.visibility === 'public' ? '#34d399' : '#94a3b8',
                  borderColor: project.visibility === 'public' ? 'rgba(52,211,153,0.25)' : 'rgba(148,163,184,0.2)',
                  background: project.visibility === 'public' ? 'rgba(52,211,153,0.08)' : 'rgba(148,163,184,0.06)',
                }}
              >
                {project.visibility}
              </span>
            </div>
            {project.description && (
              <p className="text-white/45 leading-relaxed max-w-xl">{project.description}</p>
            )}
          </div>

          {isOwner && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => navigate(`/projects/${project._id}/edit`)}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-lg border border-white/[0.1] text-white/60 hover:text-white hover:border-white/30 transition-all duration-200"
              >
                Edit
              </button>
              <button
                onClick={() => setShowInvite(true)}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-lg border border-white/[0.1] text-white/60 hover:text-white hover:border-white/30 transition-all duration-200"
              >
                + Invite
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-lg border border-red-400/20 text-red-400/60 hover:text-red-400 hover:border-red-400/40 transition-all duration-200"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {/* ── Stats row ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {/* Deadline */}
          <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center mb-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: deadlineColor }}>
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <p className="font-display text-lg font-bold leading-tight" style={{ color: deadlineColor }}>
              {formatDate(project.deadline)}
            </p>
            {days !== null && (
              <p className="font-mono text-[10px] mt-0.5" style={{ color: deadlineColor + 'aa' }}>
                {overdue ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d left`}
              </p>
            )}
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/30 mt-1">Deadline</p>
          </div>

          {/* Members */}
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center mb-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <p className="font-display text-3xl font-black text-white leading-none">{members.length}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/30 mt-2">Members</p>
          </div>

          {/* Tasks */}
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center mb-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.8">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
            <p className="font-display text-3xl font-black text-white leading-none">{total}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/30 mt-2">Tasks</p>
          </div>

          {/* Progress */}
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center mb-3">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="1.8">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            </div>
            <p className="font-display text-3xl font-black leading-none" style={{
              background: 'linear-gradient(135deg, #818cf8, #34d399)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              {progress}%
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/30 mt-2">Progress</p>
          </div>
        </div>

        {/* ── Progress bar ──────────────────────────────────────────── */}
        {total > 0 && stats && (
          <div className="mb-8 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">Progress</p>
              <span className="font-mono text-xs font-bold text-white/60">{progress}%</span>
            </div>

            {/* Segmented bar */}
            <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden flex gap-0.5 mb-4">
              {stats.done > 0 && (
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(stats.done / total) * 100}%`, background: '#34d399' }} />
              )}
              {stats.in_progress > 0 && (
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(stats.in_progress / total) * 100}%`, background: '#fbbf24' }} />
              )}
              {stats.todo > 0 && (
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(stats.todo / total) * 100}%`, background: 'rgba(129,140,248,0.4)' }} />
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-5">
              {[
                { label: 'Todo', count: stats.todo, color: '#818cf8' },
                { label: 'In Progress', count: stats.in_progress, color: '#fbbf24' },
                { label: 'Done', count: stats.done, color: '#34d399' },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="font-mono text-[10px] text-white/40">{label}</span>
                  <span className="font-mono text-[10px] font-bold" style={{ color }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Open Task Board CTA ───────────────────────────────────── */}
        <div className="mb-10">
          <Link
            to={`/projects/${project._id}/tasks`}
            className="group flex items-center justify-between p-5 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/20 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/[0.06] flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                  <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
                </svg>
              </div>
              <div>
                <p className="font-display font-bold text-sm">Open Task Board</p>
                <p className="font-mono text-[10px] text-white/40 mt-0.5">Drag, drop and manage tasks</p>
              </div>
            </div>
            <svg className="w-5 h-5 text-white/30 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>

        {/* ── Team Members ──────────────────────────────────────────── */}
        <div className="border-t border-white/[0.06] pt-8">
          <div className="flex items-center justify-between mb-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/40">Team Members</p>
            {isOwner && (
              <button
                onClick={() => setShowInvite(true)}
                className="text-[10px] font-mono uppercase tracking-wider text-white/40 hover:text-white transition-colors flex items-center gap-1"
              >
                + Add member
              </button>
            )}
          </div>

          <div className="space-y-2">
            {members.map((member) => (
              <div
                key={member._id}
                className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={member.avatar_url} alt={member.display_name || 'User'} size="sm" />
                  <div>
                    <p className="text-sm font-medium">{member.display_name || 'Unknown'}</p>
                    <p className="text-xs text-white/30 font-mono">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 rounded-full font-bold"
                    style={{
                      color: ROLE_COLORS[member.role] ?? '#94a3b8',
                      background: (ROLE_COLORS[member.role] ?? '#94a3b8') + '18',
                      border: `1px solid ${(ROLE_COLORS[member.role] ?? '#94a3b8')}30`,
                    }}
                  >
                    {member.role}
                  </span>
                  {isOwner && member.role !== 'owner' && (
                    <button
                      onClick={async () => {
                        if (!confirm(`Remove ${member.display_name || 'this member'}?`)) return;
                        try { await removeMember(project._id, member.user_id); addToast('Member removed', 'success'); refetch(); }
                        catch { addToast('Failed to remove', 'error'); }
                      }}
                      className="opacity-0 group-hover:opacity-100 text-[10px] font-mono text-white/30 hover:text-red-400 transition-all duration-200"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Invite Modal ──────────────────────────────────────────── */}
        <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Member">
          <div className="space-y-4">
            <Input label="Email" placeholder="user@coswave.lk" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Role</label>
              <select
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                value={inviteRole} onChange={(e) => setInviteRole(e.target.value as 'member' | 'viewer')}
              >
                <option value="member">Member - can create &amp; edit tasks</option>
                <option value="viewer">Viewer - read only</option>
              </select>
            </div>
            <div className="text-xs text-white/40 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 font-mono">
              <p className="text-white/50 mb-1">Demo accounts:</p>
              <p>naruto@coswave.lk · hinata@coswave.lk · rem@coswave.lk</p>
            </div>
            <Button onClick={handleInvite} loading={inviting} fullWidth>Send Invite</Button>
          </div>
        </Modal>

      </div>
    </SectionWrapper>
  );
}
