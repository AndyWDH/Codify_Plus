from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any
import uuid
import enum


class MemoryType(str, enum.Enum):
    SHORT_TERM = "short_term"
    MEDIUM_TERM = "medium_term"
    LONG_TERM = "long_term"


class MemoryResponse(BaseModel):
    id: str
    thread_id: str
    content: str
    memory_type: str
    importance: float
    score: Optional[float] = None
    metadata: Dict[str, Any] = {}
    created_at: datetime


class MemoryStoreRequest(BaseModel):
    thread_id: str
    content: str
    memory_type: Optional[str] = "short_term"
    importance: Optional[float] = 0.5
    metadata: Optional[Dict[str, Any]] = {}


class MemoryRetrieveRequest(BaseModel):
    thread_id: str
    query: str
    memory_type: Optional[str] = None
    limit: Optional[int] = 10


class MemoryUpgradeRequest(BaseModel):
    memory_id: str
    target_type: str