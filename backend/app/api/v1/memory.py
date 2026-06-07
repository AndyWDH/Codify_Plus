from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional

from app.schemas.memory import MemoryStoreRequest, MemoryRetrieveRequest, MemoryResponse, MemoryUpgradeRequest
from app.services.memory_service import MemoryService
from app.core.database import get_db_session
from app.core.cache import get_redis_client
from app.core.vector_store import get_qdrant_client
from sqlalchemy.ext.asyncio import AsyncSession
import redis.asyncio as redis
from qdrant_client import QdrantClient


router = APIRouter()


async def get_memory_service(
    db: AsyncSession = Depends(get_db_session),
    redis_client: redis.Redis = Depends(get_redis_client),
    qdrant_client: QdrantClient = Depends(get_qdrant_client)
) -> MemoryService:
    return MemoryService(db, redis_client, qdrant_client)


@router.post("/retrieve", response_model=List[MemoryResponse])
async def retrieve_memories(
    request: MemoryRetrieveRequest,
    service: MemoryService = Depends(get_memory_service)
):
    memories = await service.retrieve(
        thread_id=request.thread_id,
        query=request.query,
        memory_type=request.memory_type,
        limit=request.limit
    )
    return [MemoryResponse(
        id=m.id,
        thread_id=m.thread_id,
        content=m.content,
        memory_type=m.memory_type.value,
        importance=m.importance,
        score=m.score,
        metadata=m.metadata,
        created_at=m.created_at
    ) for m in memories]


@router.post("/store", response_model=MemoryResponse)
async def store_memory(
    request: MemoryStoreRequest,
    service: MemoryService = Depends(get_memory_service)
):
    memory = await service.store(
        thread_id=request.thread_id,
        content=request.content,
        memory_type=request.memory_type,
        importance=request.importance,
        metadata=request.metadata
    )
    return MemoryResponse(
        id=memory.id,
        thread_id=memory.thread_id,
        content=memory.content,
        memory_type=memory.memory_type.value,
        importance=memory.importance,
        score=memory.score,
        metadata=memory.metadata,
        created_at=memory.created_at
    )


@router.delete("/clear")
async def clear_memories(
    thread_id: str,
    memory_type: Optional[str] = None,
    service: MemoryService = Depends(get_memory_service)
):
    await service.clear(thread_id, memory_type)
    return {"status": "cleared"}