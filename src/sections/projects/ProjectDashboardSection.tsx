import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProject, useProjectCRUD } from '../../hooks/useProjects';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { formatDate, isOverdue, isDueSoon } from '../../utils/formatDate';

export default function ProjectDashboardSection() {
  const { id } = useParams<{ id: string }>();
  const { project, members, loading, refetch } = useProject(id);
  const user = useAuthStore((s) => s.user);
  const { remove, invite, removeMember } = useProjectCRUD(user?._id);
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'member' | 'viewer'>('member');
  const [inviting, setInviting] = useState(false);

  if (loading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (!project) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/40">Project not found</p>
          <Link to="/projects" className="text-sm underline text-white/40 hover:text-white transition-colors">Back to projects</Link>
        </div>
      </SectionWrapper>
    );
  }

  const isOwner = user?._id === project.owner_id;
  const overdue = isOverdue(project.deadline);
  const dueSoon = isDueSoon(project.deadline);

  const handleDelete = async () => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await remove(project._id);
      addToast('Project deleted', 'success');
      navigate('/projects');
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      await invite(project._id, { email: inviteEmail, role: inviteRole });
      addToast('Member invited!', 'success');
      setShowInvite(false);
      setInviteEmail('');
      refetch();
    } catch {
      addToast('Failed to invite', 'error');
    } finally {
      setInviting(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Link className="group inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono" to="/projects">
            <span>&larr;</span> Back to Projects
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">{project.title}</h1>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">
                {project.visibility}
              </span>
            </div>
            <p className="text-white/50 max-w-xl">{project.description}</p>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${project._id}/edit`)}>Edit</Button>
              <Button variant="outline" size="sm" onClick={() => setShowInvite(true)}>Invite</Button>
              <Button variant="ghost" size="sm" onClick={handleDelete}>Delete</Button>
            </div>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] text-center">
            <p className={`font-display text-2xl font-bold ${overdue ? 'text-red-400/80' : dueSoon ? 'text-yellow-400/80' : 'text-white'}`}>
              {formatDate(project.deadline)}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-1">Deadline</p>
          </div>
          <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] text-center">
            <p className="font-display text-2xl font-bold text-white">{members.length}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-1">Members</p>
          </div>
          <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] text-center">
            <p className="font-display text-2xl font-bold text-white">{project.task_stats?.total || 0}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-1">Tasks</p>
          </div>
          <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] text-center">
            <p className="font-display text-2xl font-bold text-white">{project.task_stats?.progress || 0}%</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mt-1">Progress</p>
          </div>
        </div>

        {/* Progress */}
        {project.task_stats && project.task_stats.total > 0 && (
          <div className="mb-8 p-5 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <ProgressBar value={project.task_stats.progress} showLabel />
            <div className="flex gap-4 mt-3 text-xs font-mono text-white/40">
              <span>Todo: {project.task_stats.todo}</span>
              <span>In Progress: {project.task_stats.in_progress}</span>
              <span>Done: {project.task_stats.done}</span>
            </div>
          </div>
        )}

        {/* Task Board Link */}
        <div className="mb-8">
          <Link
            to={`/projects/${project._id}/tasks`}
            className="inline-block bg-white text-black px-6 py-3 font-display text-sm font-medium rounded-lg hover:bg-transparent hover:text-white border border-white transition-all duration-300"
          >
            Open Task Board &rarr;
          </Link>
        </div>

        {/* Members */}
        <div className="border-t border-white/[0.06] pt-6 mt-6">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45 mb-4">Team Members</h3>
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member._id} className="flex items-center justify-between p-4 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300">
                <div className="flex items-center gap-3">
                  <Avatar src={member.avatar_url} alt={member.display_name || 'User'} size="sm" />
                  <div>
                    <p className="text-sm font-medium">{member.display_name || 'Unknown'}</p>
                    <p className="text-xs text-white/40 font-mono">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">
                    {member.role}
                  </span>
                  {isOwner && member.role !== 'owner' && (
                    <button
                      onClick={async () => {
                        if (!confirm(`Remove ${member.display_name || 'this member'}?`)) return;
                        try {
                          await removeMember(project._id, member.user_id);
                          addToast('Member removed', 'success');
                          refetch();
                        } catch {
                          addToast('Failed to remove member', 'error');
                        }
                      }}
                      className="text-xs text-white/40 hover:text-red-400/80 font-mono border border-white/[0.06] hover:border-red-400/40 px-2 py-1 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite Modal */}
        <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Member">
          <div className="space-y-4">
            <Input
              label="Email"
              placeholder="user@coswave.lk"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Role</label>
              <select
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'member' | 'viewer')}
              >
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
            <div className="pt-2 text-xs text-white/40 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="font-mono mb-1 text-white/50">Demo hint:</p>
              <p>Try: naruto@coswave.lk, hinata@coswave.lk, rem@coswave.lk</p>
            </div>
            <Button onClick={handleInvite} loading={inviting} fullWidth>Send Invite</Button>
          </div>
        </Modal>
      </div>
    </SectionWrapper>
  );
}
