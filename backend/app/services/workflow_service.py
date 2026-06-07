from typing import Dict, Any, Optional, AsyncGenerator, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.models.workflow import Workflow, WorkflowExecution, WorkflowStatus
from app.schemas.workflow import WorkflowCreate, WorkflowUpdate, WorkflowResponse


class WorkflowService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_workflow(self, request: WorkflowCreate) -> WorkflowResponse:
        workflow = Workflow(
            name=request.name,
            description=request.description,
            definition={
                "nodes": [node.dict() for node in request.nodes],
                "edges": [edge.dict() for edge in request.edges],
                "entry_point": request.entry_point
            }
        )
        
        self.db.add(workflow)
        await self.db.commit()
        await self.db.refresh(workflow)
        
        return await self._to_response(workflow)

    async def get_workflow(self, workflow_id: str) -> Optional[WorkflowResponse]:
        stmt = select(Workflow).where(Workflow.id == workflow_id)
        result = await self.db.execute(stmt)
        workflow = result.scalar_one_or_none()
        
        if workflow:
            return await self._to_response(workflow)
        return None

    async def list_workflows(self, skip: int = 0, limit: int = 20) -> List[WorkflowResponse]:
        stmt = select(Workflow).order_by(desc(Workflow.created_at)).offset(skip).limit(limit)
        result = await self.db.execute(stmt)
        workflows = result.scalars().all()
        
        return [await self._to_response(w) for w in workflows]

    async def update_workflow(self, workflow_id: str, request: WorkflowUpdate) -> Optional[WorkflowResponse]:
        stmt = select(Workflow).where(Workflow.id == workflow_id)
        result = await self.db.execute(stmt)
        workflow = result.scalar_one_or_none()
        
        if not workflow:
            return None
        
        if request.name:
            workflow.name = request.name
        if request.description:
            workflow.description = request.description
        
        await self.db.commit()
        await self.db.refresh(workflow)
        
        return await self._to_response(workflow)

    async def delete_workflow(self, workflow_id: str) -> bool:
        stmt = select(Workflow).where(Workflow.id == workflow_id)
        result = await self.db.execute(stmt)
        workflow = result.scalar_one_or_none()
        
        if workflow:
            workflow.is_deleted = True
            await self.db.commit()
            return True
        return False

    async def _to_response(self, workflow: Workflow) -> WorkflowResponse:
        definition = workflow.definition
        return WorkflowResponse(
            id=workflow.id,
            name=workflow.name,
            description=workflow.description,
            nodes=definition.get("nodes", []),
            edges=definition.get("edges", []),
            entry_point=definition.get("entry_point", ""),
            status=workflow.status.value,
            created_at=workflow.created_at,
            updated_at=workflow.updated_at
        )