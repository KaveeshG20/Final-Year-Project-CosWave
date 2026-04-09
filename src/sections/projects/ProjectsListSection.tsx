import { Link } from 'react-router-dom';
import { useProjects } from '../../hooks/useProjects';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import ProgressBar from '../../components/ui/ProgressBar';
import { formatDate, isDueSoon, isOverdue } from '../../utils/formatDate';

export default function ProjectsListSection() {
  const user = useAuthStore((s) => s.user);
  const { projects, loading } = useProjects(user?._id);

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
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Projects</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">My Projects</h1>
          <Link
            to="/projects/new"
            className="bg-white text-black px-5 py-2.5 text-sm font-display font-medium rounded-lg hover:bg-transparent hover:text-white border border-white transition-all duration-300"
          >
            + New Project
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-20 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-white/40 mb-4">No projects yet</p>
            <Link to="/projects/new" className="text-sm underline hover:text-white text-white/40 transition-colors">Create your first project</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => {
              const overdue = isOverdue(project.deadline);
              const dueSoon = isDueSoon(project.deadline);
              return (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="group block p-5 rounded-lg border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-lg font-bold group-hover:text-white transition-colors">{project.title}</h3>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 bg-white/[0.06] px-3 py-1 rounded-full border border-white/[0.08]">
                        {project.visibility}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-white/40 font-mono">
                      <span className={overdue ? 'text-red-400/80' : dueSoon ? 'text-yellow-400/80' : ''}>
                        {overdue ? 'Overdue' : dueSoon ? 'Due soon' : ''} {formatDate(project.deadline)}
                      </span>
                      {project.member_count !== undefined && (
                        <span>{project.member_count} members</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-white/50 mb-3 line-clamp-1">{project.description}</p>
                  {project.task_stats && (
                    <div className="flex items-center gap-4">
                      <div className="flex-1 max-w-xs">
                        <ProgressBar value={project.task_stats.progress} />
                      </div>
                      <span className="text-xs font-mono text-white/40">
                        {project.task_stats.done}/{project.task_stats.total} tasks
                      </span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
