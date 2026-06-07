import asyncio
from datetime import datetime

from app.domain.sse.manager import SSEManager
from app.schemas.sse import SSEMessageType
from app.core.config import settings


async def start_heartbeat_task(sse_manager: SSEManager) -> asyncio.Task:
    async def heartbeat_loop():
        while True:
            await asyncio.sleep(settings.SSE_HEARTBEAT_INTERVAL)
            
            async with sse_manager._lock:
                for thread_id, clients in sse_manager._connections.items():
                    for client_id, queue in clients.items():
                        try:
                            queue.put_nowait({
                                "type": SSEMessageType.HEARTBEAT,
                                "data": {"timestamp": datetime.utcnow().isoformat()},
                                "timestamp": datetime.utcnow().isoformat()
                            })
                        except asyncio.QueueFull:
                            clients.pop(client_id, None)
    
    return asyncio.create_task(heartbeat_loop())