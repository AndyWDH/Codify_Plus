from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.models.memory import MediumTermMemory as DBMemory, MemoryType, Memory


class MediumTermMemory:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def store(self, memory: Memory):
        db_memory = DBMemory(
            id=memory.id,
            thread_id=memory.thread_id,
            content=memory.content,
            summary=memory.metadata.get("summary", ""),
            importance=memory.importance,
            metadata=memory.metadata
        )
        
        self.db.add(db_memory)
        await self.db.commit()

    async def retrieve(self, thread_id: str, query_embedding: List[float], limit: int = 10) -> List[Memory]:
        stmt = select(DBMemory).where(
            DBMemory.thread_id == thread_id
        ).order_by(
            desc(DBMemory.importance),
            desc(DBMemory.last_accessed)
        ).limit(limit)
        
        result = await self.db.execute(stmt)
        db_memories = result.scalars().all()
        
        for db_mem in db_memories:
            db_mem.last_accessed = datetime.utcnow()
        await self.db.commit()
        
        return [self._to_memory(m) for m in db_memories]

    async def delete(self, memory_id: str):
        stmt = delete(DBMemory).where(DBMemory.id == memory_id)
        await self.db.execute(stmt)
        await self.db.commit()

    async def clear(self, thread_id: str):
        stmt = delete(DBMemory).where(DBMemory.thread_id == thread_id)
        await self.db.execute(stmt)
        await self.db.commit()

    def _to_memory(self, db_model) -> Memory:
        return Memory(
            id=str(db_model.id),
            thread_id=db_model.thread_id,
            content=db_model.content,
            embedding=[],
            memory_type=MemoryType.MEDIUM_TERM,
            importance=db_model.importance,
            metadata={"summary": db_model.summary},
            created_at=db_model.created_at
        )