from typing import List
from datetime import datetime
import redis.asyncio as redis

from app.core.config import settings
from app.models.memory import Memory, MemoryType


class ShortTermMemory:
    KEY_PREFIX = "memory:short:"
    DEFAULT_TTL = settings.SHORT_TERM_TTL
    MAX_MEMORIES = settings.SHORT_TERM_MAX_MEMORIES

    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client

    async def store(self, memory: Memory):
        key = f"{self.KEY_PREFIX}{memory.thread_id}"
        
        await self.redis.hset(f"{key}:{memory.id}", mapping={
            "id": memory.id,
            "content": memory.content,
            "importance": str(memory.importance),
            "created_at": memory.created_at.isoformat(),
            "metadata": str(memory.metadata)
        })
        
        await self.redis.zadd(key, {memory.id: memory.created_at.timestamp()})
        await self.redis.expire(f"{key}:{memory.id}", self.DEFAULT_TTL)
        
        count = await self.redis.zcard(key)
        if count > self.MAX_MEMORIES:
            oldest = await self.redis.zrange(key, 0, count - self.MAX_MEMORIES - 1)
            for mem_id in oldest:
                await self.redis.delete(f"{key}:{mem_id}")
                await self.redis.zrem(key, mem_id)

    async def retrieve(self, thread_id: str, query_embedding: List[float], limit: int = 10) -> List[Memory]:
        key = f"{self.KEY_PREFIX}{thread_id}"
        memory_ids = await self.redis.zrevrange(key, 0, limit - 1)
        
        memories = []
        for mem_id in memory_ids:
            data = await self.redis.hgetall(f"{key}:{mem_id}")
            if data:
                memories.append(Memory(
                    id=data["id"],
                    thread_id=thread_id,
                    content=data["content"],
                    embedding=[],
                    memory_type=MemoryType.SHORT_TERM,
                    importance=float(data["importance"]),
                    metadata=eval(data["metadata"]),
                    created_at=datetime.fromisoformat(data["created_at"])
                ))
        
        return memories

    async def clear(self, thread_id: str):
        key = f"{self.KEY_PREFIX}{thread_id}"
        memory_ids = await self.redis.zrange(key, 0, -1)
        
        for mem_id in memory_ids:
            await self.redis.delete(f"{key}:{mem_id}")
        
        await self.redis.delete(key)