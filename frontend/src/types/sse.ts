export type SSEMessageType = 
  | 'workflow_start'
  | 'workflow_state_update'
  | 'workflow_complete'
  | 'workflow_error'
  | 'agent_thinking'
  | 'agent_action'
  | 'agent_result'
  | 'llm_token'
  | 'llm_complete'
  | 'memory_retrieved'
  | 'memory_stored'
  | 'heartbeat'
  | 'progress';

export interface SSEBaseMessage {
  type: SSEMessageType;
  threadId: string;
  timestamp: string;
}

export interface WorkflowStateMessage extends SSEBaseMessage {
  type: 'workflow_state_update';
  data: {
    currentStep: string;
    context: Record<string, any>;
    progress: number;
  };
}

export interface LLMTokenMessage extends SSEBaseMessage {
  type: 'llm_token';
  data: {
    token: string;
    isFinal: boolean;
    agentId: string;
  };
}

export interface AgentThinkingMessage extends SSEBaseMessage {
  type: 'agent_thinking';
  data: {
    agentName: string;
    thought: string;
    action: string;
    observation?: string;
  };
}

export type SSEMessage = 
  | WorkflowStateMessage
  | LLMTokenMessage
  | AgentThinkingMessage
  | SSEBaseMessage;