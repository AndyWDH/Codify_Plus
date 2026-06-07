from typing import Dict, AsyncGenerator
import asyncio
import json
from datetime import datetime

from app.schemas.sse import SSEMessageType


class SSEManager:
    def __init__(self):
        self._connections: Dict[str, Dict[str, asyncio.Queue]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, thread_id: str, client_id: str) -> AsyncGenerator[str, None]:
        queue = asyncio.Queue(maxsize=100)

        async with self._lock:
            if thread_id not in self._connections:
                self._connections[thread_id] = {}
            self._connections[thread_id][client_id] = queue

        try:
            yield self._format_message({
                "type": SSEMessageType.HEARTBEAT,
                "data": {"connected": True},
                "timestamp": datetime.utcnow().isoformat()
            })

            while True:
                message = await queue.get()
                yield self._format_message(message)
        finally:
            async with self._lock:
                if thread_id in self._connections:
                    self._connections[thread_id].pop(client_id, None)
                    if not self._connections[thread_id]:
                        self._connections.pop(thread_id, None)

    async def broadcast(self, thread_id: str, message: Dict[str, object]):
        async with self._lock:
            if thread_id in self._connections:
                for queue in self._connections[thread_id].values():
                    try:
                        queue.put_nowait(message)
                    except asyncio.QueueFull:
                        pass

    async def send_to_client(self, thread_id: str, client_id: str, message: Dict[str, object]):
        async with self._lock:
            if thread_id in self._connections:
                queue = self._connections[thread_id].get(client_id)
                if queue:
                    await queue.put(message)

    async def broadcast_token(self, thread_id: str, token: str, is_final: bool = False):
        await self.broadcast(thread_id, {
            "type": SSEMessageType.LLM_TOKEN,
            "data": {"token": token, "is_final": is_final},
            "timestamp": datetime.utcnow().isoformat()
        })

    @property
    def connection_count(self) -> int:
        return sum(len(clients) for clients in self._connections.values())

    @property
    def thread_count(self) -> int:
        return len(self._connections)

    def _format_message(self, message: Dict[str, object]) -> str:
        return f"data: {json.dumps(message, ensure_ascii=False)}\n\n"