# 模块功能设计文档 (Module Design Specification)

> **版本**: v1.0  
> **日期**: 2026-06-06  
> **状态**: 初始版本

---

## 📋 目录

1. [工作流引擎模块](#1-工作流引擎模块)
2. [知识管理模块](#2-知识管理模块)
3. [Agent引擎模块](#3-agent引擎模块)
4. [记忆处理系统](#4-记忆处理系统)
5. [SSE流式消息系统](#5-sse流式消息系统)
6. [API网关模块](#6-api网关模块)

---

## 1. 工作流引擎模块

### 1.1 模块定位与职责

**定位**: 基于LangGraph的图结构工作流编排引擎

**核心职责**:
| 职责 | 说明 |
|------|------|
| 工作流定义 | 支持可视化定义图结构工作流 |
| 状态管理 | 全局状态的维护与传递 |
| 流程执行 | 异步执行工作流，支持流式输出 |
| 检查点机制 | 断点续传，支持长时间运行任务 |
| 人机交互 | 在任意节点暂停，等待人工干预 |
| 错误处理 | 异常捕获与重试机制 |

### 1.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| WF-001 | 工作流定义管理 | 创建、编辑、删除工作流定义 | 高 |
| WF-002 | 图结构编译 | 将工作流定义编译为LangGraph图 | 高 |
| WF-003 | 异步执行 | 异步执行工作流，支持流式输出 | 高 |
| WF-004 | 状态持久化 | 执行状态的持久化存储 | 高 |
| WF-005 | 检查点机制 | 支持断点续传 | 高 |
| WF-006 | 人机交互节点 | 支持人工审核节点 | 中 |
| WF-007 | 并行执行 | 支持并行分支执行 | 中 |
| WF-008 | 循环控制 | 支持循环节点 | 中 |
| WF-009 | 错误重试 | 失败节点自动重试 | 中 |
| WF-010 | 执行监控 | 实时监控工作流执行状态 | 高 |

### 1.3 功能详细设计

#### 1.3.1 工作流定义管理 (WF-001)

**功能描述**: 允许用户创建、编辑、删除工作流定义

**输入参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| name | str | 是 | 工作流名称 |
| description | str | 否 | 工作流描述 |
| nodes | list | 是 | 节点列表 |
| edges | list | 是 | 边列表 |
| entry_point | str | 是 | 入口节点ID |

**输出结构**:
```python
{
  "id": "wf_xxx",
  "name": "市场分析工作流",
  "description": "用于分析市场趋势",
  "nodes": [...],
  "edges": [...],
  "entry_point": "start_node",
  "created_at": "2026-06-06T10:00:00Z"
}
```

**业务规则**:
- 节点ID必须唯一
- 必须有且仅有一个入口节点
- 至少有一个终止节点

#### 1.3.2 图结构编译 (WF-002)

**功能描述**: 将工作流定义编译为可执行的LangGraph

**输入参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| workflow_def | WorkflowDefinition | 是 | 工作流定义对象 |

**输出结构**:
```python
{
  "success": True,
  "graph": StateGraph,  # LangGraph对象
  "warnings": []
}
```

**编译规则**:
```
1. 遍历所有节点，创建LangGraph节点
2. 遍历所有边，创建条件/无条件跳转
3. 设置入口点
4. 编译生成可执行图
```

#### 1.3.3 异步执行 (WF-003)

**功能描述**: 异步执行工作流，支持SSE流式输出

**输入参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| workflow_id | str | 是 | 工作流ID |
| initial_state | dict | 是 | 初始状态 |
| thread_id | str | 否 | 线程ID（用于断点续传） |
| enable_stream | bool | 否 | 是否启用流式输出 |

**输出结构**:
```python
# 流式输出格式
{
  "type": "state_update",
  "data": {
    "current_step": "analyze",
    "context": {...},
    "progress": 50
  },
  "thread_id": "thread_xxx"
}
```

**执行流程**:
```
┌─────────────────────────────────────────────────────────┐
│  1. 加载工作流定义                                       │
│  2. 编译为LangGraph                                     │
│  3. 初始化状态                                           │
│  4. 异步流式执行（async for）                            │
│  5. 每步状态更新通过SSE推送                              │
│  6. 完成后返回最终结果                                    │
└─────────────────────────────────────────────────────────┘
```

#### 1.3.4 状态持久化 (WF-004)

**功能描述**: 将执行状态持久化到Redis/PostgreSQL

**存储结构**:
```python
# Redis结构
key: "workflow:state:{thread_id}"
value: {
  "workflow_id": "wf_xxx",
  "current_node": "node_xxx",
  "state": {...},
  "started_at": "2026-06-06T10:00:00Z",
  "updated_at": "2026-06-06T10:05:00Z"
}

# PostgreSQL记录
workflow_executions表 + workflow_checkpoints表
```

#### 1.3.5 检查点机制 (WF-005)

**功能描述**: 支持断点续传

**检查点触发时机**:
| 时机 | 说明 |
|------|------|
| 节点完成 | 每个节点执行完成后 |
| 状态更新 | 全局状态发生变更时 |
| 定时保存 | 每30秒自动保存 |
| 人工干预 | 进入人机交互节点前 |

**恢复流程**:
```python
async def resume_workflow(thread_id):
    # 1. 从存储加载状态
    state = await load_checkpoint(thread_id)
    
    # 2. 重新编译工作流
    workflow = await compile_workflow(state.workflow_id)
    
    # 3. 从断点继续执行
    result = await workflow.execute(
        initial_state=state.state,
        from_node=state.current_node
    )
    
    return result
```

#### 1.3.6 人机交互节点 (WF-006)

**功能描述**: 在工作流中插入人工审核节点

**节点类型**:
```python
class HumanNode(WorkflowNode):
    """人机交互节点"""
    type: NodeType = NodeType.HUMAN
    required_fields: List[str] = []  # 需要人工填写的字段
    timeout: int = 3600  # 超时时间（秒）
    assignees: List[str] = []  # 处理人
```

**交互流程**:
```
工作流执行 → 到达Human节点 → 暂停执行 → 通知人工 → 人工填写 → 继续执行
```

### 1.4 数据流与接口

#### 1.4.1 主要接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/workflows` | POST | 创建工作流 |
| `/api/v1/workflows` | GET | 获取工作流列表 |
| `/api/v1/workflows/{id}` | GET | 获取工作流详情 |
| `/api/v1/workflows/{id}` | PUT | 更新工作流 |
| `/api/v1/workflows/{id}` | DELETE | 删除工作流 |
| `/api/v1/workflows/{id}/execute` | POST | 执行工作流 |
| `/api/v1/workflows/{id}/executions` | GET | 获取执行历史 |
| `/api/v1/workflows/executions/{id}` | GET | 获取执行详情 |
| `/api/v1/workflows/executions/{id}/pause` | POST | 暂停执行 |
| `/api/v1/workflows/executions/{id}/resume` | POST | 恢复执行 |

#### 1.4.2 数据流向

```
前端 → API → WorkflowManager → LangGraph → 执行结果 → SSE推送 → 前端
                                 ↓
                          状态持久化
                          ↓
                     Redis/PostgreSQL
```

### 1.5 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| 工作流不存在 | 返回404错误 |
| 节点定义错误 | 编译阶段报错 |
| 执行超时 | 自动暂停并保存检查点 |
| 人工审核超时 | 触发告警，可选自动跳过 |
| 工具调用失败 | 根据重试策略重试 |

---

## 2. 知识管理模块

### 2.1 模块定位与职责

**定位**: 基于LlamaIndex的RAG知识引擎

**核心职责**:
| 职责 | 说明 |
|------|------|
| 文档接入 | 支持多源数据接入 |
| 文档解析 | 智能解析PDF、网页、数据库等 |
| 索引构建 | 构建向量索引和摘要索引 |
| 混合检索 | 向量检索+关键词检索+摘要路由 |
| 知识问答 | 基于检索结果生成回答 |

### 2.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| KM-001 | 多源数据接入 | 支持PDF、网页、数据库等数据源 | 高 |
| KM-002 | 文档解析 | LlamaParse解析复杂文档 | 高 |
| KM-003 | 智能分块 | 语义切分、结构切分、混合切分 | 高 |
| KM-004 | 索引构建 | 创建向量索引和摘要索引 | 高 |
| KM-005 | 混合检索 | 向量+BM25+摘要路由 | 高 |
| KM-006 | 知识问答 | RAG问答 | 高 |
| KM-007 | 检索重排 | Cross-Encoder重排 | 中 |
| KM-008 | 增量更新 | 支持增量索引更新 | 中 |
| KM-009 | 索引管理 | 索引的创建、删除、合并 | 中 |
| KM-010 | 检索缓存 | 热点查询缓存 | 中 |

### 2.3 功能详细设计

#### 2.3.1 多源数据接入 (KM-001)

**支持数据源**:
| 类型 | 说明 | 连接器 |
|------|------|--------|
| 文件系统 | PDF、Word、Markdown等 | LlamaParse |
| 网页 | HTML页面 | BeautifulSoup/Playwright |
| 数据库 | SQL、NoSQL | SQLAlchemy |
| SaaS | Notion、飞书、GitHub | 专用连接器 |
| API | REST API | HTTP客户端 |

**输入参数**:
```python
{
  "source_type": "file",  # file, web, database, api
  "source_uri": "s3://bucket/doc.pdf",
  "metadata": {
    "category": "技术文档",
    "author": "John"
  }
}
```

#### 2.3.2 文档解析 (KM-002)

**解析流程**:
```python
async def parse_document(document):
    # 1. 使用LlamaParse解析
    parser = LlamaParse(api_key=settings.LLAMA_CLOUD_API_KEY)
    parsed_doc = await parser.asyn_parse_file(document.source_uri)
    
    # 2. 提取结构化内容
    content = parsed_doc.text
    tables = parsed_doc.tables
    images = parsed_doc.images
    
    # 3. 转换为内部格式
    return Document(
        content=content,
        metadata={
            "tables": tables,
            "images": images,
            **document.metadata
        }
    )
```

**支持格式**:
- PDF（包含表格、图表、多列布局）
- DOCX/DOC
- PPTX/PPT
- Markdown
- HTML

#### 2.3.3 智能分块 (KM-003)

**分块策略**:
| 策略 | 说明 | 适用场景 |
|------|------|----------|
| 语义切分 | 基于语义相似度切分 | 普通文本 |
| 结构切分 | 基于文档结构（章节、段落） | 结构化文档 |
| 混合切分 | 语义+结构结合 | 复杂文档 |
| 固定长度 | 固定token数切分 | 简单文本 |

**分块参数**:
```python
{
  "chunk_size": 512,        # 每块token数
  "chunk_overlap": 64,      # 重叠token数
  "strategy": "semantic",   # semantic, structural, hybrid, fixed
  "max_chunks": 1000        # 最大分块数
}
```

#### 2.3.4 索引构建 (KM-004)

**索引类型**:
| 类型 | 说明 | 使用场景 |
|------|------|----------|
| VectorStoreIndex | 向量索引 | 语义检索 |
| SummaryIndex | 摘要索引 | 文档概览 |
| KnowledgeGraphIndex | 知识图谱索引 | 关系推理 |
| KeywordTableIndex | 关键词索引 | 快速匹配 |

**构建流程**:
```python
async def build_index(documents):
    # 1. 创建存储上下文
    storage_context = StorageContext.from_defaults(
        vector_store=qdrant_vector_store
    )
    
    # 2. 创建向量索引
    index = VectorStoreIndex.from_documents(
        documents,
        storage_context=storage_context,
        embed_model=embedding_model
    )
    
    # 3. 创建查询引擎
    query_engine = index.as_query_engine(
        similarity_top_k=5,
        use_async=True
    )
    
    return index, query_engine
```

#### 2.3.5 混合检索 (KM-005)

**检索流程**:
```python
async def hybrid_search(query, index_ids):
    # 1. 并行执行多种检索
    tasks = [
        vector_retriever.aquery(query),      # 向量检索
        bm25_retriever.aquery(query),       # BM25检索
        summary_retriever.aquery(query)     # 摘要检索
    ]
    
    results = await asyncio.gather(*tasks)
    
    # 2. 融合结果
    fusion_retriever = QueryFusionRetriever(
        retrievers=[vector_retriever, bm25_retriever],
        similarity_top_k=10,
        num_queries=4,
        use_async=True
    )
    
    final_results = await fusion_retriever.aretrieve(query)
    
    return final_results
```

#### 2.3.6 知识问答 (KM-006)

**问答流程**:
```python
async def rag_qa(query, index_ids, use_memory=True):
    # 1. 检索相关文档
    retrieved_nodes = await hybrid_search(query, index_ids)
    
    # 2. 构建上下文
    context = "\n\n".join([node.text for node in retrieved_nodes])
    
    # 3. 调用LLM生成回答
    prompt = f"""
    根据以下上下文回答问题：
    
    {context}
    
    问题：{query}
    """
    
    response = await llm.acompletions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}]
    )
    
    return {
        "answer": response.choices[0].message.content,
        "sources": [node.id for node in retrieved_nodes]
    }
```

### 2.4 数据流与接口

#### 2.4.1 主要接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/knowledge/documents` | POST | 上传文档 |
| `/api/v1/knowledge/documents` | GET | 获取文档列表 |
| `/api/v1/knowledge/documents/{id}` | GET | 获取文档详情 |
| `/api/v1/knowledge/documents/{id}` | DELETE | 删除文档 |
| `/api/v1/knowledge/query` | POST | 检索查询 |
| `/api/v1/knowledge/qa` | POST | RAG问答 |
| `/api/v1/knowledge/indices` | GET | 获取索引列表 |
| `/api/v1/knowledge/indices/{id}` | DELETE | 删除索引 |

### 2.5 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| 文件格式不支持 | 返回400错误，列出支持的格式 |
| 解析失败 | 记录错误日志，返回错误信息 |
| 索引不存在 | 返回404错误 |
| 检索超时 | 返回部分结果或空结果 |

---

## 3. Agent引擎模块

### 3.1 模块定位与职责

**定位**: 多模式Agent协作引擎

**核心职责**:
| 职责 | 说明 |
|------|------|
| Agent注册 | 管理Agent角色定义 |
| 模式选择 | 根据任务特征选择最佳协作模式 |
| 任务分配 | 将任务分配给合适的Agent |
| 协作执行 | 执行多Agent协作 |
| 结果汇总 | 汇总各Agent的输出 |

### 3.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| AG-001 | Agent注册管理 | 创建、编辑、删除Agent角色 | 高 |
| AG-002 | 模式选择器 | 根据任务特征选择协作模式 | 高 |
| AG-003 | CrewAI执行 | 流程式多Agent协作 | 高 |
| AG-004 | AutoGen执行 | 对话式多Agent协作 | 高 |
| AG-005 | AutoGPT执行 | 完全自主任务执行 | 高 |
| AG-006 | 工具调用 | Agent调用外部工具 | 高 |
| AG-007 | 任务调度 | 任务的分发与调度 | 中 |
| AG-008 | 状态监控 | Agent执行状态监控 | 高 |
| AG-009 | 结果汇总 | 汇总多个Agent的输出 | 高 |
| AG-010 | 自我反思 | AutoGPT模式下的反思机制 | 中 |

### 3.3 功能详细设计

#### 3.3.1 Agent注册管理 (AG-001)

**Agent角色定义**:
```python
class AgentRole(BaseModel):
    id: str
    name: str
    goal: str              # 目标描述
    backstory: str         # 背景故事
    allow_delegation: bool = True
    tools: List[str] = []  # 可用工具列表
    llm_config: Dict[str, Any] = {}  # LLM配置
```

**工具定义**:
```python
class AgentTool(BaseModel):
    id: str
    name: str
    description: str
    function_name: str  # 实际调用的函数名
    parameters: List[Dict[str, Any]]
    return_type: str
```

#### 3.3.2 模式选择器 (AG-002)

**选择策略**:
```python
def select_collaboration_mode(task: AgentTask) -> CollaborationMode:
    """根据任务特征选择协作模式"""
    
    # 规则1：需要结构化输出且步骤清晰 → CrewAI
    if task.requires_structured_output and task.has_clear_steps:
        return CollaborationMode.CREWAI
    
    # 规则2：需要讨论或开放式任务 → AutoGen
    elif task.requires_discussion or task.is_open_ended:
        return CollaborationMode.AUTOGEN
    
    # 规则3：完全自主任务 → AutoGPT
    elif task.is_fully_autonomous:
        return CollaborationMode.AUTOGPT
    
    # 默认：使用CrewAI
    else:
        return CollaborationMode.CREWAI
```

**任务特征评估**:
| 特征 | 说明 | 权重 |
|------|------|------|
| requires_structured_output | 是否需要结构化输出 | 0.3 |
| has_clear_steps | 是否有清晰步骤 | 0.2 |
| requires_discussion | 是否需要讨论 | 0.2 |
| is_open_ended | 是否开放式任务 | 0.2 |
| is_fully_autonomous | 是否完全自主 | 0.1 |

#### 3.3.3 CrewAI执行 (AG-003)

**执行流程**:
```python
async def execute_crewai(task: AgentTask):
    # 1. 创建Agents
    agents = []
    for role in task.roles:
        agent = Agent(
            role=role.name,
            goal=role.goal,
            backstory=role.backstory,
            verbose=True,
            allow_delegation=role.allow_delegation,
            tools=get_tools(role.tools)
        )
        agents.append(agent)
    
    # 2. 创建Tasks
    tasks = []
    for i, subtask in enumerate(task.subtasks):
        task_obj = Task(
            description=subtask.description,
            agent=agents[i % len(agents)],
            expected_output=subtask.expected_output
        )
        tasks.append(task_obj)
    
    # 3. 创建Crew
    crew = Crew(
        agents=agents,
        tasks=tasks,
        process=Process.sequential if task.is_sequential else Process.parallel
    )
    
    # 4. 执行
    result = await asyncio.to_thread(crew.kickoff)
    
    return {
        "mode": "crewai",
        "result": result,
        "agents_used": [a.role for a in agents]
    }
```

#### 3.3.4 AutoGen执行 (AG-004)

**执行流程**:
```python
async def execute_autogen(task: AgentTask):
    # 1. 创建助手Agents
    assistants = []
    for role in task.roles:
        assistant = AssistantAgent(
            name=role.name.lower().replace(" ", "_"),
            system_message=f"You are a {role.name}. {role.goal}",
            llm_config={"config_list": [{"model": "gpt-4"}]},
            tools=get_tools(role.tools)
        )
        assistants.append(assistant)
    
    # 2. 创建用户代理
    user_proxy = UserProxyAgent(
        name="user_proxy",
        human_input_mode="NEVER",
        max_consecutive_auto_reply=10
    )
    
    # 3. 创建GroupChat
    groupchat = GroupChat(
        agents=[user_proxy] + assistants,
        messages=[],
        max_round=20
    )
    
    # 4. 创建管理器
    manager = GroupChatManager(groupchat=groupchat)
    
    # 5. 启动对话
    result = await asyncio.to_thread(
        user_proxy.initiate_chat,
        manager,
        message=task.description
    )
    
    return {
        "mode": "autogen",
        "result": result,
        "messages_count": len(groupchat.messages)
    }
```

#### 3.3.5 AutoGPT执行 (AG-005)

**执行流程**:
```python
async def execute_autogpt(task: AgentTask):
    # 1. 初始化AutoGPT
    agent = AutoGPT(
        name=task.name,
        goal=task.description,
        memory=memory_manager,
        tools=available_tools
    )
    
    # 2. 执行循环
    while not agent.is_complete():
        # 思考
        thought = await agent.think()
        
        # 行动
        action = await agent.act(thought)
        
        # 观察
        observation = await agent.observe(action)
        
        # 反思
        await agent.reflect(thought, action, observation)
        
        # 推送状态更新
        await sse_manager.broadcast(task.id, {
            "type": "agent_thinking",
            "thought": thought,
            "action": action,
            "observation": observation
        })
    
    # 3. 返回结果
    return {
        "mode": "autogpt",
        "result": agent.get_result(),
        "thought_count": agent.thought_count
    }
```

#### 3.3.6 工具调用 (AG-006)

**工具注册**:
```python
# 注册工具
tool_registry = ToolRegistry()

@tool_registry.register(name="web_search")
async def web_search(query: str) -> str:
    """执行网络搜索"""
    # 调用搜索API
    results = await search_api.search(query)
    return results

@tool_registry.register(name="file_write")
async def file_write(file_path: str, content: str) -> bool:
    """写入文件"""
    async with aiofiles.open(file_path, 'w') as f:
        await f.write(content)
    return True

@tool_registry.register(name="python_runner")
async def python_runner(code: str) -> str:
    """执行Python代码"""
    # 在沙箱中执行
    result = await sandbox.execute(code)
    return result.output
```

### 3.4 数据流与接口

#### 3.4.1 主要接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/agents/roles` | POST | 创建Agent角色 |
| `/api/v1/agents/roles` | GET | 获取角色列表 |
| `/api/v1/agents/roles/{id}` | GET | 获取角色详情 |
| `/api/v1/agents/tasks` | POST | 创建Agent任务 |
| `/api/v1/agents/tasks` | GET | 获取任务列表 |
| `/api/v1/agents/tasks/{id}` | GET | 获取任务详情 |
| `/api/v1/agents/tasks/{id}/execute` | POST | 执行任务 |
| `/api/v1/agents/tasks/{id}/status` | GET | 获取状态 |
| `/api/v1/agents/tools` | GET | 获取可用工具列表 |

### 3.5 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| Agent不存在 | 返回404错误 |
| 工具调用失败 | 重试或跳过，记录错误 |
| 执行超时 | 保存状态，返回超时错误 |
| LLM调用失败 | 重试或降级 |

---

## 4. 记忆处理系统

### 4.1 模块定位与职责

**定位**: 多级记忆管理系统

**核心职责**:
| 职责 | 说明 |
|------|------|
| 短期记忆 | 管理当前对话上下文 |
| 中期记忆 | 管理会话级记忆 |
| 长期记忆 | 管理用户级永久记忆 |
| 记忆检索 | 根据查询检索相关记忆 |
| 记忆存储 | 存储新的记忆 |
| 记忆升级 | 将短期记忆升级为中长期 |

### 4.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| MM-001 | 短期记忆存储 | Redis存储当前对话 | 高 |
| MM-002 | 短期记忆检索 | 获取最近对话 | 高 |
| MM-003 | 中期记忆存储 | PostgreSQL存储会话摘要 | 高 |
| MM-004 | 中期记忆检索 | 检索会话级记忆 | 高 |
| MM-005 | 长期记忆存储 | Qdrant存储向量记忆 | 高 |
| MM-006 | 长期记忆检索 | 向量相似度检索 | 高 |
| MM-007 | 记忆升级 | 自动升级到更高层级 | 高 |
| MM-008 | 记忆压缩 | 将短期记忆压缩为摘要 | 中 |
| MM-009 | 记忆清除 | 删除指定记忆 | 中 |
| MM-010 | 记忆导出 | 导出用户记忆 | 低 |

### 4.3 功能详细设计

#### 4.3.1 短期记忆存储 (MM-001)

**存储结构**:
```python
# Redis Key: memory:short:{thread_id}
# Redis结构: ZSet + Hash

# ZSet: 存储记忆ID，score为时间戳
# Hash: 存储记忆内容

async def store_short_term(memory):
    key = f"memory:short:{memory.thread_id}"
    
    # 存储内容到Hash
    await redis.hset(f"{key}:{memory.id}", mapping={
        "id": memory.id,
        "content": memory.content,
        "importance": str(memory.importance),
        "created_at": memory.created_at.isoformat()
    })
    
    # 添加到有序集合
    await redis.zadd(key, {memory.id: memory.created_at.timestamp()})
    
    # 设置TTL
    await redis.expire(f"{key}:{memory.id}", DEFAULT_TTL)
    
    # LRU淘汰
    count = await redis.zcard(key)
    if count > MAX_MEMORIES:
        oldest = await redis.zrange(key, 0, count - MAX_MEMORIES - 1)
        for mem_id in oldest:
            await redis.delete(f"{key}:{mem_id}")
            await redis.zrem(key, mem_id)
```

#### 4.3.2 短期记忆检索 (MM-002)

**检索策略**:
```python
async def retrieve_short_term(thread_id, query, limit=10):
    key = f"memory:short:{thread_id}"
    
    # 获取最近的记忆ID
    memory_ids = await redis.zrevrange(key, 0, limit - 1)
    
    # 获取内容
    memories = []
    for mem_id in memory_ids:
        data = await redis.hgetall(f"{key}:{mem_id}")
        if data:
            memories.append(Memory(**data))
    
    return memories
```

#### 4.3.3 中期记忆存储 (MM-003)

**存储结构**:
```sql
CREATE TABLE medium_term_memories (
    id VARCHAR(64) PRIMARY KEY,
    thread_id VARCHAR(64) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    importance FLOAT DEFAULT 0.5,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**存储流程**:
```python
async def store_medium_term(memory):
    db_memory = MediumTermMemoryModel(
        id=memory.id,
        thread_id=memory.thread_id,
        content=memory.content,
        summary=memory.metadata.get("summary", ""),
        importance=memory.importance,
        metadata=memory.metadata
    )
    
    db.add(db_memory)
    await db.commit()
```

#### 4.3.4 长期记忆存储 (MM-005)

**存储结构**:
```python
# Qdrant向量存储
async def store_long_term(memory):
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
    
    qdrant_client.upsert(
        collection_name="long_term_memories",
        points=[point]
    )
```

#### 4.3.5 记忆升级 (MM-007)

**升级策略**:
```python
async def upgrade_memory(memory, target_type):
    """将记忆升级到更高层级"""
    
    # 删除原存储
    if memory.memory_type == MemoryType.SHORT_TERM:
        await short_term_store.delete(memory.id)
    elif memory.memory_type == MemoryType.MEDIUM_TERM:
        await medium_term_store.delete(memory.id)
    
    # 更新类型
    memory.memory_type = target_type
    memory.upgraded_at = datetime.utcnow()
    
    # 存储到新位置
    if target_type == MemoryType.MEDIUM_TERM:
        await medium_term_store.store(memory)
    else:
        await long_term_store.store(memory)
```

**升级触发条件**:
| 当前层级 | 目标层级 | 触发条件 |
|----------|----------|----------|
| 短期 | 中期 | 重要性 > 0.6 或手动标记 |
| 中期 | 长期 | 重要性 > 0.8 或手动标记 |

#### 4.3.6 记忆压缩 (MM-008)

**压缩流程**:
```python
async def consolidate_short_to_medium(thread_id):
    """将短期记忆压缩为中期记忆"""
    
    # 1. 获取所有短期记忆
    short_memories = await short_term_store.get_all(thread_id)
    
    if not short_memories:
        return
    
    # 2. 生成摘要
    summary = await generate_summary(short_memories)
    
    # 3. 存储为中期记忆
    await store_memory(
        thread_id=thread_id,
        content=summary,
        memory_type=MemoryType.MEDIUM_TERM,
        importance=0.7,
        metadata={"source": "consolidation", "count": len(short_memories)}
    )
    
    # 4. 清空短期记忆
    await short_term_store.clear(thread_id)
```

### 4.4 数据流与接口

#### 4.4.1 主要接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/memory/retrieve` | POST | 检索记忆 |
| `/api/v1/memory/store` | POST | 存储记忆 |
| `/api/v1/memory/upgrade` | POST | 升级记忆 |
| `/api/v1/memory/clear` | DELETE | 清除记忆 |
| `/api/v1/memory/consolidate` | POST | 压缩记忆 |
| `/api/v1/memory/user/{user_id}` | GET | 获取用户所有记忆 |

### 4.5 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| 记忆不存在 | 返回404错误 |
| 嵌入失败 | 使用默认嵌入或跳过 |
| 存储失败 | 重试或降级存储 |

---

## 5. SSE流式消息系统

### 5.1 模块定位与职责

**定位**: Server-Sent Events实时消息推送系统

**核心职责**:
| 职责 | 说明 |
|------|------|
| 连接管理 | 维护客户端连接 |
| 消息广播 | 向多个客户端广播消息 |
| 流式推送 | Token级实时推送 |
| 心跳检测 | 检测断开连接 |
| 消息路由 | 根据thread_id路由消息 |

### 5.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| SSE-001 | 连接管理 | 建立、维护、断开连接 | 高 |
| SSE-002 | 消息广播 | 向指定线程的所有客户端广播 | 高 |
| SSE-003 | 定向推送 | 向特定客户端推送消息 | 高 |
| SSE-004 | 流式Token推送 | LLM响应的Token级推送 | 高 |
| SSE-005 | 心跳检测 | 定期检测连接状态 | 中 |
| SSE-006 | 背压处理 | 处理客户端慢消费 | 中 |
| SSE-007 | 断线重连 | 支持客户端重连 | 中 |
| SSE-008 | 消息持久化 | 离线消息存储 | 低 |

### 5.3 功能详细设计

#### 5.3.1 连接管理 (SSE-001)

**连接结构**:
```python
# 连接存储: {thread_id: {client_id: asyncio.Queue}}
class SSEManager:
    def __init__(self):
        self._connections: Dict[str, Dict[str, asyncio.Queue]] = {}
        self._lock = asyncio.Lock()
    
    async def connect(self, thread_id: str, client_id: str):
        """建立SSE连接"""
        queue = asyncio.Queue(maxsize=100)
        
        async with self._lock:
            if thread_id not in self._connections:
                self._connections[thread_id] = {}
            self._connections[thread_id][client_id] = queue
        
        try:
            while True:
                message = await queue.get()
                yield f"data: {json.dumps(message)}\n\n"
        finally:
            async with self._lock:
                if thread_id in self._connections:
                    self._connections[thread_id].pop(client_id, None)
```

#### 5.3.2 消息广播 (SSE-002)

**广播流程**:
```python
async def broadcast(self, thread_id: str, message: dict):
    """广播消息到指定线程的所有客户端"""
    async with self._lock:
        if thread_id in self._connections:
            for queue in self._connections[thread_id].values():
                try:
                    queue.put_nowait(message)
                except asyncio.QueueFull:
                    # 背压处理：丢弃最旧消息
                    pass
```

#### 5.3.3 流式Token推送 (SSE-004)

**推送格式**:
```python
# SSE消息格式
{
  "type": "llm_token",
  "token": "你",
  "is_final": false,
  "agent_id": "agent_xxx",
  "thread_id": "thread_xxx"
}

# 完成消息
{
  "type": "llm_complete",
  "tokens_count": 100,
  "thread_id": "thread_xxx"
}
```

**推送流程**:
```python
async def stream_tokens(thread_id: str, token_stream):
    """流式推送Token"""
    async for token in token_stream:
        message = {
            "type": "llm_token",
            "token": token,
            "is_final": False
        }
        await sse_manager.broadcast(thread_id, message)
    
    # 发送完成信号
    await sse_manager.broadcast(thread_id, {
        "type": "llm_complete",
        "thread_id": thread_id
    })
```

#### 5.3.4 心跳检测 (SSE-005)

**检测机制**:
```python
async def heartbeat_task():
    """定期发送心跳"""
    while True:
        await asyncio.sleep(30)  # 每30秒
        
        async with sse_manager._lock:
            for thread_id, clients in sse_manager._connections.items():
                for client_id, queue in clients.items():
                    try:
                        queue.put_nowait({
                            "type": "heartbeat",
                            "timestamp": datetime.utcnow().isoformat()
                        })
                    except asyncio.QueueFull:
                        # 客户端可能已断开
                        clients.pop(client_id, None)
```

### 5.4 数据流与接口

#### 5.4.1 主要接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/sse/connect/{thread_id}` | GET | 建立SSE连接 |
| `/api/v1/sse/broadcast` | POST | 广播消息 |
| `/api/v1/sse/clients` | GET | 获取连接数 |

#### 5.4.2 消息类型定义

```python
class SSEMessageType(str, Enum):
    # 工作流
    WORKFLOW_START = "workflow_start"
    WORKFLOW_STATE_UPDATE = "workflow_state_update"
    WORKFLOW_COMPLETE = "workflow_complete"
    WORKFLOW_ERROR = "workflow_error"
    
    # Agent
    AGENT_THINKING = "agent_thinking"
    AGENT_ACTION = "agent_action"
    AGENT_RESULT = "agent_result"
    
    # LLM
    LLM_TOKEN = "llm_token"
    LLM_COMPLETE = "llm_complete"
    
    # 记忆
    MEMORY_RETRIEVED = "memory_retrieved"
    MEMORY_STORED = "memory_stored"
    
    # 通用
    HEARTBEAT = "heartbeat"
    PROGRESS = "progress"
```

### 5.5 错误处理

| 错误类型 | 处理策略 |
|----------|----------|
| 连接断开 | 自动清理连接 |
| 队列满 | 丢弃消息或阻塞 |
| 线程不存在 | 返回错误消息 |

---

## 6. API网关模块

### 6.1 模块定位与职责

**定位**: 统一API入口，处理请求路由、认证、限流等

**核心职责**:
| 职责 | 说明 |
|------|------|
| 请求路由 | 将请求路由到正确的服务 |
| 认证授权 | JWT认证、RBAC授权 |
| 限流熔断 | 防止服务过载 |
| 请求日志 | 记录请求日志 |
| 错误处理 | 统一错误响应 |
| API版本 | 支持版本控制 |

### 6.2 核心功能列表

| 功能编号 | 功能名称 | 功能描述 | 优先级 |
|----------|----------|----------|--------|
| GW-001 | 请求路由 | 基于路径路由到对应模块 | 高 |
| GW-002 | JWT认证 | 验证JWT Token | 高 |
| GW-003 | RBAC授权 | 基于角色的访问控制 | 高 |
| GW-004 | 限流 | 基于IP/用户的请求限制 | 高 |
| GW-005 | 熔断 | 服务降级 | 中 |
| GW-006 | 请求日志 | 记录请求和响应 | 中 |
| GW-007 | 错误处理 | 统一错误响应格式 | 高 |
| GW-008 | API版本 | 支持v1/v2版本 | 中 |
| GW-009 | 请求体校验 | Pydantic校验 | 高 |
| GW-010 | CORS处理 | 跨域资源共享 | 高 |

### 6.3 功能详细设计

#### 6.3.1 JWT认证 (GW-002)

**认证流程**:
```python
async def jwt_authentication(request: Request):
    """JWT认证中间件"""
    token = request.headers.get("Authorization")
    
    if not token:
        raise HTTPException(status_code=401, detail="未授权")
    
    # 提取Token（Bearer xxx）
    if not token.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="无效的Token格式")
    
    token_value = token[7:]
    
    try:
        payload = jwt.decode(
            token_value,
            settings.SECRET_KEY,
            algorithms=["HS256"]
        )
        
        # 获取用户信息
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="无效的Token")
        
        # 注入用户到请求上下文
        request.state.user_id = user_id
        
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Token无效或已过期")
```

#### 6.3.2 RBAC授权 (GW-003)

**授权流程**:
```python
async def rbac_authorization(request: Request, required_role: str):
    """RBAC授权装饰器"""
    user_id = request.state.user_id
    
    # 获取用户角色
    user_roles = await get_user_roles(user_id)
    
    # 检查是否有必要的角色
    if required_role not in user_roles:
        raise HTTPException(status_code=403, detail="无权限访问")
    
    return True
```

**角色定义**:
| 角色 | 权限 |
|------|------|
| admin | 全部权限 |
| developer | 创建/编辑工作流、Agent |
| user | 执行工作流、查询知识 |
| guest | 只读访问 |

#### 6.3.3 限流 (GW-004)

**限流策略**:
```python
# 使用Redis实现限流
async def rate_limit(request: Request, limit: int = 100, window: int = 60):
    """限流中间件"""
    client_ip = request.client.host
    key = f"rate_limit:{client_ip}"
    
    # 获取当前计数
    count = await redis.get(key)
    
    if count and int(count) >= limit:
        raise HTTPException(
            status_code=429,
            detail="请求过于频繁，请稍后重试"
        )
    
    # 增加计数
    await redis.incr(key)
    await redis.expire(key, window)
```

#### 6.3.4 统一错误处理 (GW-007)

**错误响应格式**:
```python
class ErrorResponse(BaseModel):
    error: str
    message: str
    code: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)

# 统一异常处理器
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "message": exc.detail,
            "code": exc.status_code,
            "timestamp": datetime.utcnow().isoformat()
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"未处理的异常: {exc}")
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "内部服务器错误",
            "message": "服务器内部出错，请稍后重试",
            "code": 500,
            "timestamp": datetime.utcnow().isoformat()
        }
    )
```

#### 6.3.5 API版本控制 (GW-008)

**版本路由**:
```python
# FastAPI路由版本控制
from fastapi import APIRouter

# v1版本
api_v1 = APIRouter(prefix="/api/v1")
api_v1.include_router(workflows_router, tags=["workflows"])
api_v1.include_router(agents_router, tags=["agents"])
api_v1.include_router(knowledge_router, tags=["knowledge"])
api_v1.include_router(memory_router, tags=["memory"])

# v2版本（预留）
api_v2 = APIRouter(prefix="/api/v2")

# 注册到主应用
app.include_router(api_v1)
app.include_router(api_v2)
```

### 6.4 数据流与接口

#### 6.4.1 认证接口

| 接口路径 | 方法 | 描述 |
|----------|------|------|
| `/api/v1/auth/login` | POST | 用户登录 |
| `/api/v1/auth/logout` | POST | 用户登出 |
| `/api/v1/auth/refresh` | POST | 刷新Token |
| `/api/v1/auth/me` | GET | 获取当前用户信息 |

#### 6.4.2 请求处理流程

```
请求 → API网关 → 认证 → 授权 → 限流 → 路由 → 业务服务 → 响应
                   ↓         ↓         ↓
                 失败      失败      失败
                   ↓         ↓         ↓
                401错误   403错误   429错误
```

### 6.5 错误处理

| 错误类型 | HTTP状态码 | 响应格式 |
|----------|-----------|----------|
| 未授权 | 401 | `{"error": "未授权", "code": 401}` |
| 无权限 | 403 | `{"error": "无权限", "code": 403}` |
| 请求过多 | 429 | `{"error": "请求过多", "code": 429}` |
| 资源不存在 | 404 | `{"error": "资源不存在", "code": 404}` |
| 参数错误 | 400 | `{"error": "参数错误", "code": 400}` |
| 服务器错误 | 500 | `{"error": "服务器错误", "code": 500}` |

---

**文档结束**

---

**维护记录**
| 版本 | 日期 | 修改人 | 描述 |
|------|------|--------|------|
| v1.0 | 2026-06-06 | AI Assistant | 初始版本 |
