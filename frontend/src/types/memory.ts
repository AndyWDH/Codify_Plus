export type MemoryType = 'short_term' | 'medium_term' | 'long_term';

export interface Memory {
  id: string;
  threadId: string;
  userId?: string;
  content: string;
  memoryType: MemoryType;
  importance: number;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt?: string;
  score?: number;
}

export interface MemoryStoreRequest {
  threadId: string;
  content: string;
  memoryType?: MemoryType;
  importance?: number;
  metadata?: Record<string, any>;
}

export interface MemoryRetrieveRequest {
  threadId: string;
  query: string;
  memoryType?: MemoryType;
  limit?: number;
}

export interface MemoryStats {
  shortTermCount: number;
  mediumTermCount: number;
  longTermCount: number;
  totalSize: number;
}