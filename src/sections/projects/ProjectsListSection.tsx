import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import { formatDate, isDueSoon, isOverdue } from '../../utils/formatDate';
import type { Project } from '../../types/project.types';

const ROLE_COLORS: Record<string, string> = {
  owner:  '#818cf8',
  member: '#fbbf24',
  viewer: '#94a3b8',
};

function ProjectCard({ project }: { project: Project }) {
  const overdue  = isOverdue(project.deadline);
  const dueSoon  = isDueSoon(project.deadline);
  const stats    = project.task_stats;
  const progress = stats?.progress ?? 0;
  const isOwner  = project.my_role === 'owner';

  return (
    <Link
      to={`/projects/${project._id}`}
      className="group block rounded-xl border border-white/[0.06] bg-white/[0.015] hover:bg-white/[0.03] hover:border-white/[0.12] transition-all duration-250 overflow-hidden"
    >
      {/* Top accent strip - colored by progress */}
      <div className="h-0.5 w-full" style={{
        background: progress === 100
          ? '#34d399'
          : progress > 0
          ? `linear-gradient(90deg, #818cf8 0%, #fbbf24 ${progress}%, rgba(255,255,255,0.06) ${progress}%)`
          : 'rgba(255,255,255,0.04)',
      }} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <h3 className="font-display font-bold text-base group-hover:text-white transition-colors truncate">{project.title}</h3>
            <span
              className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full flex-shrink-0"
              style={{
                color: project.visibility === 'public' ? '#34d399' : '#94a3b8',
                background: project.visibility === 'public' ? 'rgba(52,211,153,0.1)' : 'rgba(148,163,184,0.08)',
                border: `1px solid ${project.visibility === 'public' ? 'rgba(52,211,153,0.2)' : 'rgba(148,163,184,0.15)'}`,
              }}
            >
              {project.visibility}
            </span>
          </div>

          {/* Role badge (only if member) */}
          {project.my_role && (
            <span
              className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full font-bold flex-shrink-0"
              style={{
                color: ROLE_COLORS[project.my_role] ?? '#94a3b8',
                background: (ROLE_COLORS[project.my_role] ?? '#94a3b8') + '18',
                border: `1px solid ${(ROLE_COLORS[project.my_role] ?? '#94a3b8')}30`,
              }}
            >
              {isOwner ? '★ ' : ''}{project.my_role}
            </span>
          )}
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-sm text-white/40 line-clamp-1 mb-4">{project.description}</p>
        )}

        {/* Footer row */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Progress bar */}
          {stats && stats.total > 0 ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden max-w-[120px]">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${progress}%`,
                    background: progress === 100 ? '#34d399' : 'linear-gradient(90deg, #818cf8, #fbbf24)',
                  }}
                />
              </div>
              <span className="font-mono text-[10px] text-white/35 whitespace-nowrap">
                {stats.done}/{stats.total}
              </span>
            </div>
          ) : (
            <span className="font-mono text-[10px] text-white/25">No tasks yet</span>
          )}

          <div className="flex items-center gap-3 ml-auto text-[10px] font-mono text-white/30 whitespace-nowrap">
            {/* Owner name (for discover tab) */}
            {!project.is_member && project.owner_name && (
              <span className="text-white/40">by {project.owner_name}</span>
            )}
            {/* Member count */}
            {project.member_count !== undefined && (
              <span className="flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                </svg>
                {project.member_count}
              </span>
            )}
            {/* Deadline */}
            {project.deadline && (
              <span className={overdue ? 'text-red-400/70' : dueSoon ? 'text-amber-400/70' : ''}>
                {overdue ? '⚠ ' : ''}{formatDate(project.deadline)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function EmptyState({ tab }: { tab: 'mine' | 'discover' }) {
  return (
    <div className="text-center py-16 rounded-xl border border-dashed border-white/[0.06]">
      <div className="w-12 h-12 rounded-full border border-white/[0.08] flex items-center justify-center mx-auto mb-4">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/20">
          {tab === 'mine'
            ? <><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></>
            : <><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></>
          }
        </svg>
      </div>
      {tab === 'mine' ? (
        <>
          <p className="text-white/40 text-sm mb-2">No projects yet</p>
          <Link to="/projects/new" className="font-mono text-[11px] text-white/30 hover:text-white transition-colors underline">
            Create your first project
          </Link>
        </>
      ) : (
        <p className="text-white/40 text-sm">No public projects from other users</p>
      )}
    </div>
  );
}

export default function ProjectsListSection() {
  const { projects, loading, error } = useProjects();
  const [tab, setTab] = useState<'mine' | 'discover'>('mine');

  const myProjects       = projects.filter((p) => p.is_member);
  const publicProjects   = projects.filter((p) => !p.is_member);

  if (loading) return (
    <SectionWrapper>
      <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
    </SectionWrapper>
  );

  if (error) return (
    <SectionWrapper>
      <div className="py-20 text-center rounded-xl border border-white/[0.06]">
        <p className="text-white/40">{error}</p>
      </div>
    </SectionWrapper>
  );

  const displayed = tab === 'mine' ? myProjects : publicProjects;

  return (
    <SectionWrapper>
      <div className="py-8">

        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Projects</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight">Projects</h1>
            <p className="text-white/40 text-sm mt-1 font-mono">
              {myProjects.length} joined · {publicProjects.length} public
            </p>
          </div>
          <Link
            to="/projects/new"
            className="flex-shrink-0 bg-white text-black px-5 py-2.5 text-sm font-display font-medium rounded-lg hover:bg-transparent hover:text-white border border-white transition-all duration-300"
          >
            + New Project
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl border border-white/[0.06] bg-white/[0.02] w-fit mb-8">
          {([
            { key: 'mine',     label: 'My Projects',   count: myProjects.length },
            { key: 'discover', label: 'Discover',       count: publicProjects.length },
          ] as const).map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 flex items-center gap-2 ${
                tab === key
                  ? 'bg-white text-black font-bold'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                tab === key ? 'bg-black/10' : 'bg-white/[0.06] text-white/30'
              }`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Project grid */}
        {displayed.length === 0 ? (
          <EmptyState tab={tab} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayed.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}

      </div>
    </SectionWrapper>
  );
}
