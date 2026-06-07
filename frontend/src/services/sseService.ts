import { EventSourcePolyfill } from 'event-source-polyfill';

export interface SSEMessage {
  type: string;
  data: any;
  threadId: string;
  timestamp?: string;
}

export class SSEService {
  private connections: Map<string, EventSourcePolyfill> = new Map();
  private listeners: Map<string, Set<(message: SSEMessage) => void>> = new Map();

  connect(threadId: string): void {
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/v1/sse/connect/${threadId}`;
    
    const token = localStorage.getItem('token');
    const eventSource = new EventSourcePolyfill(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      heartbeatTimeout: 60000,
    });

    eventSource.onmessage = (event) => {
      try {
        const message: SSEMessage = JSON.parse(event.data);
        this.notifyListeners(threadId, message);
      } catch (error) {
        console.error('SSE消息解析错误:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE连接错误:', error);
      this.reconnect(threadId);
    };

    this.connections.set(threadId, eventSource);
  }

  disconnect(threadId: string): void {
    const connection = this.connections.get(threadId);
    if (connection) {
      connection.close();
      this.connections.delete(threadId);
    }
    this.listeners.delete(threadId);
  }

  subscribe(threadId: string, callback: (message: SSEMessage) => void): () => void {
    if (!this.listeners.has(threadId)) {
      this.listeners.set(threadId, new Set());
    }
    this.listeners.get(threadId)!.add(callback);

    return () => {
      this.listeners.get(threadId)?.delete(callback);
    };
  }

  private notifyListeners(threadId: string, message: SSEMessage): void {
    this.listeners.get(threadId)?.forEach(callback => {
      try {
        callback(message);
      } catch (error) {
        console.error('SSE回调错误:', error);
      }
    });
  }

  private reconnect(threadId: string): void {
    setTimeout(() => {
      this.disconnect(threadId);
      this.connect(threadId);
    }, 3000);
  }
}

export const sseService = new SSEService();