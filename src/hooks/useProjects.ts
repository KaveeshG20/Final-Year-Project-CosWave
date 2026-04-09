import { useState, useEffect, useCallback } from 'react';
import { projectService } from '../services/projectService';
import type { Project, ProjectCreatePayload, ProjectUpdatePayload, ProjectMember, InvitePayload } from '../types/project.types';

export function useProjects(userId?: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await projectService.getAll(userId);
      setProjects(data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { projects, loading, refetch: fetch };
}

export function useProject(id?: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [p, m] = await Promise.all([
        projectService.getById(id),
        projectService.getMembers(id),
      ]);
      setProject(p);
      setMembers(m);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  return { project, members, loading, refetch: fetch };
}

export function useProjectCRUD(userId?: string) {
  const create = async (payload: ProjectCreatePayload) => {
    if (!userId) throw new Error('Not authenticated');
    return projectService.create(userId, payload);
  };

  const update = async (id: string, payload: ProjectUpdatePayload) => {
    if (!userId) throw new Error('Not authenticated');
    return projectService.update(id, userId, payload);
  };

  const remove = async (id: string) => {
    if (!userId) throw new Error('Not authenticated');
    return projectService.delete(id, userId);
  };

  const invite = async (projectId: string, payload: InvitePayload) => {
    if (!userId) throw new Error('Not authenticated');
    return projectService.invite(projectId, userId, payload);
  };

  const removeMember = async (projectId: string, targetUserId: string) => {
    if (!userId) throw new Error('Not authenticated');
    return projectService.removeMember(projectId, userId, targetUserId);
  };

  return { create, update, remove, invite, removeMember };
}
