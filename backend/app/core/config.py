from pydantic_settings import BaseSettings
from typing import List, Optional


class Settings(BaseSettings):
    APP_NAME: str = "Codify Plus"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    API_PREFIX: str = "/api/v1"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8000"]
    
    DATABASE_URL: str = "sqlite+aiosqlite:///./test.db"
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20
    
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_MAX_CONNECTIONS: int = 50
    
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_COLLECTION: str = "codify_plus_memories"
    
    SECRET_KEY: str = "codify_plus_secret_key_2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4"
    OPENAI_MAX_TOKENS: int = 2000
    OPENAI_TEMPERATURE: float = 0.7
    
    LLAMA_CLOUD_API_KEY: Optional[str] = None
    EMBEDDING_MODEL: str = "text-embedding-3-small"
    EMBEDDING_DIMENSION: int = 1536
    
    SHORT_TERM_TTL: int = 1800
    SHORT_TERM_MAX_MEMORIES: int = 100
    MEDIUM_TERM_TTL: int = 604800
    
    SSE_HEARTBEAT_INTERVAL: int = 30
    SSE_QUEUE_SIZE: int = 100
    
    RATE_LIMIT_PER_MINUTE: int = 100
    
    LOG_LEVEL: str = "INFO"
    LOG_FILE: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()