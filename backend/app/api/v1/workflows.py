from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from typing import Optional, List
import uuid
import json

from app.schemas.workflow import WorkflowCreate, WorkflowUpdate, WorkflowResponse, WorkflowExecuteRequest
from app.services.workflow_service import WorkflowService
from app.core.database import get_db_session
from sqlalchemy.ext.asyncio import AsyncSession


router = APIRouter()


async def get_workflow_service(db: AsyncSession = Depends(get_db_session)) -> WorkflowService:
    return WorkflowService(db)


@router.post("/", response_model=WorkflowResponse)
async def create_workflow(
    request: WorkflowCreate,
    service: WorkflowService = Depends(get_workflow_service)
):
    return await service.create_workflow(request)


@router.get("/", response_model=List[WorkflowResponse])
async def list_workflows(
    skip: int = 0,
    limit: int = 20,
    service: WorkflowService = Depends(get_workflow_service)
):
    return await service.list_workflows(skip, limit)


@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(
    workflow_id: str,
    service: WorkflowService = Depends(get_workflow_service)
):
    workflow = await service.get_workflow(workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="工作流不存在")
    return workflow


@router.put("/{workflow_id}", response_model=WorkflowResponse)
async def update_workflow(
    workflow_id: str,
    request: WorkflowUpdate,
    service: WorkflowService = Depends(get_workflow_service)
):
    workflow = await service.update_workflow(workflow_id, request)
    if not workflow:
        raise HTTPException(status_code=404, detail="工作流不存在")
    return workflow


@router.delete("/{workflow_id}")
async def delete_workflow(
    workflow_id: str,
    service: WorkflowService = Depends(get_workflow_service)
):
    success = await service.delete_workflow(workflow_id)
    if not success:
        raise HTTPException(status_code=404, detail="工作流不存在")
    return {"status": "deleted"}


@router.post("/{workflow_id}/execute")
async def execute_workflow(
    workflow_id: str,
    request: WorkflowExecuteRequest,
    enable_stream: bool = True,
    service: WorkflowService = Depends(get_workflow_service)
):
    thread_id = request.thread_id or str(uuid.uuid4())
    
    if enable_stream:
        async def event_generator():
            data = json.dumps({
                'type': 'workflow_start',
                'thread_id': thread_id,
                'workflow_id': workflow_id
            }, ensure_ascii=False)
            yield f"data: {data}\n\n"
        
        return StreamingResponse(
            event_generator(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no"
            }
        )
    else:
        return {"execution_id": thread_id, "result": {}}