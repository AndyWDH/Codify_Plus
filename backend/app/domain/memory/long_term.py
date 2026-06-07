from typing import List
from datetime import datetime
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, Distance, VectorParams

from app.core.config import settings
from app.models.memory import MemoryType, Memory


class LongTermMemory:
    COLLECTION_NAME = settings.QDRANT_COLLECTION
    VECTOR_SIZE = settings.EMBEDDING_DIMENSION

    def __init__(self, qdrant_client: QdrantClient):
        self.client = qdrant_client
        self._ensure_collection()

    def _ensure_collection(self):
        collections = self.client.get_collections().collections
        if self.COLLECTION_NAME not in [c.name for c in collections]:
            self.client.create_collection(
                collection_name=self.COLLECTION_NAME,
                vectors_config=VectorParams(
                    size=self.VECTOR_SIZE,
                    distance=Distance.COSINE
                )
            )

    async def store(self, memory: Memory):
        point = PointStruct(
            id=memory.id,
            vector=memory.embedding,
            payload={
                "thread_id": memory.thread_id,
                "content": memory.content,
                "importance": memory.importance,
                "created_at": memory.created_at.isoformat(),
                "metadata": memory.metadata
            }
        )
        
        self.client.upsert(
            collection_name=self.COLLECTION_NAME,
            points=[point]
        )

    async def retrieve(self, query_embedding: List[float], thread_id: str = None, limit: int = 10, score_threshold: float = 0.7) -> List[Memory]:
        from qdrant_client.models import Filter, FieldCondition, MatchValue
        
        filter_condition = None
        if thread_id:
            filter_condition = Filter(
                must=[FieldCondition(key="thread_id", match=MatchValue(value=thread_id))]
            )
        
        results = self.client.search(
            collection_name=self.COLLECTION_NAME,
            query_vector=query_embedding,
            query_filter=filter_condition,
            limit=limit,
            score_threshold=score_threshold
        )
        
        return [
            Memory(
                id=result.id,
                thread_id=result.payload["thread_id"],
                content=result.payload["content"],
                embedding=result.vector,
                memory_type=MemoryType.LONG_TERM,
                importance=result.payload["importance"],
                metadata=result.payload.get("metadata", {}),
                created_at=datetime.fromisoformat(result.payload["created_at"]),
                score=result.score
            )
            for result in results
        ]

    async def delete(self, memory_id: str):
        self.client.delete(
            collection_name=self.COLLECTION_NAME,
            points_selector=[memory_id]
        )

    async def clear(self, thread_id: str = None):
        if thread_id:
            from qdrant_client.models import Filter, FieldCondition, MatchValue
            filter_condition = Filter(
                must=[FieldCondition(key="thread_id", match=MatchValue(value=thread_id))]
            )
            self.client.delete(
                collection_name=self.COLLECTION_NAME,
                points_selector=filter_condition
            )
        else:
            self.client.delete_collection(collection_name=self.COLLECTION_NAME)
            self._ensure_collection()