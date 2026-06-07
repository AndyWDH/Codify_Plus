from typing import Optional
from qdrant_client import QdrantClient

from app.core.config import settings

qdrant_client: Optional[QdrantClient] = None


async def init_qdrant() -> QdrantClient:
    global qdrant_client
    qdrant_client = QdrantClient(url=settings.QDRANT_URL)
    return qdrant_client


async def get_qdrant_client() -> QdrantClient:
    if not qdrant_client:
        await init_qdrant()
    return qdrant_client