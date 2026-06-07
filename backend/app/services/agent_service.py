from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.models.agent import AgentRole, AgentTask, CollaborationMode
from app.schemas.agent import AgentRoleCreate, AgentRoleResponse, AgentTaskCreate, AgentTaskResponse


class AgentService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_role(self, request: AgentRoleCreate) -> AgentRoleResponse:
        role = AgentRole(
            name=request.name,
            goal=request.goal,
            backstory=request.backstory,
            allow_delegation=request.allow_delegation,
            tools=request.tools,
            llm_config=request.llm_config
        )
        
        self.db.add(role)
        await self.db.commit()
        await self.db.refresh(role)
        
        return await self._role_to_response(role)

    async def list_roles(self, skip: int = 0, limit: int = 20) -> List[AgentRoleResponse]:
        stmt = select(AgentRole).order_by(desc(AgentRole.created_at)).offset(skip).limit(limit)
        result = await self.db.execute(stmt)
        roles = result.scalars().all()
        
        return [await self._role_to_response(r) for r in roles]

    async def get_role(self, role_id: str) -> Optional[AgentRoleResponse]:
        stmt = select(AgentRole).where(AgentRole.id == role_id)
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        
        if role:
            return await self._role_to_response(role)
        return None

    async def create_task(self, request: AgentTaskCreate) -> AgentTaskResponse:
        task = AgentTask(
            name=request.name,
            description=request.description,
            mode=CollaborationMode(request.mode) if request.mode else None,
            roles=request.roles,
            subtasks=request.subtasks,
            context=request.context
        )
        
        self.db.add(task)
        await self.db.commit()
        await self.db.refresh(task)
        
        return await self._task_to_response(task)

    async def list_tasks(self, skip: int = 0, limit: int = 20) -> List[AgentTaskResponse]:
        stmt = select(AgentTask).order_by(desc(AgentTask.created_at)).offset(skip).limit(limit)
        result = await self.db.execute(stmt)
        tasks = result.scalars().all()
        
        return [await self._task_to_response(t) for t in tasks]

    async def _role_to_response(self, role: AgentRole) -> AgentRoleResponse:
        return AgentRoleResponse(
            id=role.id,
            name=role.name,
            goal=role.goal,
            backstory=role.backstory,
            allow_delegation=role.allow_delegation,
            tools=role.tools,
            llm_config=role.llm_config,
            created_at=role.created_at
        )

    async def _task_to_response(self, task: AgentTask) -> AgentTaskResponse:
        return AgentTaskResponse(
            id=task.id,
            name=task.name,
            description=task.description,
            mode=task.mode.value if task.mode else "",
            status=task.status,
            created_at=task.created_at,
            started_at=task.started_at,
            completed_at=task.completed_at
        )