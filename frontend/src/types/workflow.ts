export interface WorkflowNode {
  id: string;
  type: 'llm' | 'tool' | 'human' | 'condition' | 'start' | 'end';
  name: string;
  position: { x: number; y: number };
  config?: Record<string, any>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  entryPoint: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  initialState?: Record<string, any>;
  finalState?: Record<string, any>;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
  threadId: string;
}

export interface WorkflowStateUpdate {
  step: string;
  state: Record<string, any>;
  progress: number;
  timestamp: string;
}

export interface WorkflowCreateRequest {
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  entryPoint: string;
}

export interface WorkflowExecuteRequest {
  initialState?: Record<string, any>;
  enableStream?: boolean;
}