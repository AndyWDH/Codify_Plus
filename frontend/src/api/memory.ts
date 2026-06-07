import { get, post, del } from './client';
import type { 
  Memory, 
  MemoryStoreRequest, 
  MemoryRetrieveRequest,
  MemoryStats 
} from '../types/memory';

export const memoryApi = {
  store: async (data: MemoryStoreRequest): Promise<Memory> => {
    return await post('/api/v1/memory/store', data);
  },

  retrieve: async (data: MemoryRetrieveRequest): Promise<Memory[]> => {
    return await post('/api/v1/memory/retrieve', data);
  },

  upgrade: async (memoryId: string, targetType: string): Promise<Memory> => {
    return await post('/api/v1/memory/upgrade', { memoryId, targetType });
  },

  clear: async (threadId: string): Promise<void> => {
    return await del(`/api/v1/memory/clear?threadId=${threadId}`);
  },

  consolidate: async (threadId: string): Promise<void> => {
    return await post('/api/v1/memory/consolidate', { threadId });
  },

  getUserMemories: async (userId: string): Promise<Memory[]> => {
    return await get(`/api/v1/memory/user/${userId}`);
  },
};