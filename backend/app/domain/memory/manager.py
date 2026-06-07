from typing import List, Dict, Optional, Any
from datetime import datetime
from enum import Enum
import uuid
import asyncio

from app.models.memory import MemoryType, Memory


class MemoryManager:
    def __init__(self, short_term, medium_term, long_term, embedding):
        self.short_term = short_term
        self.medium_term = medium_term
        self.long_term = long_term
        self.embedding = embedding

    async def store(self, thread_id: str, content: str, memory_type: MemoryType = MemoryType.SHORT_TERM, importance: float = 0.5, metadata: Optional[Dict[str, Any]] = None) -> Memory:
        embedding_vector = await self.embedding.embed(content)
        
        memory = Memory(
            id=str(uuid.uuid4()),
            thread_id=thread_id,
            content=content,
            embedding=embedding_vector,
            memory_type=memory_type,
            importance=importance,
            metadata=metadata or {},
            created_at=datetime.utcnow()
        )
        
        if memory_type == MemoryType.SHORT_TERM:
            await self.short_term.store(memory)
        elif memory_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.store(memory)
        else:
            await self.long_term.store(memory)
        
        asyncio.create_task(self._evaluate_upgrade(memory))
        
        return memory

    async def retrieve(self, thread_id: str, query: str, memory_type: Optional[MemoryType] = None, limit: int = 10) -> List[Memory]:
        query_embedding = await self.embedding.embed(query)
        
        if memory_type:
            return await self._retrieve_by_type(thread_id, query_embedding, memory_type, limit)
        else:
            return await self._retrieve_all_levels(thread_id, query_embedding, limit)

    async def _retrieve_all_levels(self, thread_id: str, query_embedding: List[float], limit: int) -> List[Memory]:
        short_results = await self.short_term.retrieve(thread_id, query_embedding, limit)
        medium_results = await self.medium_term.retrieve(thread_id, query_embedding, limit)
        long_results = await self.long_term.retrieve(query_embedding, limit)
        
        all_results = short_results + medium_results + long_results
        
        all_results.sort(
            key=lambda m: (m.score or 0) * 0.7 + m.importance * 0.3,
            reverse=True
        )
        
        return all_results[:limit]

    async def _retrieve_by_type(self, thread_id: str, query_embedding: List[float], memory_type: MemoryType, limit: int) -> List[Memory]:
        if memory_type == MemoryType.SHORT_TERM:
            return await self.short_term.retrieve(thread_id, query_embedding, limit)
        elif memory_type == MemoryType.MEDIUM_TERM:
            return await self.medium_term.retrieve(thread_id, query_embedding, limit)
        else:
            return await self.long_term.retrieve(query_embedding, limit)

    async def _evaluate_upgrade(self, memory: Memory):
        if memory.memory_type == MemoryType.SHORT_TERM and memory.importance > 0.6:
            await self._upgrade_memory(memory, MemoryType.MEDIUM_TERM)
        elif memory.memory_type == MemoryType.MEDIUM_TERM and memory.importance > 0.8:
            await self._upgrade_memory(memory, MemoryType.LONG_TERM)

    async def _upgrade_memory(self, memory: Memory, target_type: MemoryType):
        if memory.memory_type == MemoryType.SHORT_TERM:
            await self.short_term.delete(memory.id)
        elif memory.memory_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.delete(memory.id)
        
        memory.memory_type = target_type
        memory.upgraded_at = datetime.utcnow()
        
        if target_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.store(memory)
        else:
            await self.long_term.store(memory)

    async def clear(self, thread_id: str, memory_type: Optional[MemoryType] = None):
        if memory_type:
            if memory_type == MemoryType.SHORT_TERM:
                await self.short_term.clear(thread_id)
            elif memory_type == MemoryType.MEDIUM_TERM:
                await self.medium_term.clear(thread_id)
            else:
                await self.long_term.clear(thread_id)
        else:
            await self.short_term.clear(thread_id)
            await self.medium_term.clear(thread_id)
            await self.long_term.clear(thread_id)