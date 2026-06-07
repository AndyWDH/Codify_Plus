from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
import uuid

from app.domain.sse.manager import SSEManager


router = APIRouter()


sse_manager = SSEManager()


@router.get("/connect/{thread_id}")
async def sse_connect(thread_id: str):
    client_id = str(uuid.uuid4())
    
    async def event_generator():
        async for message in sse_manager.connect(thread_id, client_id):
            yield message
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@router.get("/clients")
async def get_client_count():
    return {
        "thread_count": sse_manager.thread_count,
        "connection_count": sse_manager.connection_count
    }