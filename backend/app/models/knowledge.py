from sqlalchemy import Column, String, Text, JSON, Enum
import enum
from app.models.base import BaseModel


class DocumentStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class DocumentSourceType(str, enum.Enum):
    FILE = "file"
    WEB = "web"
    DATABASE = "database"
    API = "api"


class Document(BaseModel):
    __tablename__ = "documents"
    
    name = Column(String(256), nullable=False)
    source_type = Column(Enum(DocumentSourceType), nullable=False)
    source_uri = Column(Text, nullable=False)
    content_hash = Column(String(64))
    metadata = Column(JSON, default=dict)
    status = Column(Enum(DocumentStatus), default=DocumentStatus.PENDING)
    created_by = Column(String(64))


class DocumentChunk(BaseModel):
    __tablename__ = "document_chunks"
    
    document_id = Column(String(64), nullable=False, index=True)
    chunk_index = Column(String(64), nullable=False)
    content = Column(Text, nullable=False)
    metadata = Column(JSON, default=dict)
    embedding_id = Column(String(64))