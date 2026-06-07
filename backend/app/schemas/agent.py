from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any
import uuid


class AgentRoleCreate(BaseModel):
    name: str
    goal: str
    backstory: Optional[str] = None
    allow_delegation: Optional[bool] = True
    tools: Optional[List[str]] = []
    llm_config: Optional[Dict[str, Any]] = {}


class AgentRoleResponse(BaseModel):
    id: uuid.UUID
    name: str
    goal: str
    backstory: Optional[str] = None
    allow_delegation: bool
    tools: List[str]
    llm_config: Dict[str, Any]
    created_at: datetime


class AgentTaskCreate(BaseModel):
    name: str
    description: str
    mode: Optional[str] = "crewai"
    roles: List[Dict[str, Any]]
    subtasks: Optional[List[Dict[str, Any]]] = None
    context: Optional[Dict[str, Any]] = None


class AgentTaskResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: str
    mode: str
    status: str
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]


class AgentTaskExecuteRequest(BaseModel):
    thread_id: Optional[str] = None
    enable_stream: Optional[bool] = True