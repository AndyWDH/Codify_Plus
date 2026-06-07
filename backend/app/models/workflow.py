from sqlalchemy import Column, String, Text, JSON, ForeignKey, Integer, Enum, DateTime
from sqlalchemy.orm import relationship
import enum
from app.models.base import BaseModel


class WorkflowStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    ARCHIVED = "archived"


class Workflow(BaseModel):
    __tablename__ = "workflows"
    
    name = Column(String(256), nullable=False)
    description = Column(Text)
    definition = Column(JSON, nullable=False)
    status = Column(Enum(WorkflowStatus), default=WorkflowStatus.DRAFT)
    created_by = Column(String(36), ForeignKey("users.id"))
    
    executions = relationship("WorkflowExecution", back_populates="workflow")


class WorkflowExecution(BaseModel):
    __tablename__ = "workflow_executions"
    
    workflow_id = Column(String(36), ForeignKey("workflows.id"), nullable=False)
    status = Column(String(32), nullable=False)
    initial_state = Column(JSON)
    final_state = Column(JSON)
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    error_message = Column(Text)
    thread_id = Column(String(64), unique=True)
    
    workflow = relationship("Workflow", back_populates="executions")
    checkpoints = relationship("WorkflowCheckpoint", back_populates="execution")


class WorkflowCheckpoint(BaseModel):
    __tablename__ = "workflow_checkpoints"
    
    execution_id = Column(String(36), ForeignKey("workflow_executions.id"))
    step = Column(String(256))
    state = Column(JSON, nullable=False)
    checkpoint_type = Column(String(32))
    
    execution = relationship("WorkflowExecution", back_populates="checkpoints")