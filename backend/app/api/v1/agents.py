from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
import uuid

from app.schemas.agent import AgentRoleCreate, AgentRoleResponse, AgentTaskCreate, AgentTaskResponse, AgentTaskExecuteRequest
from app.services.agent_service import AgentService
from app.core.database import get_db_session
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter()


async def get_agent_service(db: AsyncSession = Depends(get_db_session)) -> AgentService:
    return AgentService(db)


@router.post("/roles", response_model=AgentRoleResponse)
async def create_agent_role(
    request: AgentRoleCreate,
    service: AgentService = Depends(get_agent_service)
):
    return await service.create_role(request)


@router.get("/roles", response_model=List[AgentRoleResponse])
async def list_agent_roles(
    skip: int = 0,
    limit: int = 20,
    service: AgentService = Depends(get_agent_service)
):
    return await service.list_roles(skip, limit)


@router.get("/roles/{role_id}", response_model=AgentRoleResponse)
async def get_agent_role(
    role_id: str,
    service: AgentService = Depends(get_agent_service)
):
    role = await service.get_role(role_id)
    if not role:
        raise HTTPException(status_code=404, detail="角色不存在")
    return role


@router.post("/tasks", response_model=AgentTaskResponse)
async def create_agent_task(
    request: AgentTaskCreate,
    service: AgentService = Depends(get_agent_service)
):
    return await service.create_task(request)


@router.get("/tasks", response_model=List[AgentTaskResponse])
async def list_agent_tasks(
    skip: int = 0,
    limit: int = 20,
    service: AgentService = Depends(get_agent_service)
):
    return await service.list_tasks(skip, limit)


@router.post("/tasks/{task_id}/execute")
async def execute_agent_task(
    task_id: str,
    request: AgentTaskExecuteRequest,
    service: AgentService = Depends(get_agent_service)
):
    thread_id = request.thread_id or str(uuid.uuid4())
    return {"task_id": task_id, "thread_id": thread_id, "status": "started"}


@router.get("/tools")
async def list_available_tools():
    return [
        {"id": "web_search", "name": "网络搜索", "description": "执行网络搜索"},
        {"id": "file_write", "name": "文件写入", "description": "写入文件"},
        {"id": "python_runner", "name": "代码执行", "description": "执行Python代码"}
    ]