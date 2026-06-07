from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Any


class BaseResponse(BaseModel):
    success: bool = True
    message: str = ""
    data: Any = None


class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    size: int
    total_pages: int


class ErrorResponse(BaseModel):
    error: str
    message: str
    code: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)