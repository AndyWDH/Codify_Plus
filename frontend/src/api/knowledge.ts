import { get, post, del } from './client';
import type { Document, RetrievalResult, RAGAnswer, RAGQuestionRequest } from '../types/knowledge';

export const knowledgeApi = {
  upload: async (data: { sourceType: string; sourceUri: string; metadata?: Record<string, any> }): Promise<Document> => {
    return await post('/api/v1/knowledge/documents', data);
  },

  list: async (skip = 0, limit = 20): Promise<Document[]> => {
    return await get('/api/v1/knowledge/documents', { skip, limit });
  },

  get: async (id: string): Promise<Document> => {
    return await get(`/api/v1/knowledge/documents/${id}`);
  },

  delete: async (id: string): Promise<void> => {
    return await del(`/api/v1/knowledge/documents/${id}`);
  },

  query: async (query: string, indexIds?: string[]): Promise<RetrievalResult[]> => {
    return await post('/api/v1/knowledge/query', { query, indexIds });
  },

  qa: async (data: RAGQuestionRequest): Promise<RAGAnswer> => {
    return await post('/api/v1/knowledge/qa', data);
  },

  listIndices: async (): Promise<{ id: string; name: string; documentCount: number }[]> => {
    return await get('/api/v1/knowledge/indices');
  },

  deleteIndex: async (id: string): Promise<void> => {
    return await del(`/api/v1/knowledge/indices/${id}`);
  },
};