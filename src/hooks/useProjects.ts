import { useState, useEffect, useCallback } from 'react';
import { projectService } from '../services/projectService';
import type { Project, ProjectCreatePayload, ProjectUpdatePayload, ProjectMember, InvitePayload } from '../types/project.types';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await projectService.getAll();
      setProjects(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { projects, loading, error, refetch: fetch };
}

export function useProject(id?: string) {
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [p, m] = await Promise.all([
        projectService.getById(id),
        projectService.getMembers(id),
      ]);
      setProject(p);
      setMembers(m);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  return { project, members, loading, error, refetch: fetch };
}

export function useProjectCRUD() {
  const create = async (payload: ProjectCreatePayload) => {
    return projectService.create(payload);
  };

  const update = async (id: string, payload: ProjectUpdatePayload) => {
    return projectService.update(id, payload);
  };

  const remove = async (id: string) => {
    return projectService.delete(id);
  };

  const invite = async (projectId: string, payload: InvitePayload) => {
    return projectService.invite(projectId, payload);
  };

  const removeMember = async (projectId: string, targetUserId: string) => {
    return projectService.removeMember(projectId, targetUserId);
  };

  return { create, update, remove, invite, removeMember };
}
