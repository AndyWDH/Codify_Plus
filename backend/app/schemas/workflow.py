from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any
import uuid


class WorkflowNode(BaseModel):
    id: str
    type: str
    label: Optional[str] = None
    config: Optional[Dict[str, Any]] = None


class WorkflowEdge(BaseModel):
    source: str
    target: str
    condition: Optional[str] = None


class WorkflowCreate(BaseModel):
    name: str
    description: Optional[str] = None
    nodes: List[WorkflowNode]
    edges: List[WorkflowEdge]
    entry_point: str


class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    nodes: Optional[List[WorkflowNode]] = None
    edges: Optional[List[WorkflowEdge]] = None
    entry_point: Optional[str] = None


class WorkflowResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str] = None
    nodes: List[WorkflowNode]
    edges: List[WorkflowEdge]
    entry_point: str
    status: str
    created_at: datetime
    updated_at: datetime


class WorkflowExecuteRequest(BaseModel):
    initial_state: Dict[str, Any]
    thread_id: Optional[str] = None
    enable_stream: Optional[bool] = True


class WorkflowExecutionResponse(BaseModel):
    id: uuid.UUID
    workflow_id: uuid.UUID
    status: str
    thread_id: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]