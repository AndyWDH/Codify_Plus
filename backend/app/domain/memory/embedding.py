from typing import List
import openai
from app.core.config import settings


class EmbeddingService:
    def __init__(self):
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY

    async def embed(self, text: str) -> List[float]:
        if not settings.OPENAI_API_KEY:
            return [0.0] * settings.EMBEDDING_DIMENSION
        
        response = await openai.Embedding.acreate(
            input=text,
            model=settings.EMBEDDING_MODEL
        )
        return response['data'][0]['embedding']