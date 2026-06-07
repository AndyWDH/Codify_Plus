from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
import redis.asyncio as redis
from qdrant_client import QdrantClient

from app.domain.memory.manager import MemoryManager
from app.domain.memory.short_term import ShortTermMemory
from app.domain.memory.medium_term import MediumTermMemory
from app.domain.memory.long_term import LongTermMemory
from app.domain.memory.embedding import EmbeddingService
from app.models.memory import MemoryType


class MemoryService:
    def __init__(self, db: AsyncSession, redis_client: redis.Redis, qdrant_client: QdrantClient):
        self.memory_manager = MemoryManager(
            short_term=ShortTermMemory(redis_client),
            medium_term=MediumTermMemory(db),
            long_term=LongTermMemory(qdrant_client),
            embedding=EmbeddingService()
        )

    async def store(self, thread_id: str, content: str, memory_type: str = "short_term", importance: float = 0.5, metadata: dict = {}):
        type_map = {
            "short_term": MemoryType.SHORT_TERM,
            "medium_term": MemoryType.MEDIUM_TERM,
            "long_term": MemoryType.LONG_TERM
        }
        return await self.memory_manager.store(
            thread_id=thread_id,
            content=content,
            memory_type=type_map.get(memory_type, MemoryType.SHORT_TERM),
            importance=importance,
            metadata=metadata
        )

    async def retrieve(self, thread_id: str, query: str, memory_type: Optional[str] = None, limit: int = 10):
        type_map = {
            "short_term": MemoryType.SHORT_TERM,
            "medium_term": MemoryType.MEDIUM_TERM,
            "long_term": MemoryType.LONG_TERM
        }
        return await self.memory_manager.retrieve(
            thread_id=thread_id,
            query=query,
            memory_type=type_map.get(memory_type) if memory_type else None,
            limit=limit
        )

    async def clear(self, thread_id: str, memory_type: Optional[str] = None):
        type_map = {
            "short_term": MemoryType.SHORT_TERM,
            "medium_term": MemoryType.MEDIUM_TERM,
            "long_term": MemoryType.LONG_TERM
        }
        await self.memory_manager.clear(
            thread_id=thread_id,
            memory_type=type_map.get(memory_type) if memory_type else None
        )