import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext, DragOverlay, useDraggable, useDroppable,
  PointerSensor, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useTasks } from '../../hooks/useTasks';
import { useProject } from '../../hooks/useProjects';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Avatar from '../../components/ui/Avatar';
import { formatDate, isOverdue, isDueSoon } from '../../utils/formatDate';
import type { Task, TaskStatus } from '../../types/task.types';

// ─── Config ─────────────────────────────────────────────────────────────────

interface ColConfig { status: TaskStatus; label: string; color: string; dim: string }

const COLS: ColConfig[] = [
  { status: 'todo',        label: 'Todo',        color: '#818cf8', dim: 'rgba(129,140,248,0.15)' },
  { status: 'in_progress', label: 'In Progress', color: '#fbbf24', dim: 'rgba(251,191,36,0.15)'  },
  { status: 'done',        label: 'Done',        color: '#34d399', dim: 'rgba(52,211,153,0.15)'  },
];

const ROLE_COLORS: Record<string, string> = {
  owner: '#818cf8',
  member: '#fbbf24',
  viewer: '#94a3b8',
};

// ─── Icons ───────────────────────────────────────────────────────────────────

function GripIcon() {
  return (
    <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
      <circle cx="2.5" cy="2.5" r="1.5"/><circle cx="7.5" cy="2.5" r="1.5"/>
      <circle cx="2.5" cy="7"   r="1.5"/><circle cx="7.5" cy="7"   r="1.5"/>
      <circle cx="2.5" cy="11.5" r="1.5"/><circle cx="7.5" cy="11.5" r="1.5"/>
    </svg>
  );
}

function ColIcon({ status, color }: { status: TaskStatus; color: string }) {
  if (status === 'todo') return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.5" stroke={color} strokeWidth="1.5"/>
    </svg>
  );
  if (status === 'in_progress') return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.5" stroke={color} strokeWidth="1.5"/>
      <path d="M7 1.5A5.5 5.5 0 0 1 7 12.5" fill={color}/>
    </svg>
  );
  return (
    <svg width="14" height="14" viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="5.5" fill={color}/>
      <path d="M4.5 7l2 2 3-3" stroke="#000" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── Visual card (no dnd hooks) ───────────────────────────────────────────────

function CardVisual({ task, color, overlay = false }: { task: Task; color: string; overlay?: boolean }) {
  const overdue  = isOverdue(task.due_date);
  const dueSoon  = isDueSoon(task.due_date);
  return (
    <div
      style={{
        borderLeftColor: color,
        ...(overlay ? {
          boxShadow: `0 24px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08), 0 0 30px ${color}25`,
          transform: 'rotate(2deg) scale(1.04)',
        } : {}),
      }}
      className="rounded-lg border border-white/[0.07] border-l-2 bg-[#0e0e0e] p-3"
    >
      <p className="text-sm font-medium leading-snug mb-2.5 pr-5">{task.title}</p>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-mono ${overdue ? 'text-red-400' : dueSoon ? 'text-amber-400' : 'text-white/30'}`}>
          {formatDate(task.due_date)}
        </span>
        {task.assignee_avatar
          ? <Avatar src={task.assignee_avatar} alt={task.assignee_name || ''} size="sm" />
          : <span className="w-5 h-5 rounded-full border border-white/[0.08] bg-white/[0.03]" />
        }
      </div>
    </div>
  );
}

// ─── Draggable card ───────────────────────────────────────────────────────────

function DraggableCard({ task, color, canEdit, onClick }: {
  task: Task; color: string; canEdit: boolean; onClick: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task._id, disabled: !canEdit,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...attributes}
      className={`relative group/card transition-opacity duration-150 ${isDragging ? 'opacity-0' : ''}`}
    >
      {/* Grip handle - only this carries the drag listeners */}
      {canEdit && (
        <div
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-3 right-3 z-10 text-white/20 hover:text-white/60 transition-colors cursor-grab active:cursor-grabbing opacity-0 group-hover/card:opacity-100"
        >
          <GripIcon />
        </div>
      )}

      {/* Card body - click opens detail */}
      <div onClick={onClick} className="cursor-pointer hover:brightness-125 transition-all duration-150">
        <CardVisual task={task} color={color} />
      </div>
    </div>
  );
}

// ─── Droppable column ─────────────────────────────────────────────────────────

function DroppableColumn({ col, tasks, canEdit, activeId, onCardClick }: {
  col: ColConfig; tasks: Task[]; canEdit: boolean;
  activeId: string | null; onCardClick: (t: Task) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: col.status });
  const activeIsHere = activeId ? tasks.some(t => t._id === activeId) : false;
  const highlight = isOver && !activeIsHere;

  return (
    <div
      ref={setNodeRef}
      style={highlight ? { boxShadow: `inset 0 0 0 2px ${col.color}50, 0 0 24px ${col.color}12` } : {}}
      className={`rounded-xl border transition-all duration-250 p-4 min-h-[420px] flex flex-col ${
        highlight ? 'border-white/20 bg-white/[0.04]' : 'border-white/[0.06] bg-white/[0.015]'
      }`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ColIcon status={col.status} color={col.color} />
          <h3 className="font-display font-bold text-sm">{col.label}</h3>
        </div>
        <span
          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full"
          style={{ background: col.dim, color: col.color }}
        >
          {tasks.length}
        </span>
      </div>

      {/* Top accent line */}
      <div
        className="h-px rounded-full mb-4"
        style={{ background: `linear-gradient(90deg, ${col.color}60, transparent)` }}
      />

      {/* Task cards */}
      <div className="space-y-2 flex-1">
        {tasks.map((task) => (
          <DraggableCard
            key={task._id}
            task={task}
            color={col.color}
            canEdit={canEdit}
            onClick={() => onCardClick(task)}
          />
        ))}

        {/* Drop zone - always visible when empty */}
        {tasks.length === 0 && (
          <div
            style={highlight
              ? { borderColor: col.color + '70', background: col.dim }
              : { borderColor: 'rgba(255,255,255,0.06)' }
            }
            className="min-h-[160px] rounded-lg border border-dashed flex flex-col items-center justify-center gap-2 transition-all duration-200"
          >
            <div
              className="w-7 h-7 rounded-full border border-dashed flex items-center justify-center transition-colors duration-200"
              style={highlight
                ? { borderColor: col.color + '80' }
                : { borderColor: 'rgba(255,255,255,0.08)' }
              }
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                style={{ color: highlight ? col.color : 'rgba(255,255,255,0.2)' }}>
                <path d="M12 5v14M5 12h14"/>
              </svg>
            </div>
            <p
              className="text-[10px] font-mono transition-colors duration-200"
              style={{ color: highlight ? col.color + 'bb' : 'rgba(255,255,255,0.18)' }}
            >
              {highlight ? `Drop here` : 'No tasks'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────────

export default function KanbanBoardSection() {
  const { id: projectId } = useParams<{ id: string }>();
  const { project, members } = useProject(projectId);
  const { addToast } = useUIStore();
  const currentUser = useAuthStore((s) => s.user);
  const { tasks, loading, create, update, updateStatus, remove } = useTasks(projectId, currentUser?._id);

  const myMembership = members.find((m) => m.user_id === currentUser?._id);
  const myRole = myMembership?.role || 'viewer';
  const isOwner = myRole === 'owner';
  const canEdit = myRole === 'owner' || myRole === 'member';
  const isViewer = myRole === 'viewer';

  const [activeId, setActiveId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [creating, setCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const activeTask = activeId ? tasks.find((t) => t._id === activeId) ?? null : null;
  const activeCol  = activeTask ? COLS.find((c) => c.status === activeTask.status) ?? null : null;

  const doneTasks = tasks.filter((t) => t.status === 'done').length;
  const progress   = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || !canEdit) return;
    const newStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t._id === active.id);
    if (!task || task.status === newStatus) return;
    updateStatus(task._id, newStatus).catch(() => addToast('Failed to move task', 'error'));
  };

  const handleCreate = async () => {
    if (!newTitle) return;
    setCreating(true);
    try {
      await create({ title: newTitle, description: newDesc, due_date: newDate || new Date().toISOString(), assigned_to: newAssignee || undefined });
      addToast('Task created!', 'success');
      setShowCreate(false);
      setNewTitle(''); setNewDesc(''); setNewDate(''); setNewAssignee('');
    } catch { addToast('Failed to create task', 'error'); }
    finally { setCreating(false); }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try { await updateStatus(taskId, status); }
    catch { addToast('Failed to update', 'error'); }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    try { await remove(taskId); addToast('Task deleted', 'success'); setSelectedTask(null); }
    catch { addToast('Failed to delete', 'error'); }
  };

  if (loading) return (
    <SectionWrapper>
      <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
    </SectionWrapper>
  );

  return (
    <SectionWrapper>
      <div className="py-8">

        {/* Breadcrumb */}
        <div className="mb-8">
          <Link className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono" to={`/projects/${projectId}`}>
            <span>&larr;</span> Back to Project
          </Link>
        </div>

        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-3">Tasks</p>
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-1">Task Board</h1>
              {project && <p className="text-white/40 text-sm mt-0.5">{project.title}</p>}
              {myMembership && (
                <p className="text-xs font-mono text-white/30 mt-1.5 flex items-center gap-1.5">
                  Your role:
                  <span className="font-bold uppercase text-xs" style={{ color: ROLE_COLORS[myRole] ?? '#94a3b8' }}>
                    {myRole}
                  </span>
                  {isViewer && <span className="text-white/25">- read only</span>}
                </p>
              )}
            </div>
            {canEdit && <Button onClick={() => setShowCreate(true)}>+ Add Task</Button>}
          </div>

          {/* Progress bar */}
          {tasks.length > 0 && (
            <div className="flex items-center gap-4">
              <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #818cf8, #fbbf24, #34d399)' }}
                />
              </div>
              <span className="font-mono text-[10px] text-white/35 whitespace-nowrap">
                {doneTasks} / {tasks.length} done · {progress}%
              </span>
            </div>
          )}
        </div>

        {/* Board */}
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COLS.map((col) => (
              <DroppableColumn
                key={col.status}
                col={col}
                tasks={tasks.filter((t) => t.status === col.status)}
                canEdit={canEdit}
                activeId={activeId}
                onCardClick={setSelectedTask}
              />
            ))}
          </div>

          {/* Floating card overlay while dragging */}
          <DragOverlay dropAnimation={{ duration: 160, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
            {activeTask && activeCol
              ? <CardVisual task={activeTask} color={activeCol.color} overlay />
              : null
            }
          </DragOverlay>
        </DndContext>

        {canEdit && (
          <p className="text-center text-[10px] font-mono text-white/15 mt-5">
            Drag cards between columns · Click to view details
          </p>
        )}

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
                  value={newAssignee} onChange={(e) => setNewAssignee(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || 'Unknown'}</option>
                  ))}
                </select>
              </div>
            )}
            <Button onClick={handleCreate} loading={creating} fullWidth>Create Task</Button>
          </div>
        </Modal>

        {/* Task Detail Modal */}
        <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title="Task Details">
          {selectedTask && (() => {
            const col = COLS.find((c) => c.status === selectedTask.status);
            return (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {col && <ColIcon status={col.status} color={col.color} />}
                    <h3 className="font-display font-bold text-lg">{selectedTask.title}</h3>
                  </div>
                  <p className="text-sm text-white/50">{selectedTask.description || 'No description'}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                    <p className="text-xs text-white/40 font-mono mb-1">Status</p>
                    <span className="font-mono text-xs font-bold" style={{ color: col?.color }}>
                      {selectedTask.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
                    <p className="text-xs text-white/40 font-mono mb-1">Due</p>
                    <p className={`text-xs ${isOverdue(selectedTask.due_date) ? 'text-red-400' : isDueSoon(selectedTask.due_date) ? 'text-amber-400' : ''}`}>
                      {formatDate(selectedTask.due_date)}
                    </p>
                  </div>
                  {selectedTask.assignee_name && (
                    <div className="col-span-2 p-3 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center gap-3">
                      {selectedTask.assignee_avatar && <Avatar src={selectedTask.assignee_avatar} alt={selectedTask.assignee_name} size="sm" />}
                      <div>
                        <p className="text-xs text-white/40 font-mono">Assigned to</p>
                        <p className="text-sm">{selectedTask.assignee_name}</p>
                      </div>
                    </div>
                  )}
                  {isOwner && members.length > 0 && (
                    <div className="col-span-2">
                      <label className="block font-mono text-xs uppercase tracking-wider text-white/50 mb-2">Reassign</label>
                      <select
                        className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors [&>option]:bg-surface"
                        value={selectedTask.assigned_to || ''}
                        onChange={async (e) => {
                          const assignee = e.target.value || undefined;
                          try {
                            await update(selectedTask._id, { assigned_to: assignee });
                            const m = members.find((m) => m.user_id === assignee);
                            setSelectedTask({ ...selectedTask, assigned_to: assignee, assignee_name: m?.display_name, assignee_avatar: m?.avatar_url });
                            addToast('Reassigned', 'success');
                          } catch { addToast('Failed', 'error'); }
                        }}
                      >
                        <option value="">Unassigned</option>
                        {members.map((m) => <option key={m.user_id} value={m.user_id}>{m.display_name || m.email}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                {canEdit && (
                  <div className="border-t border-white/[0.06] pt-4">
                    <p className="text-xs text-white/40 font-mono mb-2">Move to</p>
                    <div className="flex gap-2">
                      {COLS.map((c) => (
                        <button
                          key={c.status}
                          disabled={selectedTask.status === c.status}
                          onClick={() => { handleStatusChange(selectedTask._id, c.status); setSelectedTask({ ...selectedTask, status: c.status }); }}
                          style={selectedTask.status === c.status ? { background: c.dim, color: c.color, borderColor: c.color + '40' } : {}}
                          className={`flex-1 px-3 py-2 text-xs rounded-lg border transition-all duration-200 font-mono ${
                            selectedTask.status === c.status
                              ? 'border-transparent font-bold'
                              : 'border-white/[0.06] text-white/40 hover:text-white hover:border-white/20'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(isOwner || (!isViewer && selectedTask.assigned_to === currentUser?._id)) && (
                  <div className="pt-1">
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedTask._id)}>Delete Task</Button>
                  </div>
                )}
                {isViewer && (
                  <p className="text-xs text-white/30 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-center font-mono">
                    Viewer - read only access
                  </p>
                )}
              </div>
            );
          })()}
        </Modal>

      </div>
    </SectionWrapper>
  );
}
