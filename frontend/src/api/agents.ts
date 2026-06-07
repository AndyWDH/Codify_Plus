import { get, post, put, del } from './client';
import type { 
  AgentRole, 
  AgentTask, 
  AgentRoleCreateRequest,
  AgentTaskCreateRequest 
} from '../types/agent';

export const agentApi = {
  createRole: async (data: AgentRoleCreateRequest): Promise<AgentRole> => {
    return await post('/api/v1/agents/roles', data);
  },

  listRoles: async (skip = 0, limit = 20): Promise<AgentRole[]> => {
    return await get('/api/v1/agents/roles', { skip, limit });
  },

  getRole: async (id: string): Promise<AgentRole> => {
    return await get(`/api/v1/agents/roles/${id}`);
  },

  updateRole: async (id: string, data: Partial<AgentRoleCreateRequest>): Promise<AgentRole> => {
    return await put(`/api/v1/agents/roles/${id}`, data);
  },

  deleteRole: async (id: string): Promise<void> => {
    return await del(`/api/v1/agents/roles/${id}`);
  },

  createTask: async (data: AgentTaskCreateRequest): Promise<AgentTask> => {
    return await post('/api/v1/agents/tasks', data);
  },

  listTasks: async (skip = 0, limit = 20): Promise<AgentTask[]> => {
    return await get('/api/v1/agents/tasks', { skip, limit });
  },

  getTask: async (id: string): Promise<AgentTask> => {
    return await get(`/api/v1/agents/tasks/${id}`);
  },

  executeTask: async (id: string): Promise<AgentTask> => {
    return await post(`/api/v1/agents/tasks/${id}/execute`);
  },

  getTaskStatus: async (id: string): Promise<{ status: string }> => {
    return await get(`/api/v1/agents/tasks/${id}/status`);
  },

  listTools: async (): Promise<{ id: string; name: string; description: string }[]> => {
    return await get('/api/v1/agents/tools');
  },
};