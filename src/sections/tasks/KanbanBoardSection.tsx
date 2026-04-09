import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTasks } from '../../hooks/useTasks';
import { useProject } from '../../hooks/useProjects';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Avatar from '../../components/ui/Avatar';
import { formatDate, isOverdue, isDueSoon } from '../../utils/formatDate';
import type { Task, TaskStatus } from '../../types/task.types';

const columns: { status: TaskStatus; label: string }[] = [
  { status: 'todo', label: 'Todo' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
];

export default function KanbanBoardSection() {
  const { id: projectId } = useParams<{ id: string }>();
  const { project, members } = useProject(projectId);
  const { addToast } = useUIStore();
  const currentUser = useAuthStore((s) => s.user);
  const { tasks, loading, create, update, updateStatus, remove } = useTasks(projectId, currentUser?._id);

  // Derive current user's project role
  const myMembership = members.find((m) => m.user_id === currentUser?._id);
  const myRole = myMembership?.role || 'viewer';
  const isOwner = myRole === 'owner';
  const canEdit = myRole === 'owner' || myRole === 'member'; // owner + member can create/edit tasks
  const isViewer = myRole === 'viewer';

  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [creating, setCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleCreate = async () => {
    if (!newTitle) return;
    setCreating(true);
    try {
      await create({
        title: newTitle,
        description: newDesc,
        due_date: newDate || new Date().toISOString(),
        assigned_to: newAssignee || undefined,
      });
      addToast('Task created!', 'success');
      setShowCreate(false);
      setNewTitle('');
      setNewDesc('');
      setNewDate('');
      setNewAssignee('');
    } catch {
      addToast('Failed to create task', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await updateStatus(taskId, status);
    } catch {
      addToast('Failed to update', 'error');
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await remove(taskId);
      addToast('Task deleted', 'success');
      setSelectedTask(null);
    } catch {
      addToast('Failed to delete', 'error');
    }
  };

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
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Link className="group inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono" to={`/projects/${projectId}`}>
            <span>&larr;</span> Back to Project
          </Link>
        </div>

        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Tasks</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-1">Task Board</h1>
            {project && <p className="text-white/50 text-sm">{project.title}</p>}
            {myMembership && (
              <p className="text-xs font-mono text-white/40 mt-1">
                Your role: <span className="text-white font-bold uppercase">{myRole}</span>
                {isViewer && <span className="text-white/40 ml-2">- read only</span>}
              </p>
            )}
          </div>
          {canEdit && (
            <Button onClick={() => setShowCreate(true)}>+ Add Task</Button>
          )}
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-white">{col.label}</h3>
                  <span className="font-mono text-[10px] text-white/40 bg-white/[0.06] px-2 py-0.5 rounded-full">{columnTasks.length}</span>
                </div>
                <div className="space-y-3 min-h-[200px]">
                  {columnTasks.map((task) => {
                    const overdue = isOverdue(task.due_date);
                    const dueSoon = isDueSoon(task.due_date);
                    return (
                      <div
                        key={task._id}
                        onClick={() => setSelectedTask(task)}
                        className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-300 cursor-pointer"
                      >
                        <p className="text-sm font-medium mb-2">{task.title}</p>
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-mono ${overdue ? 'text-red-400/80' : dueSoon ? 'text-yellow-400/80' : 'text-white/40'}`}>
                            {formatDate(task.due_date)}
                          </span>
                          {task.assignee_avatar && (
                            <Avatar src={task.assignee_avatar} alt={task.assignee_name || ''} size="sm" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Create Task Modal */}
        <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Task">
          <div className="space-y-4">
            <Input label="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Task title" />
            <Textarea label="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Optional description" />
            <Input label="Due Date" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
            {members.length > 0 && (
              <div>
                <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Assign To</label>
                <select
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.display_name || m.email || 'Unknown'}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <Button onClick={handleCreate} loading={creating} fullWidth>Create Task</Button>
          </div>
        </Modal>

        {/* Task Detail Modal */}
        <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title="Task Details">
          {selectedTask && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-lg mb-1">{selectedTask.title}</h3>
                <p className="text-sm text-white/50">{selectedTask.description || 'No description'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                  <p className="text-xs text-white/40 font-mono mb-1">Status</p>
                  <Badge>{selectedTask.status.replace('_', ' ')}</Badge>
                </div>
                <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                  <p className="text-xs text-white/40 font-mono mb-1">Due</p>
                  <p>{formatDate(selectedTask.due_date)}</p>
                </div>
                {selectedTask.assignee_name && (
                  <div className="col-span-2 p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                    <p className="text-xs text-white/40 font-mono mb-1">Assigned to</p>
                    <p>{selectedTask.assignee_name}</p>
                  </div>
                )}
                {isOwner && members.length > 0 && (
                  <div className="col-span-2">
                    <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Reassign (Owner only)</label>
                    <select
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                      value={selectedTask.assigned_to || ''}
                      onChange={async (e) => {
                        const assignee = e.target.value || undefined;
                        try {
                          await update(selectedTask._id, { assigned_to: assignee });
                          const m = members.find(m => m.user_id === assignee);
                          setSelectedTask({ ...selectedTask, assigned_to: assignee, assignee_name: m?.display_name, assignee_avatar: m?.avatar_url });
                          addToast('Task reassigned', 'success');
                        } catch { addToast('Failed to reassign', 'error'); }
                      }}
                    >
                      <option value="">Unassigned</option>
                      {members.map((m) => (
                        <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || 'Unknown'}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {canEdit && (
                <div className="border-t border-white/[0.06] pt-4">
                  <p className="text-xs text-white/40 font-mono mb-2">
                    Move to:
                    {isViewer && <span className="text-red-400/80 ml-2">(Viewer - read only)</span>}
                  </p>
                  <div className="flex gap-2">
                    {columns.map((col) => (
                      <button
                        key={col.status}
                        disabled={selectedTask.status === col.status}
                        onClick={() => {
                          handleStatusChange(selectedTask._id, col.status);
                          setSelectedTask({ ...selectedTask, status: col.status });
                        }}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-300 ${
                          selectedTask.status === col.status
                            ? 'bg-white text-black border-white'
                            : 'border-white/[0.06] text-white/50 hover:text-white hover:border-white/[0.12] hover:bg-white/[0.04]'
                        }`}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isOwner && (
                <div className="pt-2">
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedTask._id)}>Delete Task</Button>
                </div>
              )}
              {!isOwner && !isViewer && selectedTask.assigned_to === currentUser?._id && (
                <div className="pt-2">
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedTask._id)}>Delete Task</Button>
                </div>
              )}
              {isViewer && (
                <p className="text-xs text-white/40 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-center">Viewer - read only access</p>
              )}
            </div>
          )}
        </Modal>
      </div>
    </SectionWrapper>
  );
}
