import { useEffect, useCallback, useState } from 'react';
import { sseService, SSEMessage } from '../services/sseService';

export const useSSE = (threadId: string | null) => {
  const [messages, setMessages] = useState<SSEMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const addMessage = useCallback((message: SSEMessage) => {
    setMessages(prev => [...prev, message]);
  }, []);

  useEffect(() => {
    if (!threadId) return;

    setIsConnected(true);
    sseService.connect(threadId);
    
    const unsubscribe = sseService.subscribe(threadId, addMessage);

    return () => {
      unsubscribe();
      sseService.disconnect(threadId);
      setIsConnected(false);
    };
  }, [threadId, addMessage]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isConnected, clearMessages };
};