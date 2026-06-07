from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, Any
from enum import Enum


class SSEMessageType(str, Enum):
    WORKFLOW_START = "workflow_start"
    WORKFLOW_STATE_UPDATE = "workflow_state_update"
    WORKFLOW_COMPLETE = "workflow_complete"
    WORKFLOW_ERROR = "workflow_error"
    
    AGENT_THINKING = "agent_thinking"
    AGENT_ACTION = "agent_action"
    AGENT_RESULT = "agent_result"
    
    LLM_TOKEN = "llm_token"
    LLM_COMPLETE = "llm_complete"
    
    MEMORY_RETRIEVED = "memory_retrieved"
    MEMORY_STORED = "memory_stored"
    
    HEARTBEAT = "heartbeat"
    PROGRESS = "progress"


class SSEMessage(BaseModel):
    type: SSEMessageType
    data: Dict[str, Any]
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    thread_id: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)


class TokenStreamMessage(BaseModel):
    type: str = "llm_token"
    token: str
    is_final: bool = False
    agent_id: Optional[str] = None
    thread_id: Optional[str] = None