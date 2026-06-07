import { get, post, put, del } from './client';
import type { 
  WorkflowDefinition, 
  WorkflowExecution, 
  WorkflowCreateRequest,
  WorkflowExecuteRequest 
} from '../types/workflow';

export const workflowApi = {
  create: async (data: WorkflowCreateRequest): Promise<WorkflowDefinition> => {
    return await post('/api/v1/workflows', data);
  },

  list: async (skip = 0, limit = 20): Promise<WorkflowDefinition[]> => {
    return await get('/api/v1/workflows', { skip, limit });
  },

  get: async (id: string): Promise<WorkflowDefinition> => {
    return await get(`/api/v1/workflows/${id}`);
  },

  update: async (id: string, data: Partial<WorkflowCreateRequest>): Promise<WorkflowDefinition> => {
    return await put(`/api/v1/workflows/${id}`, data);
  },

  delete: async (id: string): Promise<void> => {
    return await del(`/api/v1/workflows/${id}`);
  },

  execute: async (id: string, data: WorkflowExecuteRequest): Promise<WorkflowExecution> => {
    return await post(`/api/v1/workflows/${id}/execute`, data);
  },

  listExecutions: async (workflowId: string): Promise<WorkflowExecution[]> => {
    return await get(`/api/v1/workflows/${workflowId}/executions`);
  },

  getExecution: async (id: string): Promise<WorkflowExecution> => {
    return await get(`/api/v1/workflows/executions/${id}`);
  },

  pauseExecution: async (id: string): Promise<void> => {
    return await post(`/api/v1/workflows/executions/${id}/pause`);
  },

  resumeExecution: async (id: string): Promise<void> => {
    return await post(`/api/v1/workflows/executions/${id}/resume`);
  },
};