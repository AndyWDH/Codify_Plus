# 技术规格文档 (Technical Specification)

> **方案A**: 全代码实现（技术团队）  
> **版本**: v2.0  
> **日期**: 2026-06-06  
> **状态**: 增强版本（异步API + SSE流式 + 多级记忆系统）

---

## 📋 目录

1. [系统概述](#1-系统概述)
2. [技术架构](#2-技术架构)
3. [核心模块设计](#3-核心模块设计)
4. [异步API与SSE流式设计](#4-异步api与sse流式设计)
5. [记忆处理系统](#5-记忆处理系统)
6. [数据结构定义](#6-数据结构定义)
7. [部署架构](#7-部署架构)
8. [开发计划](#8-开发计划)

---

## 1. 系统概述

### 1.1 项目目标
构建一个融合六大项目优势的企业级智能体平台，支持：
- 复杂流程编排
- 多智能体协作
- 知识增强检索
- 完全自主任务执行
- 可视化监控与管理
- **多级记忆管理**（短期/中期/长期）
- **异步流式交互**（SSE实时推送）

### 1.2 核心特性
| 特性 | 说明 |
|------|------|
| 多模式协作 | 支持CrewAI（流程式）、AutoGen（对话式）、AutoGPT（自主式）三种协作模式 |
| 知识增强 | 基于LlamaIndex的RAG引擎，支持多源数据接入 |
| 流程编排 | 基于LangGraph的图结构工作流，支持状态持久化 |
| 百模兼容 | 统一模型网关，支持OpenAI、Anthropic、通义千问等 |
| 可观测性 | 完整的日志、监控、调试能力 |
| **异步API** | 全异步IO设计，高并发支持 |
| **SSE流式** | Server-Sent Events实时推送，支持流式响应 |
| **多级记忆** | 短期（Redis）、中期（会话）、长期（向量存储）三层记忆架构 |

---

## 2. 技术架构

### 2.1 技术栈

#### 后端技术栈
```
语言: Python 3.11+
├─ Web框架: FastAPI (异步原生支持)
├─ 异步任务: asyncio + BackgroundTasks
├─ 流程编排: LangGraph
├─ 知识管理: LlamaIndex
├─ Agent协作: CrewAI + AutoGen
├─ 自主决策: AutoGPT核心逻辑
├─ 向量数据库: Qdrant / Milvus
├─ 缓存/记忆: Redis (短期+中期记忆)
├─ 数据库: PostgreSQL (长期记忆+业务数据)
├─ 消息队列: RabbitMQ / Kafka (异步任务队列)
├─ SSE流式: FastAPI StreamingResponse + EventSourceResponse
└─ 监控: Prometheus + Grafana + LangSmith
```

#### 前端技术栈
```
框架: React 18+
├─ UI组件库: Ant Design
├─ 状态管理: Redux Toolkit + RTK Query
├─ SSE客户端: EventSource API / @microsoft/fetch-event-source
├─ 图表: ECharts / Recharts
├─ 可视化编排: React Flow
└─ 构建工具: Vite
```

#### 基础设施
```
容器化: Docker + Docker Compose
编排: Kubernetes (生产环境)
服务网格: Istio (可选)
CI/CD: GitHub Actions / GitLab CI
日志: ELK Stack (Elasticsearch + Logstash + Kibana)
追踪: Jaeger + LangSmith
```

### 2.2 系统分层架构（增强版）

```
┌─────────────────────────────────────────────────────────────────┐
│                        表现层 (Presentation)                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Web控制台     │  │  SSE流式前端    │  │   Webhook       │  │
│  │   (React)      │  │  (实时推送)     │  │   回调         │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        应用层 (Application)                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Agent Orchestration Service (异步)            │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │  │
│  │  │ Workflow     │  │ Task         │  │ Agent        │    │  │
│  │  │ Manager      │  │ Dispatcher   │  │ Registry     │    │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘    │  │
│  │  ┌──────────────────────────────────────────────────┐     │  │
│  │  │         Memory Manager (多级记忆)                 │     │  │
│  │  │  短期记忆 ↔ 中期记忆 ↔ 长期记忆                 │     │  │
│  │  └──────────────────────────────────────────────────┘     │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        领域层 (Domain)                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │  LangGraph      │  │  LlamaIndex     │  │  Agent引擎     │  │
│  │  流程引擎       │  │  RAG引擎        │  │  (Crew/AutoGen) │  │
│  │  (异步执行)    │  │  (异步检索)    │  │  (异步协作)   │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        基础设施层 (Infrastructure)                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │  LLM网关 │ │向量DB    │ │对象存储  │ │ 消息队列 │ │ 缓存   │ │
│  │ (异步)  │ │(Qdrant)  │ │(MinIO)   │ │(RabbitMQ) │ │(Redis) │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 目录结构（增强版）

```
codify-plus/
├── backend/                      # 后端服务
│   ├── app/
│   │   ├── api/                  # API路由
│   │   │   ├── v1/
│   │   │   │   ├── workflows.py  # 异步工作流API
│   │   │   │   ├── agents.py     # 异步AgentAPI
│   │   │   │   ├── knowledge.py  # 异步知识API
│   │   │   │   ├── memory.py     # 记忆管理API
│   │   │   │   └── sse.py        # SSE流式API
│   │   │   └── dependencies.py   # 异步依赖注入
│   │   ├── core/                 # 核心模块
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   ├── logging.py
│   │   │   └── sse_manager.py    # SSE连接管理器
│   │   ├── domain/               # 领域逻辑
│   │   │   ├── workflow/         # LangGraph集成
│   │   │   ├── knowledge/        # LlamaIndex集成
│   │   │   ├── agents/           # Agent引擎
│   │   │   │   ├── crewai/
│   │   │   │   ├── autogen/
│   │   │   │   └── autogpt/
│   │   │   └── memory/           # 记忆系统
│   │   │       ├── short_term.py # 短期记忆（Redis）
│   │   │       ├── medium_term.py# 中期记忆（会话）
│   │   │       └── long_term.py  # 长期记忆（向量DB）
│   │   ├── models/               # 数据模型
│   │   ├── services/             # 业务服务
│   │   └── schemas/              # Pydantic模式
│   ├── tests/                    # 测试
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/                     # 前端应用
│   ├── src/
│   │   ├── components/
│   │   │   ├── sse/             # SSE组件
│   │   │   └── memory/          # 记忆可视化
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── sseService.ts    # SSE客户端服务
│   │   ├── store/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
│
├── docs/                         # 文档
├── docker/                       # Docker配置
├── k8s/                          # Kubernetes配置
└── README.md
```

---

## 3. 核心模块设计

### 3.1 工作流引擎模块 (LangGraph集成)

#### 3.1.1 模块职责
- 图结构工作流定义与执行
- 全局状态管理
- 检查点持久化
- 人机交互节点支持
- **异步流式执行**

#### 3.1.2 核心类设计（异步版本）

```python
# app/domain/workflow/engine.py
from typing import Dict, Any, Optional, AsyncGenerator
from langgraph.graph import StateGraph, END
from langgraph.checkpoint import BaseCheckpointSaver
from app.models.workflow import WorkflowDefinition, WorkflowState
import asyncio

class WorkflowEngine:
    """工作流引擎 - 封装LangGraph（异步版本）"""

    def __init__(self, checkpoint_saver: Optional[BaseCheckpointSaver] = None):
        self.checkpoint_saver = checkpoint_saver
        self._workflows: Dict[str, WorkflowDefinition] = {}
        self._sse_manager = None  # SSE管理器注入

    def register_workflow(self, workflow_def: WorkflowDefinition):
        """注册工作流定义"""
        self._workflows[workflow_def.id] = workflow_def

    def compile_workflow(self, workflow_def: WorkflowDefinition) -> StateGraph:
        """编译工作流定义为LangGraph"""
        graph = StateGraph(WorkflowState)

        for node in workflow_def.nodes:
            graph.add_node(node.id, node.handler)

        for edge in workflow_def.edges:
            if edge.condition:
                graph.add_conditional_edges(
                    edge.source,
                    edge.condition,
                    edge.targets
                )
            else:
                graph.add_edge(edge.source, edge.target)

        graph.set_entry_point(workflow_def.entry_point)

        return graph.compile(checkpointer=self.checkpoint_saver)

    async def execute_workflow(
        self,
        workflow_id: str,
        initial_state: Dict[str, Any],
        thread_id: Optional[str] = None,
        sse_callback: Optional[callable] = None
    ) -> Dict[str, Any]:
        """异步执行工作流（支持SSE推送）"""
        workflow_def = self._workflows.get(workflow_id)
        if not workflow_def:
            raise ValueError(f"Workflow {workflow_id} not found")

        app = self.compile_workflow(workflow_def)
        config = {"configurable": {"thread_id": thread_id}} if thread_id else {}

        # 异步流式执行
        async for state_update in app.astream(initial_state, config=config):
            # SSE推送状态更新
            if sse_callback:
                await sse_callback(state_update)
            # 也可以通过Redis Pub/Sub广播
            if self._sse_manager:
                await self._sse_manager.broadcast(thread_id, state_update)

        result = await app.ainvoke(initial_state, config=config)
        return result

    async def execute_workflow_stream(
        self,
        workflow_id: str,
        initial_state: Dict[str, Any],
        thread_id: Optional[str] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """流式执行工作流（生成器模式）"""
        workflow_def = self._workflows.get(workflow_id)
        if not workflow_def:
            raise ValueError(f"Workflow {workflow_id} not found")

        app = self.compile_workflow(workflow_def)
        config = {"configurable": {"thread_id": thread_id}} if thread_id else {}

        async for state_update in app.astream(initial_state, config=config):
            yield {
                "type": "state_update",
                "data": state_update,
                "thread_id": thread_id
            }
```

### 3.2 知识管理模块 (LlamaIndex集成)

#### 3.2.1 核心类设计（异步版本）

```python
# app/domain/knowledge/engine.py
from typing import List, Dict, Any, Optional, AsyncGenerator
from llama_index.core import (
    VectorStoreIndex,
    SummaryIndex,
    KnowledgeGraphIndex,
    StorageContext,
    Settings
)
from llama_index.core.retrievers import QueryFusionRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.core.callbacks import AsyncCallbackManager
from app.models.knowledge import Document, Chunk, RetrievalResult
import asyncio

class KnowledgeEngine:
    """知识引擎 - 封装LlamaIndex（异步版本）"""

    def __init__(self, storage_context: Optional[StorageContext] = None):
        self.storage_context = storage_context
        self._indices: Dict[str, VectorStoreIndex] = {}
        self._query_engines: Dict[str, RetrieverQueryEngine] = {}

    async def index_document(self, document: Document) -> str:
        """异步索引单个文档"""
        llama_doc = self._convert_to_llama_document(document)

        index = await asyncio.to_thread(
            VectorStoreIndex.from_documents,
            [llama_doc],
            storage_context=self.storage_context
        )

        index_id = f"index_{document.id}"
        self._indices[index_id] = index

        await self._setup_query_engine(index_id, index)

        return index_id

    async def query(
        self,
        query: str,
        index_ids: Optional[List[str]] = None,
        top_k: int = 5,
        enable_hybrid: bool = True
    ) -> List[RetrievalResult]:
        """异步执行检索查询"""
        if not index_ids:
            index_ids = list(self._indices.keys())

        retrievers = []
        for index_id in index_ids:
            index = self._indices.get(index_id)
            if not index:
                continue

            if enable_hybrid:
                vector_retriever = index.as_retriever(similarity_top_k=top_k)
                retrievers.append(vector_retriever)
            else:
                retrievers.append(index.as_retriever(similarity_top_k=top_k))

        fusion_retriever = QueryFusionRetriever(
            retrievers,
            similarity_top_k=top_k,
            num_queries=4,
            use_async=True
        )

        query_engine = RetrieverQueryEngine.from_args(fusion_retriever)
        response = await query_engine.aquery(query)

        return self._convert_to_retrieval_results(response)

    async def query_stream(
        self,
        query: str,
        index_ids: Optional[List[str]] = None,
        top_k: int = 5
    ) -> AsyncGenerator[RetrievalResult, None]:
        """流式检索（逐步返回结果）"""
        if not index_ids:
            index_ids = list(self._indices.keys())

        for index_id in index_ids:
            index = self._indices.get(index_id)
            if not index:
                continue

            retriever = index.as_retriever(similarity_top_k=top_k)
            nodes = await retriever.aretrieve(query)

            for node in nodes:
                yield RetrievalResult(
                    content=node.node.text,
                    metadata=node.node.metadata,
                    score=node.score or 0.0,
                    source=node.node.id_
                )
                # 流式间隔，模拟打字效果
                await asyncio.sleep(0.05)
```

---

## 4. 异步API与SSE流式设计

### 4.1 异步API设计原则

1. **全面异步化**: 所有IO操作使用async/await
2. **流式响应**: 长任务使用SSE实时推送
3. **背压处理**: 消费者慢时暂停生产者
4. **资源池化**: 数据库连接池、HTTP连接池

### 4.2 SSE流式消息协议

```python
# app/core/sse_manager.py
from typing import Dict, Set, Optional, AsyncGenerator
from fastapi import Request
from starlette.responses import StreamingResponse
import json
import asyncio
from datetime import datetime

class SSEManager:
    """SSE连接管理器"""

    def __init__(self):
        # 维护活跃连接: {thread_id: {client_id: asyncio.Queue}}
        self._connections: Dict[str, Dict[str, asyncio.Queue]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, thread_id: str, client_id: str) -> AsyncGenerator[str, None]:
        """建立SSE连接"""
        queue = asyncio.Queue(maxsize=100)

        async with self._lock:
            if thread_id not in self._connections:
                self._connections[thread_id] = {}
            self._connections[thread_id][client_id] = queue

        try:
            while True:
                message = await queue.get()
                yield f"data: {json.dumps(message, ensure_ascii=False)}\n\n"
        finally:
            async with self._lock:
                if thread_id in self._connections:
                    self._connections[thread_id].pop(client_id, None)

    async def broadcast(self, thread_id: str, message: dict):
        """广播消息到指定线程的所有客户端"""
        async with self._lock:
            if thread_id in self._connections:
                for queue in self._connections[thread_id].values():
                    try:
                        queue.put_nowait(message)
                    except asyncio.QueueFull:
                        pass  # 背压处理：队列满时丢弃最旧消息

    async def send_to_client(self, thread_id: str, client_id: str, message: dict):
        """向指定客户端发送消息"""
        async with self._lock:
            if thread_id in self._connections:
                queue = self._connections[thread_id].get(client_id)
                if queue:
                    await queue.put(message)

    @property
    def connection_count(self) -> int:
        """获取总连接数"""
        return sum(len(clients) for clients in self._connections.values())
```

### 4.3 SSE消息格式定义

```python
# app/schemas/sse.py
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
from datetime import datetime
from enum import Enum

class SSEMessageType(str, Enum):
    # 工作流相关
    WORKFLOW_START = "workflow_start"
    WORKFLOW_STATE_UPDATE = "workflow_state_update"
    WORKFLOW_COMPLETE = "workflow_complete"
    WORKFLOW_ERROR = "workflow_error"

    # Agent相关
    AGENT_THINKING = "agent_thinking"
    AGENT_ACTION = "agent_action"
    AGENT_RESULT = "agent_result"

    # LLM相关
    LLM_TOKEN = "llm_token"  # 流式token
    LLM_COMPLETE = "llm_complete"

    # 记忆相关
    MEMORY_RETRIEVED = "memory_retrieved"
    MEMORY_STORED = "memory_stored"

    # 通用
    HEARTBEAT = "heartbeat"
    PROGRESS = "progress"

class SSEMessage(BaseModel):
    """SSE消息格式"""
    type: SSEMessageType
    data: Dict[str, Any]
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    thread_id: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

class TokenStreamMessage(BaseModel):
    """流式Token消息"""
    type: str = "llm_token"
    token: str
    is_final: bool = False
    agent_id: Optional[str] = None
```

### 4.4 异步API实现示例

#### 4.4.1 工作流执行API（异步 + SSE）

```python
# app/api/v1/workflows.py
from fastapi import APIRouter, Depends, BackgroundTasks
from fastapi.responses import StreamingResponse
from typing import Optional
import uuid
import asyncio

router = APIRouter(prefix="/api/v1/workflows", tags=["workflows"])

@router.post("/{workflow_id}/execute")
async def execute_workflow(
    workflow_id: str,
    initial_state: dict,
    thread_id: Optional[str] = None,
    enable_stream: bool = True,
    sse_manager: SSEManager = Depends(get_sse_manager),
    workflow_engine: WorkflowEngine = Depends(get_workflow_engine)
):
    """
    异步执行工作流，支持SSE流式推送
    """
    # 生成或使用thread_id
    thread_id = thread_id or str(uuid.uuid4())

    if enable_stream:
        # SSE流式响应
        async def event_generator():
            client_id = str(uuid.uuid4())

            # 发送开始消息
            yield f"data: {json.dumps({
                'type': 'workflow_start',
                'thread_id': thread_id,
                'workflow_id': workflow_id
            }, ensure_ascii=False)}\n\n"

            # 创建异步任务执行工作流
            async def run_workflow():
                try:
                    async for state_update in workflow_engine.execute_workflow_stream(
                        workflow_id, initial_state, thread_id
                    ):
                        # SSE推送状态更新
                        message = {
                            'type': 'workflow_state_update',
                            'data': state_update,
                            'thread_id': thread_id
                        }
                        await sse_manager.send_to_client(thread_id, client_id, message)

                        # 直接yield（备用）
                        yield f"data: {json.dumps(message, ensure_ascii=False)}\n\n"

                    # 发送完成消息
                    yield f"data: {json.dumps({
                        'type': 'workflow_complete',
                        'thread_id': thread_id
                    }, ensure_ascii=False)}\n\n"

                except Exception as e:
                    yield f"data: {json.dumps({
                        'type': 'workflow_error',
                        'error': str(e),
                        'thread_id': thread_id
                    }, ensure_ascii=False)}\n\n"

            # 启动后台任务
            task = asyncio.create_task(run_workflow())

            # 保持连接，直到任务完成或客户端断开
            try:
                async for message in sse_manager.connect(thread_id, client_id):
                    yield message
            finally:
                task.cancel()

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
        # 非流式响应
        result = await workflow_engine.execute_workflow(
            workflow_id, initial_state, thread_id
        )
        return {"execution_id": thread_id, "result": result}
```

#### 4.4.2 Agent对话API（异步 + SSE流式Token）

```python
# app/api/v1/agents.py
@router.post("/{agent_id}/chat/stream")
async def agent_chat_stream(
    agent_id: str,
    message: str,
    thread_id: Optional[str] = None,
    use_memory: bool = True,
    sse_manager: SSEManager = Depends(get_sse_manager),
    agent_engine: AgentEngine = Depends(get_agent_engine),
    memory_manager: MemoryManager = Depends(get_memory_manager)
):
    """
    Agent流式对话，支持Token级SSE推送
    """
    thread_id = thread_id or str(uuid.uuid4())

    async def token_generator():
        client_id = str(uuid.uuid4())

        # 1. 检索相关记忆
        if use_memory:
            memories = await memory_manager.retrieve(
                thread_id=thread_id,
                query=message,
                limit=5
            )

            # SSE推送记忆检索结果
            yield f"data: {json.dumps({
                'type': 'memory_retrieved',
                'memories': [m.dict() for m in memories]
            }, ensure_ascii=False)}\n\n"

            # 将记忆注入上下文
            context = "\n".join([m.content for m in memories])
            enhanced_message = f"[相关记忆]\n{context}\n\n[当前问题]\n{message}"
        else:
            enhanced_message = message

        # 2. 开始流式生成
        try:
            async for token in agent_engine.chat_stream(agent_id, enhanced_message):
                # SSE推送每个token
                yield f"data: {json.dumps({
                    'type': 'llm_token',
                    'token': token,
                    'is_final': False
                }, ensure_ascii=False)}\n\n"

            # 3. 完成时存储记忆
            if use_memory:
                await memory_manager.store(
                    thread_id=thread_id,
                    user_message=message,
                    assistant_response="".join(tokens),  # 简化
                    memory_type=MemoryType.SHORT_TERM
                )

            # 4. 发送完成信号
            yield f"data: {json.dumps({
                'type': 'llm_complete',
                'tokens_count': len(tokens)
            }, ensure_ascii=False)}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({
                'type': 'error',
                'error': str(e)
            }, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        token_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
```

#### 4.4.3 记忆管理API（异步）

```python
# app/api/v1/memory.py
@router.post("/memory/retrieve")
async def retrieve_memories(
    query: str,
    thread_id: str,
    memory_level: Optional[str] = "all",  # short, medium, long, all
    limit: int = 10
):
    """
    异步检索记忆
    """
    memory_manager = await get_memory_manager()

    if memory_level == "all":
        # 跨所有层级检索
        short_memories = await memory_manager.retrieve_short_term(thread_id, query, limit)
        medium_memories = await memory_manager.retrieve_medium_term(thread_id, query, limit)
        long_memories = await memory_manager.retrieve_long_term(query, limit)

        return {
            "short_term": [m.dict() for m in short_memories],
            "medium_term": [m.dict() for m in medium_memories],
            "long_term": [m.dict() for m in long_memories]
        }
    else:
        memories = await memory_manager.retrieve(
            thread_id=thread_id,
            query=query,
            memory_type=MemoryType(memory_level),
            limit=limit
        )
        return {"memories": [m.dict() for m in memories]}


@router.post("/memory/store")
async def store_memory(
    thread_id: str,
    content: str,
    memory_type: str = "short",  # short, medium, long
    importance: float = 0.5  # 重要性评分，影响是否升级到长期记忆
):
    """
    异步存储记忆
    """
    memory_manager = await get_memory_manager()

    memory = await memory_manager.store(
        thread_id=thread_id,
        content=content,
        memory_type=MemoryType(memory_type),
        importance=importance
    )

    # 如果重要性高，异步升级到长期记忆
    if importance > 0.8:
        asyncio.create_task(
            memory_manager.upgrade_to_long_term(memory)
        )

    return {"memory_id": memory.id, "status": "stored"}


@router.delete("/memory/clear")
async def clear_memories(
    thread_id: str,
    memory_type: Optional[str] = None
):
    """
    清除记忆
    """
    memory_manager = await get_memory_manager()

    if memory_type:
        await memory_manager.clear(thread_id, MemoryType(memory_type))
    else:
        # 清除所有层级
        await memory_manager.clear_all(thread_id)

    return {"status": "cleared"}
```

---

## 5. 记忆处理系统

### 5.1 多级记忆架构概述

```
┌─────────────────────────────────────────────────────────────────┐
│                      用户交互层                                    │
│         (消息 → 短期记忆 → 中期记忆 → 长期记忆)                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   短期记忆 (Short-Term Memory)                     │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  存储: Redis                                                │ │
│  │  TTL: 5-30分钟（可配置）                                    │ │
│  │  内容: 当前对话上下文、最近N轮对话                            │ │
│  │  容量: 最近50-200条消息                                      │ │
│  │  特点: 高频读写、低延迟、LRU淘汰                             │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (自动升级)
┌─────────────────────────────────────────────────────────────────┐
│                   中期记忆 (Medium-Term Memory)                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  存储: Redis Hash + PostgreSQL                             │ │
│  │  TTL: 1-7天（可配置）                                      │ │
│  │  内容: 会话摘要、关键决策、重要上下文                         │ │
│  │  触发: 对话结束、重要事件标记、重要性评分>0.6                 │ │
│  │  特点: 语义聚合、增量更新、定期压缩                          │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (选择性升级)
┌─────────────────────────────────────────────────────────────────┐
│                   长期记忆 (Long-Term Memory)                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  存储: Qdrant向量数据库                                    │ │
│  │  生命周期: 永久（除非手动删除）                            │ │
│  │  内容: 用户偏好、领域知识、历史模式、关键经验                 │ │
│  │  触发: 重要性评分>0.8、明确标记、周期性总结                  │ │
│  │  特点: 向量检索、语义相似度、可持续学习                       │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 核心类设计

#### 5.2.1 记忆管理器（统一入口）

```python
# app/domain/memory/manager.py
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from enum import Enum
import asyncio

class MemoryType(str, Enum):
    SHORT_TERM = "short_term"
    MEDIUM_TERM = "medium_term"
    LONG_TERM = "long_term"

class MemoryManager:
    """统一记忆管理器"""

    def __init__(
        self,
        short_term_store: 'ShortTermMemory',
        medium_term_store: 'MediumTermMemory',
        long_term_store: 'LongTermMemory',
        embedding_service: 'EmbeddingService'
    ):
        self.short_term = short_term_store
        self.medium_term = medium_term_store
        self.long_term = long_term_store
        self.embedding = embedding_service

    async def store(
        self,
        thread_id: str,
        content: str,
        memory_type: MemoryType = MemoryType.SHORT_TERM,
        importance: float = 0.5,
        metadata: Optional[Dict[str, Any]] = None
    ) -> 'Memory':
        """存储记忆（自动选择存储层）"""
        # 1. 生成嵌入向量
        embedding = await self.embedding.embed(content)

        # 2. 创建记忆对象
        memory = Memory(
            id=str(uuid.uuid4()),
            thread_id=thread_id,
            content=content,
            embedding=embedding,
            memory_type=memory_type,
            importance=importance,
            metadata=metadata or {},
            created_at=datetime.utcnow()
        )

        # 3. 根据类型存储
        if memory_type == MemoryType.SHORT_TERM:
            await self.short_term.store(memory)
        elif memory_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.store(memory)
        else:
            await self.long_term.store(memory)

        # 4. 评估是否需要升级
        asyncio.create_task(self._evaluate_upgrade(memory))

        return memory

    async def retrieve(
        self,
        thread_id: str,
        query: str,
        memory_type: Optional[MemoryType] = None,
        limit: int = 10
    ) -> List['Memory']:
        """检索记忆"""
        query_embedding = await self.embedding.embed(query)

        if memory_type:
            # 指定类型检索
            return await self._retrieve_by_type(
                thread_id, query_embedding, memory_type, limit
            )
        else:
            # 全层级检索并合并
            results = []

            # 并行检索各层
            short_results = await self._retrieve_by_type(
                thread_id, query_embedding, MemoryType.SHORT_TERM, limit
            )
            medium_results = await self._retrieve_by_type(
                thread_id, query_embedding, MemoryType.MEDIUM_TERM, limit
            )
            long_results = await self._retrieve_by_type(
                thread_id, query_embedding, MemoryType.LONG_TERM, limit
            )

            results.extend(short_results)
            results.extend(medium_results)
            results.extend(long_results)

            # 按相关性 + 重要性排序
            results.sort(
                key=lambda m: m.score * 0.7 + m.importance * 0.3,
                reverse=True
            )

            return results[:limit]

    async def _retrieve_by_type(
        self,
        thread_id: str,
        query_embedding: List[float],
        memory_type: MemoryType,
        limit: int
    ) -> List['Memory']:
        """根据类型检索"""
        if memory_type == MemoryType.SHORT_TERM:
            return await self.short_term.retrieve(thread_id, query_embedding, limit)
        elif memory_type == MemoryType.MEDIUM_TERM:
            return await self.medium_term.retrieve(thread_id, query_embedding, limit)
        else:
            return await self.long_term.retrieve(query_embedding, limit)

    async def _evaluate_upgrade(self, memory: 'Memory'):
        """评估是否需要升级记忆层级"""
        if memory.memory_type == MemoryType.SHORT_TERM:
            # 检查是否应该升级到中期
            if memory.importance > 0.6:
                await self._upgrade_memory(memory, MemoryType.MEDIUM_TERM)

        elif memory.memory_type == MemoryType.MEDIUM_TERM:
            # 检查是否应该升级到长期
            if memory.importance > 0.8:
                await self._upgrade_memory(memory, MemoryType.LONG_TERM)

    async def _upgrade_memory(
        self,
        memory: 'Memory',
        target_type: MemoryType
    ):
        """升级记忆到更高层级"""
        # 从原存储删除
        if memory.memory_type == MemoryType.SHORT_TERM:
            await self.short_term.delete(memory.id)
        elif memory.memory_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.delete(memory.id)

        # 更新类型并存储到新位置
        memory.memory_type = target_type
        memory.upgraded_at = datetime.utcnow()

        if target_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.store(memory)
        else:
            await self.long_term.store(memory)

    async def consolidate_short_to_medium(self, thread_id: str):
        """将短期记忆压缩为中期记忆"""
        # 1. 获取所有短期记忆
        short_memories = await self.short_term.get_all(thread_id)

        if not short_memories:
            return

        # 2. 生成会话摘要
        summary = await self._generate_summary(short_memories)

        # 3. 存储为中期记忆
        await self.store(
            thread_id=thread_id,
            content=summary,
            memory_type=MemoryType.MEDIUM_TERM,
            importance=0.7,
            metadata={"source": "consolidation", "count": len(short_memories)}
        )

        # 4. 清空短期记忆
        await self.short_term.clear(thread_id)

    async def _generate_summary(self, memories: List['Memory']) -> str:
        """生成记忆摘要（使用LLM）"""
        # 简化实现，实际应该调用LLM
        contents = [m.content for m in memories]
        return f"会话摘要（共{len(memories)}条记忆）：" + "; ".join(contents[:5])
```

#### 5.2.2 短期记忆（Redis实现）

```python
# app/domain/memory/short_term.py
from typing import List, Optional
import redis.asyncio as redis
import json
from datetime import timedelta

class ShortTermMemory:
    """短期记忆 - Redis实现"""

    KEY_PREFIX = "memory:short:"
    DEFAULT_TTL = timedelta(minutes=30)
    MAX_MEMORIES = 100

    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client

    async def store(self, memory: 'Memory'):
        """存储到Redis List + ZSet"""
        key = f"{self.KEY_PREFIX}{memory.thread_id}"

        # 1. 存储记忆内容（Hash）
        memory_key = f"{key}:{memory.id}"
        await self.redis.hset(memory_key, mapping={
            "id": memory.id,
            "content": memory.content,
            "importance": str(memory.importance),
            "created_at": memory.created_at.isoformat(),
            "metadata": json.dumps(memory.metadata)
        })

        # 2. 设置TTL
        await self.redis.expire(memory_key, self.DEFAULT_TTL)

        # 3. 添加到有序集合（按时间戳排序）
        await self.redis.zadd(
            key,
            {memory.id: memory.created_at.timestamp()}
        )

        # 4. LRU淘汰：保留最近MAX_MEMORIES条
        count = await self.redis.zcard(key)
        if count > self.MAX_MEMORIES:
            oldest = await self.redis.zrange(key, 0, count - self.MAX_MEMORIES - 1)
            for mem_id in oldest:
                await self.redis.delete(f"{key}:{mem_id}")
                await self.redis.zrem(key, mem_id)

    async def retrieve(
        self,
        thread_id: str,
        query_embedding: List[float],
        limit: int = 10
    ) -> List['Memory']:
        """检索短期记忆"""
        key = f"{self.KEY_PREFIX}{thread_id}"

        # 获取最近的记忆ID
        memory_ids = await self.redis.zrevrange(key, 0, limit - 1)

        memories = []
        for mem_id in memory_ids:
            memory_key = f"{key}:{mem_id}"
            data = await self.redis.hgetall(memory_key)

            if data:
                memories.append(self._deserialize(data))

        # 简单相关性计算（实际应该用向量相似度）
        return memories[:limit]

    async def get_recent(self, thread_id: str, limit: int = 10) -> List['Memory']:
        """获取最近的记忆"""
        key = f"{self.KEY_PREFIX}{thread_id}"
        memory_ids = await self.redis.zrevrange(key, 0, limit - 1)

        memories = []
        for mem_id in memory_ids:
            memory_key = f"{key}:{mem_id}"
            data = await self.redis.hgetall(memory_key)
            if data:
                memories.append(self._deserialize(data))

        return memories

    async def clear(self, thread_id: str):
        """清空短期记忆"""
        key = f"{self.KEY_PREFIX}{thread_id}"
        memory_ids = await self.redis.zrange(key, 0, -1)

        for mem_id in memory_ids:
            await self.redis.delete(f"{key}:{mem_id}")

        await self.redis.delete(key)

    def _deserialize(self, data: dict) -> 'Memory':
        """反序列化"""
        return Memory(
            id=data[b"id"].decode(),
            thread_id="",  # 不需要
            content=data[b"content"].decode(),
            embedding=[],  # 短期记忆不存储embedding
            memory_type=MemoryType.SHORT_TERM,
            importance=float(data[b"importance"].decode()),
            metadata=json.loads(data[b"metadata"].decode()),
            created_at=datetime.fromisoformat(data[b"created_at"].decode())
        )
```

#### 5.2.3 中期记忆（Redis Hash + PostgreSQL）

```python
# app/domain/memory/medium_term.py
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
import redis.asyncio as redis

class MediumTermMemory:
    """中期记忆 - Redis Hash + PostgreSQL"""

    def __init__(self, redis_client: redis.Redis, db: AsyncSession):
        self.redis = redis_client
        self.db = db
        self.redis_prefix = "memory:medium:"

    async def store(self, memory: 'Memory'):
        """存储到PostgreSQL"""
        db_memory = MediumTermMemoryModel(
            id=memory.id,
            thread_id=memory.thread_id,
            content=memory.content,
            summary=memory.metadata.get("summary", ""),
            importance=memory.importance,
            created_at=memory.created_at,
            last_accessed=datetime.utcnow()
        )

        self.db.add(db_memory)
        await self.db.commit()

    async def retrieve(
        self,
        thread_id: str,
        query_embedding: List[float],
        limit: int = 10
    ) -> List['Memory']:
        """检索中期记忆"""
        from sqlalchemy import select
        from app.models.memory import MediumTermMemoryModel

        stmt = select(MediumTermMemoryModel).where(
            MediumTermMemoryModel.thread_id == thread_id
        ).order_by(
            MediumTermMemoryModel.importance.desc(),
            MediumTermMemoryModel.last_accessed.desc()
        ).limit(limit)

        result = await self.db.execute(stmt)
        db_memories = result.scalars().all()

        # 更新访问时间
        for db_mem in db_memories:
            db_mem.last_accessed = datetime.utcnow()
        await self.db.commit()

        return [self._to_memory(m) for m in db_memories]

    async def get_by_thread(self, thread_id: str) -> List['Memory']:
        """获取线程的所有中期记忆"""
        from sqlalchemy import select
        from app.models.memory import MediumTermMemoryModel

        stmt = select(MediumTermMemoryModel).where(
            MediumTermMemoryModel.thread_id == thread_id
        ).order_by(MediumTermMemoryModel.created_at.desc())

        result = await self.db.execute(stmt)
        db_memories = result.scalars().all()

        return [self._to_memory(m) for m in db_memories]

    async def delete(self, memory_id: str):
        """删除记忆"""
        from sqlalchemy import delete
        from app.models.memory import MediumTermMemoryModel

        await self.db.execute(
            delete(MediumTermMemoryModel).where(
                MediumTermMemoryModel.id == memory_id
            )
        )
        await self.db.commit()

    def _to_memory(self, db_model) -> 'Memory':
        return Memory(
            id=db_model.id,
            thread_id=db_model.thread_id,
            content=db_model.content,
            embedding=[],  # 中期记忆不存储embedding
            memory_type=MemoryType.MEDIUM_TERM,
            importance=db_model.importance,
            metadata={"summary": db_model.summary},
            created_at=db_model.created_at
        )
```

#### 5.2.4 长期记忆（Qdrant向量数据库）

```python
# app/domain/memory/long_term.py
from typing import List, Optional
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
import uuid

class LongTermMemory:
    """长期记忆 - Qdrant向量数据库"""

    COLLECTION_NAME = "long_term_memories"
    VECTOR_SIZE = 1536  # OpenAI embedding dimension

    def __init__(self, qdrant_client: QdrantClient):
        self.client = qdrant_client
        self._ensure_collection()

    def _ensure_collection(self):
        """确保集合存在"""
        collections = self.client.get_collections().collections
        if self.COLLECTION_NAME not in [c.name for c in collections]:
            self.client.create_collection(
                collection_name=self.COLLECTION_NAME,
                vectors_config=VectorParams(
                    size=self.VECTOR_SIZE,
                    distance=Distance.COSINE
                )
            )

    async def store(self, memory: 'Memory'):
        """存储到Qdrant"""
        point = PointStruct(
            id=memory.id,
            vector=memory.embedding,
            payload={
                "thread_id": memory.thread_id,
                "content": memory.content,
                "importance": memory.importance,
                "created_at": memory.created_at.isoformat(),
                "metadata": memory.metadata
            }
        )

        self.client.upsert(
            collection_name=self.COLLECTION_NAME,
            points=[point]
        )

    async def retrieve(
        self,
        query_embedding: List[float],
        thread_id: Optional[str] = None,
        limit: int = 10,
        score_threshold: float = 0.7
    ) -> List['Memory']:
        """向量相似度检索"""
        filter_condition = None
        if thread_id:
            from qdrant_client.models import Filter, FieldCondition, MatchValue
            filter_condition = Filter(
                must=[
                    FieldCondition(
                        key="thread_id",
                        match=MatchValue(value=thread_id)
                    )
                ]
            )

        results = self.client.search(
            collection_name=self.COLLECTION_NAME,
            query_vector=query_embedding,
            query_filter=filter_condition,
            limit=limit,
            score_threshold=score_threshold
        )

        memories = []
        for result in results:
            memories.append(Memory(
                id=result.id,
                thread_id=result.payload["thread_id"],
                content=result.payload["content"],
                embedding=result.vector,
                memory_type=MemoryType.LONG_TERM,
                importance=result.payload["importance"],
                metadata=result.payload.get("metadata", {}),
                created_at=datetime.fromisoformat(result.payload["created_at"]),
                score=result.score
            ))

        return memories

    async def delete(self, memory_id: str):
        """删除记忆"""
        self.client.delete(
            collection_name=self.COLLECTION_NAME,
            points_selector=[memory_id]
        )

    async def get_user_memories(self, user_id: str, limit: int = 100) -> List['Memory']:
        """获取用户的所有长期记忆"""
        from qdrant_client.models import Filter, FieldCondition, MatchValue

        filter_condition = Filter(
            must=[
                FieldCondition(
                    key="thread_id",
                    match=MatchValue(value=user_id)
                )
            ]
        )

        results = self.client.scroll(
            collection_name=self.COLLECTION_NAME,
            scroll_filter=filter_condition,
            limit=limit
        )[0]

        return [
            Memory(
                id=r.id,
                thread_id=r.payload["thread_id"],
                content=r.payload["content"],
                embedding=r.vector,
                memory_type=MemoryType.LONG_TERM,
                importance=r.payload["importance"],
                metadata=r.payload.get("metadata", {}),
                created_at=datetime.fromisoformat(r.payload["created_at"])
            )
            for r in results
        ]
```

### 5.3 记忆数据模型

```python
# app/models/memory.py
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
from datetime import datetime
from enum import Enum

class MemoryType(str, Enum):
    SHORT_TERM = "short_term"
    MEDIUM_TERM = "medium_term"
    LONG_TERM = "long_term"

class Memory(BaseModel):
    """统一记忆模型"""
    id: str
    thread_id: str
    content: str
    embedding: List[float] = Field(default_factory=list)
    memory_type: MemoryType
    importance: float = 0.5  # 0.0 - 1.0
    score: Optional[float] = None  # 检索相关性得分
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    accessed_at: Optional[datetime] = None
    upgraded_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


# SQLAlchemy模型 - 中期记忆
from sqlalchemy import Column, String, Float, DateTime, Text, JSON
from app.models.base import Base

class MediumTermMemoryModel(Base):
    __tablename__ = "medium_term_memories"

    id = Column(String(64), primary_key=True)
    thread_id = Column(String(64), nullable=False, index=True)
    content = Column(Text, nullable=False)
    summary = Column(Text)
    importance = Column(Float, default=0.5)
    metadata = Column(JSON, default={})
    created_at = Column(DateTime, default=datetime.utcnow)
    last_accessed = Column(DateTime, default=datetime.utcnow)
```

---

## 6. 数据结构定义

### 6.1 数据库Schema (PostgreSQL)

#### 6.1.1 工作流相关表

```sql
-- 工作流定义表
CREATE TABLE workflows (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(256) NOT NULL,
    description TEXT,
    definition JSONB NOT NULL,
    created_by VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 工作流执行记录表
CREATE TABLE workflow_executions (
    id VARCHAR(64) PRIMARY KEY,
    workflow_id VARCHAR(64) REFERENCES workflows(id),
    status VARCHAR(32) NOT NULL,
    initial_state JSONB,
    final_state JSONB,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 工作流执行检查点
CREATE TABLE workflow_checkpoints (
    id VARCHAR(64) PRIMARY KEY,
    execution_id VARCHAR(64) REFERENCES workflow_executions(id),
    thread_id VARCHAR(64),
    step VARCHAR(256),
    state JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 6.1.2 记忆相关表

```sql
-- 中期记忆表
CREATE TABLE medium_term_memories (
    id VARCHAR(64) PRIMARY KEY,
    thread_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64),
    content TEXT NOT NULL,
    summary TEXT,
    importance FLOAT DEFAULT 0.5,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_thread_id (thread_id),
    INDEX idx_user_id (user_id),
    INDEX idx_importance (importance)
);

-- 记忆索引（用于快速检索）
CREATE TABLE memory_index (
    id VARCHAR(64) PRIMARY KEY,
    memory_type VARCHAR(32) NOT NULL,
    memory_id VARCHAR(64) NOT NULL,
    content_preview VARCHAR(500),
    keywords TEXT[],
    embedding_id VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户偏好记忆
CREATE TABLE user_preferences (
    user_id VARCHAR(64) PRIMARY KEY,
    preferences JSONB NOT NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 6.1.3 知识管理相关表

```sql
-- 文档表
CREATE TABLE documents (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(256) NOT NULL,
    source_type VARCHAR(32) NOT NULL,
    source_uri TEXT NOT NULL,
    content_hash VARCHAR(64),
    metadata JSONB,
    status VARCHAR(32) DEFAULT 'pending',
    created_by VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 文档分块表
CREATE TABLE document_chunks (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) REFERENCES documents(id),
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB,
    embedding_id VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 6.1.4 Agent相关表

```sql
-- Agent任务表
CREATE TABLE agent_tasks (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(256) NOT NULL,
    description TEXT NOT NULL,
    mode VARCHAR(32),
    roles JSONB NOT NULL,
    subtasks JSONB,
    context JSONB,
    status VARCHAR(32) DEFAULT 'idle',
    result JSONB,
    created_by VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Agent执行日志
CREATE TABLE agent_execution_logs (
    id BIGSERIAL PRIMARY KEY,
    task_id VARCHAR(64) REFERENCES agent_tasks(id),
    agent_name VARCHAR(256),
    action VARCHAR(64),
    content TEXT,
    metadata JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SSE连接追踪
CREATE TABLE sse_connections (
    id VARCHAR(64) PRIMARY KEY,
    thread_id VARCHAR(64),
    client_id VARCHAR(64),
    connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(32) DEFAULT 'active'
);
```

---

## 7. 部署架构

### 7.1 开发环境 (Docker Compose)

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  # 后端API
  backend:
    build: ../backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/codify_plus
      - REDIS_URL=redis://redis:6379
      - QDRANT_URL=http://qdrant:6333
    depends_on:
      - db
      - redis
      - qdrant
    volumes:
      - ../backend:/app

  # 前端
  frontend:
    build: ../frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  # PostgreSQL
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: codify_plus
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  # Redis (短期+中期记忆)
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes

  # Qdrant 向量数据库 (长期记忆)
  qdrant:
    image: qdrant/qdrant:latest
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - qdrant_data:/qdrant/storage

  # RabbitMQ (异步任务队列)
  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq

volumes:
  postgres_data:
  redis_data:
  qdrant_data:
  rabbitmq_data:
```

### 7.2 生产环境 (Kubernetes)

```
┌─────────────────────────────────────────────────────────────────┐
│                         Ingress / LoadBalancer                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway (Kong / Nginx)                   │
│              + WebSocket Upgrade + SSE Support                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌───────────────────────┴───────────────────────┐
        ↓                                               ↓
┌───────────────┐                          ┌───────────────┐
│   Frontend    │                          │    Backend    │
│   (React)     │                          │   (FastAPI)  │
│   Deployment  │                          │   Deployment │
│   (HPA)       │                          │   (HPA)      │
└───────────────┘                          └───────────────┘
                                                     ↓
                          ┌──────────────────────────┼──────────────────────────┐
                          ↓                          ↓                          ↓
                  ┌───────────────┐        ┌───────────────┐        ┌───────────────┐
                  │  PostgreSQL   │        │    Redis      │        │    Qdrant     │
                  │   (主数据)    │        │  (短期/中期)  │        │   (长期)      │
                  │   (主从)      │        │   (集群)      │        │   (集群)      │
                  └───────────────┘        └───────────────┘        └───────────────┘
                                                     ↓
                                          ┌───────────────┐
                                          │   RabbitMQ    │
                                          │  (异步队列)   │
                                          └───────────────┘
```

---

## 8. 开发计划

### 8.1 阶段一：基础框架 (Week 1-2)
- [ ] 项目初始化与目录结构
- [ ] FastAPI后端框架搭建（异步支持）
- [ ] React前端框架搭建（SSE客户端）
- [ ] 数据库设计与迁移
- [ ] 基础CRUD API实现

### 8.2 阶段二：记忆系统 (Week 3-4)
- [ ] Redis连接与短期记忆实现
- [ ] PostgreSQL中期记忆表设计
- [ ] Qdrant长期记忆实现
- [ ] 记忆升级/压缩机制
- [ ] 记忆管理API

### 8.3 阶段三：SSE流式系统 (Week 5-6)
- [ ] SSE连接管理器
- [ ] 流式响应中间件
- [ ] Token级流式推送
- [ ] 心跳与断线重连
- [ ] 前端SSE组件

### 8.4 阶段四：流程编排模块 (Week 7-8)
- [ ] LangGraph集成（异步）
- [ ] 工作流定义DSL
- [ ] 可视化编辑器
- [ ] 状态持久化
- [ ] 检查点机制
- [ ] 工作流SSE推送

### 8.5 阶段五：知识管理模块 (Week 9-10)
- [ ] LlamaIndex集成（异步）
- [ ] 文档上传与解析
- [ ] 向量索引构建
- [ ] 混合检索实现
- [ ] 知识管理API

### 8.6 阶段六：Agent引擎 (Week 11-13)
- [ ] CrewAI集成
- [ ] AutoGen集成
- [ ] AutoGPT核心逻辑实现
- [ ] 协作模式选择器
- [ ] Agent任务API
- [ ] Agent流式对话

### 8.7 阶段七：集成与优化 (Week 14-15)
- [ ] 端到端流程集成
- [ ] 性能优化
- [ ] 监控与日志
- [ ] 测试覆盖
- [ ] 文档完善

### 8.8 阶段八：部署与发布 (Week 16)
- [ ] Docker/K8s配置
- [ ] CI/CD流水线
- [ ] 生产环境部署
- [ ] 用户验收测试

---

## 附录

### A. 依赖清单

#### backend/requirements.txt
```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy[asyncio]==2.0.25
alembic==1.13.1
pydantic==2.5.3
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
websockets==12.0
sse-starlette==1.8.0

# LangChain / LangGraph
langchain==0.1.0
langchain-core==0.1.10
langchain-openai==0.0.2
langgraph==0.0.20

# LlamaIndex
llama-index==0.10.0
llama-index-vector-stores-qdrant==0.1.3

# Agents
crewai==0.28.0
autogen==0.2.0

# 数据库
psycopg2-binary==2.9.9
asyncpg==0.29.0
redis[hiredis]==5.0.1
qdrant-client==1.7.0

# 异步队列
aio-pika==9.3.0

# 工具
python-dotenv==1.0.0
httpx==0.26.0
aiofiles==23.2.1

# 监控
prometheus-client==0.19.0
```

#### frontend/package.json
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0",
    "@reduxjs/toolkit": "^2.0.0",
    "react-redux": "^9.0.0",
    "@microsoft/fetch-event-source": "^2.0.1",
    "antd": "^5.12.0",
    "reactflow": "^11.10.0",
    "echarts": "^5.4.3",
    "axios": "^1.6.0",
    "dayjs": "^1.11.10"
  }
}
```

---

**文档结束**

---

**维护记录**
| 版本 | 日期 | 修改人 | 描述 |
|------|------|--------|------|
| v1.0 | 2026-06-06 | AI Assistant | 初始版本 |
| v2.0 | 2026-06-06 | AI Assistant | 增强版本：添加异步API、SSE流式、多级记忆系统 |
