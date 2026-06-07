export interface Document {
  id: string;
  name: string;
  sourceType: 'file' | 'web' | 'database' | 'api';
  sourceUri: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt?: string;
}

export interface Chunk {
  id: string;
  documentId: string;
  content: string;
  embedding?: number[];
  metadata?: Record<string, any>;
}

export interface RetrievalResult {
  id: string;
  content: string;
  score: number;
  source: string;
  metadata?: Record<string, any>;
}

export interface RAGQuestionRequest {
  query: string;
  indexIds?: string[];
  useMemory?: boolean;
}

export interface RAGAnswer {
  answer: string;
  sources: string[];
  context?: string;
}