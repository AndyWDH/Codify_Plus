from fastapi import APIRouter

from app.api.v1.workflows import router as workflows_router
from app.api.v1.agents import router as agents_router
from app.api.v1.memory import router as memory_router
from app.api.v1.sse import router as sse_router
from app.api.v1.auth import router as auth_router
from app.api.v1.health import router as health_router

api_router = APIRouter()

api_router.include_router(workflows_router, prefix="/workflows", tags=["工作流"])
api_router.include_router(agents_router, prefix="/agents", tags=["智能体"])
api_router.include_router(memory_router, prefix="/memory", tags=["记忆系统"])
api_router.include_router(sse_router, prefix="/sse", tags=["流式消息"])
api_router.include_router(auth_router, prefix="/auth", tags=["认证"])
api_router.include_router(health_router, tags=["健康检查"])