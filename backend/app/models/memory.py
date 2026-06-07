from datetime import datetime
from sqlalchemy import Column, String, Text, Float, JSON, DateTime
import enum
from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional
from app.models.base import BaseModel


class MemoryType(str, enum.Enum):
    SHORT_TERM = "short_term"
    MEDIUM_TERM = "medium_term"
    LONG_TERM = "long_term"


@dataclass
class Memory:
    id: str
    thread_id: str
    content: str
    embedding: List[float] = field(default_factory=list)
    memory_type: MemoryType = MemoryType.SHORT_TERM
    importance: float = 0.5
    metadata: Dict[str, Any] = field(default_factory=dict)
    created_at: datetime = field(default_factory=datetime.utcnow)
    score: Optional[float] = None
    upgraded_at: Optional[datetime] = None


class MediumTermMemory(BaseModel):
    __tablename__ = "medium_term_memories"
    
    thread_id = Column(String(64), nullable=False, index=True)
    user_id = Column(String(36), index=True)
    content = Column(Text, nullable=False)
    summary = Column(Text)
    importance = Column(Float, default=0.5)
    extra_data = Column(JSON, default=dict)
    last_accessed = Column(DateTime, default=datetime.utcnow)


class UserPreference(BaseModel):
    __tablename__ = "user_preferences"
    
    user_id = Column(String(36), primary_key=True)
    preferences = Column(JSON, nullable=False)
    last_updated = Column(DateTime, default=datetime.utcnow)