export type CollaborationMode = 'crewai' | 'autogen' | 'autogpt';

export interface AgentRole {
  id: string;
  name: string;
  goal: string;
  backstory?: string;
  allowDelegation: boolean;
  tools: string[];
  llmConfig?: Record<string, any>;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  name: string;
  description: string;
  mode: CollaborationMode;
  roles: AgentRole[];
  subtasks?: TaskStep[];
  context?: Record<string, any>;
  status: 'idle' | 'running' | 'completed' | 'failed';
  result?: Record<string, any>;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface TaskStep {
  id: string;
  description: string;
  agentId: string;
  expectedOutput?: string;
}

export interface AgentAction {
  agentName: string;
  action: string;
  content: string;
  timestamp: string;
}

export interface AgentRoleCreateRequest {
  name: string;
  goal: string;
  backstory?: string;
  allowDelegation?: boolean;
  tools?: string[];
  llmConfig?: Record<string, any>;
}

export interface AgentTaskCreateRequest {
  name: string;
  description: string;
  mode: CollaborationMode;
  roles: string[];
  subtasks?: TaskStep[];
  context?: Record<string, any>;
}