from sqlalchemy import Column, String, Text, JSON, ForeignKey, Enum, Boolean, DateTime
from sqlalchemy.orm import relationship
import enum
from app.models.base import BaseModel


class CollaborationMode(str, enum.Enum):
    CREWAI = "crewai"
    AUTOGEN = "autogen"
    AUTOGPT = "autogpt"


class AgentRole(BaseModel):
    __tablename__ = "agent_roles"
    
    name = Column(String(256), nullable=False)
    goal = Column(Text, nullable=False)
    backstory = Column(Text)
    allow_delegation = Column(Boolean, default=True)
    tools = Column(JSON, default=list)
    llm_config = Column(JSON, default=dict)
    created_by = Column(String(36), ForeignKey("users.id"))


class AgentTask(BaseModel):
    __tablename__ = "agent_tasks"
    
    name = Column(String(256), nullable=False)
    description = Column(Text, nullable=False)
    mode = Column(Enum(CollaborationMode))
    roles = Column(JSON, nullable=False)
    subtasks = Column(JSON)
    context = Column(JSON)
    status = Column(String(32), default="idle")
    result = Column(JSON)
    created_by = Column(String(36), ForeignKey("users.id"))
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    
    logs = relationship("AgentExecutionLog", back_populates="task")


class AgentExecutionLog(BaseModel):
    __tablename__ = "agent_execution_logs"
    
    task_id = Column(String(36), ForeignKey("agent_tasks.id"))
    agent_name = Column(String(256))
    action = Column(String(64))
    content = Column(Text)
    extra_data = Column(JSON)
    
    task = relationship("AgentTask", back_populates="logs")