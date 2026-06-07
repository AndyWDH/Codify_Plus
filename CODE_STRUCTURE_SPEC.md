# 代码结构设计文档 (Code Structure Specification)

> **版本**: v1.0  
> **日期**: 2026-06-06  
> **状态**: 初始版本  
> **基于**: PERFECT_AGENT_SCHEME.md + MODULE_DESIGN_SPEC.md

---

## 📋 目录

1. [项目整体目录结构](#1-项目整体目录结构)
2. [后端代码结构](#2-后端代码结构)
3. [前端代码结构](#3-前端代码结构)
4. [核心模块代码设计](#4-核心模块代码设计)
5. [配置文件设计](#5-配置文件设计)
6. [数据库模型设计](#6-数据库模型设计)
7. [API路由设计](#7-api路由设计)
8. [依赖注入设计](#8-依赖注入设计)
9. [测试代码结构](#9-测试代码结构)

---

## 1. 项目整体目录结构

```
codify-plus/
├── backend/                          # 后端服务（Python + FastAPI）
│   ├── app/                          # 应用主目录
│   │   ├── api/                      # API路由层
│   │   │   ├── v1/                   # v1版本API
│   │   │   │   ├── __init__.py
│   │   │   │   ├── workflows.py      # 工作流API
│   │   │   │   ├── agents.py         # AgentAPI
│   │   │   │   ├── knowledge.py      # 知识管理API
│   │   │   │   ├── memory.py         # 记忆管理API
│   │   │   │   ├── sse.py            # SSE流式API
│   │   │   │   ├── auth.py           # 认证API
│   │   │   │   └── health.py         # 健康检查API
│   │   │   ├── v2/                   # v2版本API（预留）
│   │   │   │   └── __init__.py
│   │   │   ├── dependencies.py       # 依赖注入
│   │   │   └── middleware.py         # 中间件
│   │   │
│   │   ├── core/                     # 核心配置
│   │   │   ├── __init__.py
│   │   │   ├── config.py             # 配置管理
│   │   │   ├── security.py           # 安全模块
│   │   │   ├── logging.py            # 日志配置
│   │   │   ├── exceptions.py         # 异常定义
│   │   │   └── constants.py          # 常量定义
│   │   │
│   │   ├── domain/                   # 领域逻辑层
│   │   │   ├── workflow/             # 工作流模块
│   │   │   │   ├── __init__.py
│   │   │   │   ├── engine.py         # 工作流引擎
│   │   │   │   ├── compiler.py       # 图结构编译器
│   │   │   │   ├── executor.py       # 异步执行器
│   │   │   │   ├── checkpoint.py     # 检查点管理
│   │   │   │   ├── state.py          # 状态管理
│   │   │   │   └── nodes/            # 节点类型
│   │   │   │       ├── __init__.py
│   │   │   │       ├── base.py       # 节点基类
│   │   │   │       ├── llm.py        # LLM节点
│   │   │   │       ├── tool.py       # 工具节点
│   │   │   │       ├── human.py      # 人机交互节点
│   │   │   │       └── condition.py  # 条件节点
│   │   │   │
│   │   │   ├── knowledge/            # 知识管理模块
│   │   │   │   ├── __init__.py
│   │   │   │   ├── engine.py         # 知识引擎
│   │   │   │   ├── parser.py         # 文档解析器
│   │   │   │   ├── chunker.py        # 分块处理器
│   │   │   │   ├── indexer.py        # 索引构建器
│   │   │   │   ├── retriever.py      # 检索器
│   │   │   │   ├── connectors/       # 数据连接器
│   │   │   │   │   ├── __init__.py
│   │   │   │   │   ├── file.py       # 文件连接器
│   │   │   │   │   ├── web.py        # 网页连接器
│   │   │   │   │   ├── database.py   # 数据库连接器
│   │   │   │   │   └── saas.py       # SaaS连接器
│   │   │   │   └── rag.py            # RAG问答
│   │   │   │
│   │   │   ├── agents/               # Agent模块
│   │   │   │   ├── __init__.py
│   │   │   │   ├── engine.py         # Agent引擎
│   │   │   │   ├── selector.py       # 模式选择器
│   │   │   │   ├── registry.py       # Agent注册中心
│   │   │   │   ├── tools/            # 工具库
│   │   │   │   │   ├── __init__.py
│   │   │   │   │   ├── base.py       # 工具基类
│   │   │   │   │   ├── web_search.py # 网络搜索
│   │   │   │   │   ├── file_ops.py   # 文件操作
│   │   │   │   │   ├── code_exec.py  # 代码执行
│   │   │   │   │   └── api_call.py   # API调用
│   │   │   │   ├── modes/            # 协作模式
│   │   │   │   │   ├── __init__.py
│   │   │   │   │   ├── crewai.py     # CrewAI模式
│   │   │   │   │   ├── autogen.py    # AutoGen模式
│   │   │   │   │   └── autogpt.py    # AutoGPT模式
│   │   │   │   └── dispatcher.py     # 任务调度器
│   │   │   │
│   │   │   ├── memory/               # 记忆模块
│   │   │   │   ├── __init__.py
│   │   │   │   ├── manager.py        # 记忆管理器
│   │   │   │   ├── short_term.py     # 短期记忆
│   │   │   │   ├── medium_term.py    # 中期记忆
│   │   │   │   ├── long_term.py      # 长期记忆
│   │   │   │   ├── embedding.py      # 嵌入服务
│   │   │   │   └── consolidation.py  # 记忆压缩
│   │   │   │
│   │   │   └── sse/                  # SSE模块
│   │   │       ├── __init__.py
│   │   │       ├── manager.py        # SSE管理器
│   │   │       ├── broadcaster.py    # 消息广播
│   │   │       ├── heartbeat.py      # 心跳检测
│   │   │       └── types.py          # 消息类型
│   │   │
│   │   ├── models/                   # 数据模型（ORM）
│   │   │   ├── __init__.py
│   │   │   ├── base.py               # 模型基类
│   │   │   ├── user.py               # 用户模型
│   │   │   ├── workflow.py           # 工作流模型
│   │   │   ├── knowledge.py          # 知识模型
│   │   │   ├── agent.py              # Agent模型
│   │   │   ├── memory.py             # 记忆模型
│   │   │   └── execution.py          # 执行记录模型
│   │   │
│   │   ├── schemas/                  # Pydantic模式（API输入输出）
│   │   │   ├── __init__.py
│   │   │   ├── common.py             # 公共模式
│   │   │   ├── workflow.py           # 工作流模式
│   │   │   ├── agent.py              # Agent模式
│   │   │   ├── knowledge.py          # 知识模式
│   │   │   ├── memory.py             # 记忆模式
│   │   │   ├── sse.py                # SSE模式
│   │   │   └── auth.py               # 认证模式
│   │   │
│   │   ├── services/                 # 业务服务层
│   │   │   ├── __init__.py
│   │   │   ├── workflow_service.py   # 工作流服务
│   │   │   ├── agent_service.py      # Agent服务
│   │   │   ├── knowledge_service.py  # 知识服务
│   │   │   ├── memory_service.py     # 记忆服务
│   │   │   ├── auth_service.py       # 认证服务
│   │   │   └── llm_service.py        # LLM服务
│   │   │
│   │   ├── repositories/             # 数据访问层
│   │   │   ├── __init__.py
│   │   │   ├── base.py               # 基础仓库
│   │   │   ├── workflow_repo.py      # 工作流仓库
│   │   │   ├── agent_repo.py         # Agent仓库
│   │   │   ├── knowledge_repo.py     # 知识仓库
│   │   │   ├── memory_repo.py        # 记忆仓库
│   │   │   └── user_repo.py          # 用户仓库
│   │   │
│   │   ├── utils/                    # 工具函数
│   │   │   ├── __init__.py
│   │   │   ├── helpers.py            # 辅助函数
│   │   │   ├── validators.py         # 验证器
│   │   │   ├── serializers.py        # 序列化器
│   │   │   └── cache.py              # 缓存工具
│   │   │
│   │   └── main.py                   # 应用入口
│   │
│   ├── tests/                        # 测试目录
│   │   ├── __init__.py
│   │   ├── conftest.py               # 测试配置
│   │   ├── unit/                     # 单元测试
│   │   │   ├── workflow/
│   │   │   ├── agent/
│   │   │   ├── knowledge/
│   │   │   └── memory/
│   │   ├── integration/              # 集成测试
│   │   │   ├── api/
│   │   │   └── services/
│   │   └── e2e/                      # 端到端测试
│   │
│   ├── alembic/                      # 数据库迁移
│   │   ├── versions/
│   │   ├── env.py
│   │   └── alembic.ini
│   │
│   ├── scripts/                      # 脚本
│   │   ├── init_db.py                # 初始化数据库
│   │   ├── seed_data.py              # 种子数据
│   │   └── run_dev.py                # 开发启动
│   │
│   ├── Dockerfile                    # Docker镜像
│   ├── requirements.txt              # Python依赖
│   ├── pyproject.toml                # 项目配置
│   └── .env.example                  # 环境变量示例
│
├── frontend/                         # 前端服务（React）
│   ├── src/
│   │   ├── api/                      # API客户端
│   │   │   ├── client.ts             # HTTP客户端
│   │   │   ├── workflows.ts          # 工作流API
│   │   │   ├── agents.ts             # AgentAPI
│   │   │   ├── knowledge.ts          # 知识API
│   │   │   ├── memory.ts             # 记忆API
│   │   │   └── auth.ts               # 认证API
│   │   │
│   │   ├── components/               # 组件
│   │   │   ├── common/               # 公共组件
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Table.tsx
│   │   │   │   └── Form.tsx
│   │   │   ├── workflow/             # 工作流组件
│   │   │   │   ├── WorkflowEditor.tsx
│   │   │   │   ├── NodePalette.tsx
│   │   │   │   ├── Canvas.tsx
│   │   │   │   └── ExecutionMonitor.tsx
│   │   │   ├── agent/                # Agent组件
│   │   │   │   ├── AgentCard.tsx
│   │   │   │   ├── TaskPanel.tsx
│   │   │   │   └── ModeSelector.tsx
│   │   │   ├── knowledge/            # 知识组件
│   │   │   │   ├── DocumentUploader.tsx
│   │   │   │   ├── IndexManager.tsx
│   │   │   │   └── SearchBar.tsx
│   │   │   ├── memory/               # 记忆组件
│   │   │   │   ├── MemoryTimeline.tsx
│   │   │   │   ├── MemoryStats.tsx
│   │   │   │   └── MemorySearch.tsx
│   │   │   ├── sse/                  # SSE组件
│   │   │   │   ├── SSEConnection.tsx
│   │   │   │   ├── TokenStream.tsx
│   │   │   │   └── MessageFeed.tsx
│   │   │   └── layout/               # 布局组件
│   │   │       ├── Header.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       ├── Footer.tsx
│   │   │       └── MainLayout.tsx
│   │   │
│   │   ├── pages/                    # 页面
│   │   │   ├── Home.tsx
│   │   │   ├── Workflows.tsx
│   │   │   ├── WorkflowDetail.tsx
│   │   │   ├── Agents.tsx
│   │   │   ├── Knowledge.tsx
│   │   │   ├── Memory.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── Login.tsx
│   │   │
│   │   ├── hooks/                    # 自定义Hooks
│   │   │   ├── useWorkflow.ts
│   │   │   ├── useAgent.ts
│   │   │   ├── useKnowledge.ts
│   │   │   ├── useMemory.ts
│   │   │   ├── useSSE.ts
│   │   │   └── useAuth.ts
│   │   │
│   │   ├── store/                    # Redux状态管理
│   │   │   ├── index.ts
│   │   │   ├── slices/
│   │   │   │   ├── workflowSlice.ts
│   │   │   │   ├── agentSlice.ts
│   │   │   │   ├── knowledgeSlice.ts
│   │   │   │   ├── memorySlice.ts
│   │   │   │   ├── sseSlice.ts
│   │   │   │   └ authSlice.ts
│   │   │   └── middleware/
│   │   │       └── rtkQueryMiddleware.ts
│   │   │
│   │   ├── services/                 # 服务
│   │   │   ├── sseService.ts         # SSE服务
│   │   │   ├── storageService.ts     # 本地存储
│   │   │   └ themeService.ts         # 主题服务
│   │   │
│   │   ├── utils/                    # 工具函数
│   │   │   ├── helpers.ts
│   │   │   ├── validators.ts
│   │   │   ├── formatters.ts
│   │   │   └ constants.ts
│   │   │
│   │   ├── types/                    # TypeScript类型
│   │   │   ├── workflow.ts
│   │   │   ├── agent.ts
│   │   │   ├── knowledge.ts
│   │   │   ├── memory.ts
│   │   │   ├── sse.ts
│   │   │   └ common.ts
│   │   │
│   │   ├── styles/                   # 样式
│   │   │   ├── global.css
│   │   │   ├── variables.css
│   │   │   └ components/
│   │   │
│   │   ├── App.tsx                   # 应用入口
│   │   ├── main.tsx                  # 主入口
│   │   └ router.tsx                  # 路由配置
│   │
│   ├── public/                       # 静态资源
│   │   ├── favicon.ico
│   │   └ logo.svg
│   │
│   ├── tests/                        # 前端测试
│   │   ├── components/
│   │   ├── hooks/
│   │   └ pages/
│   │
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └ .env.example
│
├── docker/                           # Docker配置
│   ├── docker-compose.yml            # 开发环境
│   ├── docker-compose.prod.yml       # 生产环境
│   ├── nginx.conf                    # Nginx配置
│   └
├── k8s/                              # Kubernetes配置
│   ├── namespace.yaml
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   ├── redis-deployment.yaml
│   ├── postgres-deployment.yaml
│   ├── qdrant-deployment.yaml
│   ├── services.yaml
│   ├── ingress.yaml
│   └
├── docs/                             # 文档
│   ├── api/                          # API文档
│   ├── architecture/                 # 架构文档
│   ├── deployment/                   # 部署文档
│   └
├── scripts/                          # 全局脚本
│   ├── setup.sh                      # 项目初始化
│   ├── deploy.sh                     # 部署脚本
│   └
├── .gitignore
├── .github/                          # GitHub配置
│   ├── workflows/                    # CI/CD
│   │   ├── test.yml
│   │   ├── build.yml
│   │   ├── deploy.yml
│   └
├── README.md
├── CHANGELOG.md
└ LICENSE
```

---

## 2. 后端代码结构

### 2.1 应用入口 (main.py)

```python
# backend/app/main.py
"""
Codify Plus - 多优势融合智能体平台
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.logging import setup_logging
from app.api.v1 import api_router
from app.api.middleware import setup_middleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时初始化
    setup_logging()
    
    # 初始化数据库连接
    from app.core.database import init_db
    await init_db()
    
    # 初始化Redis连接
    from app.core.cache import init_redis
    await init_redis()
    
    # 初始化Qdrant
    from app.domain.memory.long_term import init_qdrant
    await init_qdrant()
    
    # 启动SSE心跳任务
    from app.domain.sse.heartbeat import start_heartbeat_task
    heartbeat_task = await start_heartbeat_task()
    
    yield
    
    # 关闭时清理
    heartbeat_task.cancel()
    await close_db()
    await close_redis()


def create_app() -> FastAPI:
    """创建FastAPI应用"""
    app = FastAPI(
        title="Codify Plus",
        description="多优势融合智能体平台",
        version="1.0.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        lifespan=lifespan
    )
    
    # CORS配置
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # 设置中间件
    setup_middleware(app)
    
    # 注册路由
    app.include_router(api_router, prefix="/api/v1")
    
    return app


app = create_app()
```

### 2.2 API路由结构

```python
# backend/app/api/v1/__init__.py
"""
API v1版本路由聚合
"""
from fastapi import APIRouter

from app.api.v1.workflows import router as workflows_router
from app.api.v1.agents import router as agents_router
from app.api.v1.knowledge import router as knowledge_router
from app.api.v1.memory import router as memory_router
from app.api.v1.sse import router as sse_router
from app.api.v1.auth import router as auth_router
from app.api.v1.health import router as health_router

api_router = APIRouter()

# 注册各模块路由
api_router.include_router(workflows_router, prefix="/workflows", tags=["工作流"])
api_router.include_router(agents_router, prefix="/agents", tags=["智能体"])
api_router.include_router(knowledge_router, prefix="/knowledge", tags=["知识管理"])
api_router.include_router(memory_router, prefix="/memory", tags=["记忆系统"])
api_router.include_router(sse_router, prefix="/sse", tags=["流式消息"])
api_router.include_router(auth_router, prefix="/auth", tags=["认证"])
api_router.include_router(health_router, tags=["健康检查"])
```

---

## 3. 前端代码结构

### 3.1 前端项目目录结构

```
frontend/
├── src/                              # 源代码目录
│   ├── api/                          # API客户端层
│   │   ├── client.ts                 # HTTP客户端封装
│   │   ├── workflows.ts              # 工作流API
│   │   ├── agents.ts                 # Agent API
│   │   ├── knowledge.ts              # 知识管理API
│   │   ├── memory.ts                 # 记忆系统API
│   │   ├── auth.ts                   # 认证API
│   │   └── sse.ts                    # SSE相关工具
│   │
│   ├── components/                   # 组件库
│   │   ├── common/                   # 公共组件
│   │   │   ├── Button.tsx            # 自定义按钮
│   │   │   ├── Modal.tsx             # 模态框
│   │   │   ├── Table.tsx             # 表格组件
│   │   │   ├── Form.tsx              # 表单组件
│   │   │   ├── Loading.tsx           # 加载状态
│   │   │   └── EmptyState.tsx        # 空状态
│   │   │
│   │   ├── workflow/                 # 工作流组件
│   │   │   ├── WorkflowEditor.tsx    # 工作流可视化编辑器
│   │   │   ├── NodePalette.tsx       # 节点面板
│   │   │   ├── Canvas.tsx            # 画布组件
│   │   │   ├── ExecutionMonitor.tsx  # 执行监控
│   │   │   ├── WorkflowCard.tsx      # 工作流卡片
│   │   │   └── NodeConfig.tsx        # 节点配置面板
│   │   │
│   │   ├── agent/                    # Agent组件
│   │   │   ├── AgentCard.tsx         # Agent角色卡片
│   │   │   ├── TaskPanel.tsx         # 任务面板
│   │   │   ├── ModeSelector.tsx      # 模式选择器
│   │   │   ├── AgentList.tsx         # Agent列表
│   │   │   └── TaskExecution.tsx     # 任务执行状态
│   │   │
│   │   ├── knowledge/                # 知识管理组件
│   │   │   ├── DocumentUploader.tsx  # 文档上传器
│   │   │   ├── IndexManager.tsx      # 索引管理器
│   │   │   ├── SearchBar.tsx         # 搜索栏
│   │   │   ├── DocumentList.tsx      # 文档列表
│   │   │   └── RAGResult.tsx         # RAG结果展示
│   │   │
│   │   ├── memory/                   # 记忆系统组件
│   │   │   ├── MemoryTimeline.tsx    # 记忆时间线
│   │   │   ├── MemoryStats.tsx       # 记忆统计
│   │   │   ├── MemorySearch.tsx      # 记忆检索
│   │   │   └── MemoryCard.tsx        # 记忆卡片
│   │   │
│   │   ├── sse/                      # SSE相关组件
│   │   │   ├── TokenStream.tsx       # Token流式展示
│   │   │   ├── MessageFeed.tsx       # 消息流
│   │   │   └── ConnectionStatus.tsx  # 连接状态
│   │   │
│   │   └── layout/                   # 布局组件
│   │       ├── Header.tsx            # 顶部导航
│   │       ├── Sidebar.tsx           # 侧边栏
│   │       ├── Footer.tsx            # 页脚
│   │       ├── MainLayout.tsx        # 主布局
│   │       └── Breadcrumb.tsx        # 面包屑导航
│   │
│   ├── pages/                        # 页面层
│   │   ├── Home.tsx                  # 首页仪表盘
│   │   ├── Workflows.tsx             # 工作流列表页
│   │   ├── WorkflowDetail.tsx        # 工作流详情页
│   │   ├── WorkflowEditorPage.tsx    # 工作流编辑页
│   │   ├── Agents.tsx                # Agent管理页
│   │   ├── AgentDetail.tsx           # Agent详情页
│   │   ├── Knowledge.tsx             # 知识管理页
│   │   ├── Memory.tsx                # 记忆管理页
│   │   ├── Settings.tsx              # 设置页
│   │   ├── Login.tsx                 # 登录页
│   │   └── NotFound.tsx              # 404页面
│   │
│   ├── hooks/                        # 自定义Hooks
│   │   ├── useWorkflow.ts            # 工作流相关Hook
│   │   ├── useAgent.ts               # Agent相关Hook
│   │   ├── useKnowledge.ts           # 知识管理Hook
│   │   ├── useMemory.ts              # 记忆系统Hook
│   │   ├── useSSE.ts                 # SSE连接Hook
│   │   ├── useAuth.ts                # 认证Hook
│   │   └── useToast.ts               # Toast提示Hook
│   │
│   ├── store/                        # Redux状态管理
│   │   ├── index.ts                  # Store配置
│   │   ├── slices/                   # Redux Slices
│   │   │   ├── workflowSlice.ts      # 工作流状态
│   │   │   ├── agentSlice.ts         # Agent状态
│   │   │   ├── knowledgeSlice.ts     # 知识管理状态
│   │   │   ├── memorySlice.ts        # 记忆状态
│   │   │   ├── sseSlice.ts           # SSE状态
│   │   │   └── authSlice.ts          # 认证状态
│   │   └── middleware/               # 中间件
│   │       └── rtkQueryMiddleware.ts # RTK Query中间件
│   │
│   ├── services/                     # 服务层
│   │   ├── sseService.ts             # SSE服务
│   │   ├── storageService.ts         # 本地存储服务
│   │   └── themeService.ts           # 主题服务
│   │
│   ├── utils/                        # 工具函数
│   │   ├── helpers.ts                # 辅助函数
│   │   ├── validators.ts             # 验证器
│   │   ├── formatters.ts             # 格式化工具
│   │   └── constants.ts              # 常量定义
│   │
│   ├── types/                        # TypeScript类型定义
│   │   ├── workflow.ts               # 工作流类型
│   │   ├── agent.ts                  # Agent类型
│   │   ├── knowledge.ts              # 知识类型
│   │   ├── memory.ts                 # 记忆类型
│   │   ├── sse.ts                    # SSE类型
│   │   └── common.ts                 # 公共类型
│   │
│   ├── styles/                       # 样式文件
│   │   ├── global.css                # 全局样式
│   │   ├── variables.css             # CSS变量
│   │   └── components/               # 组件样式
│   │
│   ├── App.tsx                       # 应用根组件
│   ├── main.tsx                      # 应用入口
│   ├── router.tsx                    # 路由配置
│   └── index.css                     # 全局样式入口
│
├── public/                           # 静态资源
│   ├── favicon.ico
│   ├── logo.svg
│   └── manifest.json
│
├── tests/                           # 测试目录
│   ├── components/                   # 组件测试
│   ├── hooks/                        # Hook测试
│   └── pages/                        # 页面测试
│
├── Dockerfile                        # Docker配置
├── package.json                      # 依赖配置
├── tsconfig.json                     # TypeScript配置
├── vite.config.ts                    # Vite配置
├── .env.example                      # 环境变量示例
└── index.html                       # HTML模板
```

### 3.2 应用入口 (App.tsx)

```typescript
// frontend/src/App.tsx
import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';

import { store } from './store';
import { router } from './router';
import { MainLayout } from './components/layout/MainLayout';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ConfigProvider locale={zhCN}>
        <BrowserRouter>
          <MainLayout>
            {router}
          </MainLayout>
        </BrowserRouter>
      </ConfigProvider>
    </Provider>
  );
};

export default App;
```

### 3.3 路由配置 (router.tsx)

```typescript
// frontend/src/router.tsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Workflows from './pages/Workflows';
import WorkflowDetail from './pages/WorkflowDetail';
import WorkflowEditorPage from './pages/WorkflowEditorPage';
import Agents from './pages/Agents';
import AgentDetail from './pages/AgentDetail';
import Knowledge from './pages/Knowledge';
import Memory from './pages/Memory';
import Settings from './pages/Settings';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

export const router: React.ReactElement = (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<Home />} />
    <Route path="/workflows" element={<Workflows />} />
    <Route path="/workflows/:id" element={<WorkflowDetail />} />
    <Route path="/workflows/:id/edit" element={<WorkflowEditorPage />} />
    <Route path="/agents" element={<Agents />} />
    <Route path="/agents/:id" element={<AgentDetail />} />
    <Route path="/knowledge" element={<Knowledge />} />
    <Route path="/memory" element={<Memory />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);
```

### 3.4 SSE服务 (sseService.ts)

```typescript
// frontend/src/services/sseService.ts
import { EventSourcePolyfill } from 'event-source-polyfill';

export interface SSEMessage {
  type: string;
  data: any;
  timestamp?: string;
}

export class SSEService {
  private connections: Map<string, EventSourcePolyfill> = new Map();
  private listeners: Map<string, Set<(message: SSEMessage) => void>> = new Map();

  connect(threadId: string): void {
    const url = `${process.env.REACT_APP_API_URL}/api/v1/sse/connect/${threadId}`;
    
    const token = localStorage.getItem('token');
    const eventSource = new EventSourcePolyfill(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      heartbeatTimeout: 60000,
    });

    eventSource.onmessage = (event) => {
      try {
        const message: SSEMessage = JSON.parse(event.data);
        this.notifyListeners(threadId, message);
      } catch (error) {
        console.error('SSE消息解析错误:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE连接错误:', error);
      this.reconnect(threadId);
    };

    this.connections.set(threadId, eventSource);
  }

  disconnect(threadId: string): void {
    const connection = this.connections.get(threadId);
    if (connection) {
      connection.close();
      this.connections.delete(threadId);
    }
    this.listeners.delete(threadId);
  }

  subscribe(threadId: string, callback: (message: SSEMessage) => void): () => void {
    if (!this.listeners.has(threadId)) {
      this.listeners.set(threadId, new Set());
    }
    this.listeners.get(threadId)!.add(callback);

    return () => {
      this.listeners.get(threadId)?.delete(callback);
    };
  }

  private notifyListeners(threadId: string, message: SSEMessage): void {
    this.listeners.get(threadId)?.forEach(callback => {
      try {
        callback(message);
      } catch (error) {
        console.error('SSE回调错误:', error);
      }
    });
  }

  private reconnect(threadId: string): void {
    setTimeout(() => {
      this.disconnect(threadId);
      this.connect(threadId);
    }, 3000);
  }
}

export const sseService = new SSEService();
```

### 3.5 API客户端 (api/client.ts)

```typescript
// frontend/src/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

client.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const get = async <T>(url: string, params?: Record<string, any>): Promise<T> => {
  const response = await client.get<T>(url, { params });
  return response.data;
};

export const post = async <T>(url: string, data?: Record<string, any>): Promise<T> => {
  const response = await client.post<T>(url, data);
  return response.data;
};

export const put = async <T>(url: string, data?: Record<string, any>): Promise<T> => {
  const response = await client.put<T>(url, data);
  return response.data;
};

export const del = async <T>(url: string): Promise<T> => {
  const response = await client.delete<T>(url);
  return response.data;
};

export default client;
```

### 3.6 自定义Hook (hooks/useSSE.ts)

```typescript
// frontend/src/hooks/useSSE.ts
import { useEffect, useCallback, useState } from 'react';
import { sseService, SSEMessage } from '../services/sseService';

export const useSSE = (threadId: string | null) => {
  const [messages, setMessages] = useState<SSEMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const addMessage = useCallback((message: SSEMessage) => {
    setMessages(prev => [...prev, message]);
  }, []);

  useEffect(() => {
    if (!threadId) return;

    setIsConnected(true);
    sseService.connect(threadId);
    
    const unsubscribe = sseService.subscribe(threadId, addMessage);

    return () => {
      unsubscribe();
      sseService.disconnect(threadId);
      setIsConnected(false);
    };
  }, [threadId, addMessage]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isConnected, clearMessages };
};
```

### 3.7 类型定义 (types/workflow.ts)

```typescript
// frontend/src/types/workflow.ts
export interface WorkflowNode {
  id: string;
  type: 'llm' | 'tool' | 'human' | 'condition' | 'start' | 'end';
  name: string;
  position: { x: number; y: number };
  config?: Record<string, any>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  entryPoint: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  initialState?: Record<string, any>;
  finalState?: Record<string, any>;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
  threadId: string;
}

export interface WorkflowStateUpdate {
  step: string;
  state: Record<string, any>;
  progress: number;
  timestamp: string;
}
```

### 3.8 类型定义 (types/agent.ts)

```typescript
// frontend/src/types/agent.ts
export type CollaborationMode = 'crewai' | 'autogen' | 'autogpt';

export interface AgentRole {
  id: string;
  name: string;
  goal: string;
  backstory?: string;
  allowDelegation: boolean;
  tools: string[];
  llmConfig?: Record<string, any>;
  createdAt: string;
}

export interface AgentTask {
  id: string;
  name: string;
  description: string;
  mode: CollaborationMode;
  roles: AgentRole[];
  subtasks?: TaskStep[];
  context?: Record<string, any>;
  status: 'idle' | 'running' | 'completed' | 'failed';
  result?: Record<string, any>;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface TaskStep {
  id: string;
  description: string;
  agentId: string;
  expectedOutput?: string;
}

export interface AgentAction {
  agentName: string;
  action: string;
  content: string;
  timestamp: string;
}
```

### 3.9 类型定义 (types/sse.ts)

```typescript
// frontend/src/types/sse.ts
export type SSEMessageType = 
  | 'workflow_start'
  | 'workflow_state_update'
  | 'workflow_complete'
  | 'workflow_error'
  | 'agent_thinking'
  | 'agent_action'
  | 'agent_result'
  | 'llm_token'
  | 'llm_complete'
  | 'memory_retrieved'
  | 'memory_stored'
  | 'heartbeat'
  | 'progress';

export interface SSEBaseMessage {
  type: SSEMessageType;
  threadId: string;
  timestamp: string;
}

export interface WorkflowStateMessage extends SSEBaseMessage {
  type: 'workflow_state_update';
  data: {
    currentStep: string;
    context: Record<string, any>;
    progress: number;
  };
}

export interface LLMTokenMessage extends SSEBaseMessage {
  type: 'llm_token';
  data: {
    token: string;
    isFinal: boolean;
    agentId: string;
  };
}

export interface AgentThinkingMessage extends SSEBaseMessage {
  type: 'agent_thinking';
  data: {
    agentName: string;
    thought: string;
    action: string;
    observation?: string;
  };
}

export type SSEMessage = 
  | WorkflowStateMessage
  | LLMTokenMessage
  | AgentThinkingMessage
  | SSEBaseMessage;
```

### 3.10 存储服务 (services/storageService.ts)

```typescript
// frontend/src/services/storageService.ts
export class StorageService {
  private prefix = 'codify_plus_';

  getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    localStorage.setItem(this.prefix + key, JSON.stringify(value));
  }

  removeItem(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  clear(): void {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(this.prefix));
    keys.forEach(key => localStorage.removeItem(key));
  }

  get token(): string | null {
    return localStorage.getItem(this.prefix + 'token');
  }

  set token(value: string | null) {
    if (value) {
      localStorage.setItem(this.prefix + 'token', value);
    } else {
      localStorage.removeItem(this.prefix + 'token');
    }
  }

  get user(): UserInfo | null {
    return this.getItem<UserInfo>('user');
  }

  set user(value: UserInfo | null) {
    if (value) {
      this.setItem('user', value);
    } else {
      this.removeItem('user');
    }
  }
}

export interface UserInfo {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export const storageService = new StorageService();
```

---

## 4. 核心模块代码设计

### 4.1 工作流引擎 (workflow/engine.py)

```python
# backend/app/domain/workflow/engine.py
"""
工作流引擎 - 基于LangGraph的图结构编排
"""
from typing import Dict, Any, Optional, AsyncGenerator
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
import asyncio

from app.models.workflow import WorkflowDefinition, WorkflowState
from app.domain.workflow.compiler import WorkflowCompiler
from app.domain.workflow.checkpoint import CheckpointManager
from app.domain.sse.manager import SSEManager


class WorkflowEngine:
    """工作流引擎"""

    def __init__(
        self,
        compiler: WorkflowCompiler,
        checkpoint_manager: CheckpointManager,
        sse_manager: Optional[SSEManager] = None
    ):
        self.compiler = compiler
        self.checkpoint_manager = checkpoint_manager
        self.sse_manager = sse_manager
        self._workflows: Dict[str, WorkflowDefinition] = {}

    async def register_workflow(self, workflow_def: WorkflowDefinition) -> str:
        """注册工作流定义"""
        # 验证工作流定义
        self._validate_workflow(workflow_def)
        
        # 编译工作流
        graph = await self.compiler.compile(workflow_def)
        
        # 存储
        self._workflows[workflow_def.id] = workflow_def
        
        return workflow_def.id

    async def execute_workflow(
        self,
        workflow_id: str,
        initial_state: Dict[str, Any],
        thread_id: Optional[str] = None,
        enable_stream: bool = True
    ) -> Dict[str, Any]:
        """异步执行工作流"""
        workflow_def = self._workflows.get(workflow_id)
        if not workflow_def:
            raise ValueError(f"工作流 {workflow_id} 不存在")

        # 编译为LangGraph
        graph = await self.compiler.compile(workflow_def)
        
        # 配置检查点
        config = {
            "configurable": {
                "thread_id": thread_id
            }
        }

        if enable_stream:
            # 流式执行
            return await self._execute_stream(graph, initial_state, config, thread_id)
        else:
            # 非流式执行
            return await graph.ainvoke(initial_state, config=config)

    async def _execute_stream(
        self,
        graph: StateGraph,
        initial_state: Dict[str, Any],
        config: Dict[str, Any],
        thread_id: str
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """流式执行工作流"""
        async for state_update in graph.astream(initial_state, config=config):
            # SSE推送状态更新
            if self.sse_manager:
                await self.sse_manager.broadcast(thread_id, {
                    "type": "workflow_state_update",
                    "data": state_update,
                    "thread_id": thread_id
                })
            
            yield state_update

    async def resume_workflow(self, thread_id: str) -> Dict[str, Any]:
        """从检查点恢复工作流"""
        # 加载检查点
        checkpoint = await self.checkpoint_manager.load(thread_id)
        
        if not checkpoint:
            raise ValueError(f"检查点 {thread_id} 不存在")
        
        # 恢复执行
        workflow_def = self._workflows.get(checkpoint.workflow_id)
        graph = await self.compiler.compile(workflow_def)
        
        return await graph.ainvoke(
            checkpoint.state,
            config={"configurable": {"thread_id": thread_id}}
        )

    def _validate_workflow(self, workflow_def: WorkflowDefinition):
        """验证工作流定义"""
        # 检查节点ID唯一性
        node_ids = [node.id for node in workflow_def.nodes]
        if len(node_ids) != len(set(node_ids)):
            raise ValueError("节点ID必须唯一")
        
        # 检查入口节点
        if workflow_def.entry_point not in node_ids:
            raise ValueError("入口节点不存在")
```

### 4.2 知识引擎 (knowledge/engine.py)

```python
# backend/app/domain/knowledge/engine.py
"""
知识引擎 - 基于LlamaIndex的RAG系统
"""
from typing import List, Dict, Any, Optional, AsyncGenerator
from llama_index.core import (
    VectorStoreIndex,
    StorageContext,
    Settings
)
from llama_index.core.retrievers import QueryFusionRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
import asyncio

from app.models.knowledge import Document, Chunk, RetrievalResult
from app.domain.knowledge.parser import DocumentParser
from app.domain.knowledge.chunker import DocumentChunker
from app.domain.knowledge.indexer import IndexBuilder


class KnowledgeEngine:
    """知识引擎"""

    def __init__(
        self,
        parser: DocumentParser,
        chunker: DocumentChunker,
        indexer: IndexBuilder,
        storage_context: Optional[StorageContext] = None
    ):
        self.parser = parser
        self.chunker = chunker
        self.indexer = indexer
        self.storage_context = storage_context
        self._indices: Dict[str, VectorStoreIndex] = {}
        self._query_engines: Dict[str, RetrieverQueryEngine] = {}

    async def ingest_document(
        self,
        source_uri: str,
        source_type: str,
        metadata: Optional[Dict[str, Any]] = None
    ) -> str:
        """接入并处理文档"""
        # 1. 解析文档
        document = await self.parser.parse(source_uri, source_type)
        
        # 2. 分块
        chunks = await self.chunker.chunk(document)
        
        # 3. 构建索引
        index_id = await self.indexer.build_index(chunks, metadata)
        
        return index_id

    async def query(
        self,
        query: str,
        index_ids: Optional[List[str]] = None,
        top_k: int = 5,
        enable_hybrid: bool = True
    ) -> List[RetrievalResult]:
        """执行检索查询"""
        if not index_ids:
            index_ids = list(self._indices.keys())

        # 并行检索
        tasks = []
        for index_id in index_ids:
            index = self._indices.get(index_id)
            if index:
                tasks.append(self._retrieve_from_index(index, query, top_k))

        results = await asyncio.gather(*tasks)
        
        # 合并结果
        all_results = []
        for result_list in results:
            all_results.extend(result_list)
        
        # 按相关性排序
        all_results.sort(key=lambda r: r.score, reverse=True)
        
        return all_results[:top_k]

    async def query_stream(
        self,
        query: str,
        index_ids: Optional[List[str]] = None,
        top_k: int = 5
    ) -> AsyncGenerator[RetrievalResult, None]:
        """流式检索"""
        results = await self.query(query, index_ids, top_k)
        
        for result in results:
            yield result
            await asyncio.sleep(0.05)  # 流式间隔

    async def rag_qa(
        self,
        query: str,
        index_ids: Optional[List[str]] = None,
        use_memory: bool = True
    ) -> Dict[str, Any]:
        """RAG问答"""
        # 1. 检索相关文档
        retrieved = await self.query(query, index_ids)
        
        # 2. 构建上下文
        context = "\n\n".join([r.content for r in retrieved])
        
        # 3. 调用LLM生成回答
        from app.services.llm_service import LLMService
        llm_service = LLMService()
        
        answer = await llm_service.generate(
            prompt=f"根据以下上下文回答问题：\n\n{context}\n\n问题：{query}"
        )
        
        return {
            "answer": answer,
            "sources": [r.source for r in retrieved],
            "context": context
        }

    async def _retrieve_from_index(
        self,
        index: VectorStoreIndex,
        query: str,
        top_k: int
    ) -> List[RetrievalResult]:
        """从单个索引检索"""
        retriever = index.as_retriever(similarity_top_k=top_k)
        nodes = await retriever.aretrieve(query)
        
        return [
            RetrievalResult(
                content=node.node.text,
                metadata=node.node.metadata,
                score=node.score or 0.0,
                source=node.node.id_
            )
            for node in nodes
        ]
```

### 4.3 Agent引擎 (agents/engine.py)

```python
# backend/app/domain/agents/engine.py
"""
Agent引擎 - 多模式协作引擎
"""
from typing import Dict, Any, Optional
from enum import Enum
import asyncio

from app.models.agent import AgentTask, AgentRole
from app.domain.agents.selector import ModeSelector
from app.domain.agents.registry import AgentRegistry
from app.domain.agents.modes.crewai import CrewAIExecutor
from app.domain.agents.modes.autogen import AutoGenExecutor
from app.domain.agents.modes.autogpt import AutoGPTExecutor
from app.domain.sse.manager import SSEManager


class CollaborationMode(str, Enum):
    """协作模式"""
    CREWAI = "crewai"
    AUTOGEN = "autogen"
    AUTOGPT = "autogpt"


class AgentEngine:
    """Agent引擎"""

    def __init__(
        self,
        selector: ModeSelector,
        registry: AgentRegistry,
        sse_manager: Optional[SSEManager] = None
    ):
        self.selector = selector
        self.registry = registry
        self.sse_manager = sse_manager
        
        # 模式执行器
        self.executors = {
            CollaborationMode.CREWAI: CrewAIExecutor(),
            CollaborationMode.AUTOGEN: AutoGenExecutor(),
            CollaborationMode.AUTOGPT: AutoGPTExecutor(),
        }

    async def execute_task(
        self,
        task: AgentTask,
        thread_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """执行Agent任务"""
        # 1. 选择协作模式
        mode = await self.selector.select_mode(task)
        
        # 2. 获取执行器
        executor = self.executors.get(mode)
        if not executor:
            raise ValueError(f"不支持的协作模式: {mode}")
        
        # 3. 注册Agent角色
        for role in task.roles:
            await self.registry.register_role(role)
        
        # 4. 执行任务
        result = await executor.execute(
            task=task,
            sse_callback=self._sse_callback(thread_id)
        )
        
        return {
            "mode": mode,
            "result": result,
            "task_id": task.id
        }

    async def execute_task_stream(
        self,
        task: AgentTask,
        thread_id: str
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """流式执行Agent任务"""
        mode = await self.selector.select_mode(task)
        executor = self.executors.get(mode)
        
        async for update in executor.execute_stream(task):
            # SSE推送
            if self.sse_manager:
                await self.sse_manager.broadcast(thread_id, {
                    "type": "agent_update",
                    "data": update,
                    "thread_id": thread_id
                })
            
            yield update

    def _sse_callback(self, thread_id: Optional[str]):
        """SSE回调函数"""
        async def callback(data: Dict[str, Any]):
            if self.sse_manager and thread_id:
                await self.sse_manager.broadcast(thread_id, data)
        
        return callback
```

### 4.4 记忆管理器 (memory/manager.py)

```python
# backend/app/domain/memory/manager.py
"""
记忆管理器 - 多级记忆系统
"""
from typing import List, Dict, Any, Optional
from datetime import datetime
from enum import Enum
import uuid
import asyncio

from app.models.memory import Memory, MemoryType
from app.domain.memory.short_term import ShortTermMemory
from app.domain.memory.medium_term import MediumTermMemory
from app.domain.memory.long_term import LongTermMemory
from app.domain.memory.embedding import EmbeddingService
from app.domain.memory.consolidation import MemoryConsolidation


class MemoryManager:
    """统一记忆管理器"""

    def __init__(
        self,
        short_term: ShortTermMemory,
        medium_term: MediumTermMemory,
        long_term: LongTermMemory,
        embedding: EmbeddingService,
        consolidation: MemoryConsolidation
    ):
        self.short_term = short_term
        self.medium_term = medium_term
        self.long_term = long_term
        self.embedding = embedding
        self.consolidation = consolidation

    async def store(
        self,
        thread_id: str,
        content: str,
        memory_type: MemoryType = MemoryType.SHORT_TERM,
        importance: float = 0.5,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Memory:
        """存储记忆"""
        # 生成嵌入向量
        embedding_vector = await self.embedding.embed(content)
        
        # 创建记忆对象
        memory = Memory(
            id=str(uuid.uuid4()),
            thread_id=thread_id,
            content=content,
            embedding=embedding_vector,
            memory_type=memory_type,
            importance=importance,
            metadata=metadata or {},
            created_at=datetime.utcnow()
        )
        
        # 根据类型存储
        if memory_type == MemoryType.SHORT_TERM:
            await self.short_term.store(memory)
        elif memory_type == MemoryType.MEDIUM_TERM:
            await self.medium_term.store(memory)
        else:
            await self.long_term.store(memory)
        
        # 评估升级
        asyncio.create_task(self._evaluate_upgrade(memory))
        
        return memory

    async def retrieve(
        self,
        thread_id: str,
        query: str,
        memory_type: Optional[MemoryType] = None,
        limit: int = 10
    ) -> List[Memory]:
        """检索记忆"""
        query_embedding = await self.embedding.embed(query)
        
        if memory_type:
            # 指定类型检索
            return await self._retrieve_by_type(
                thread_id, query_embedding, memory_type, limit
            )
        else:
            # 全层级检索
            return await self._retrieve_all_levels(
                thread_id, query_embedding, limit
            )

    async def _retrieve_all_levels(
        self,
        thread_id: str,
        query_embedding: List[float],
        limit: int
    ) -> List[Memory]:
        """跨所有层级检索"""
        # 并行检索
        short_results = await self.short_term.retrieve(thread_id, query_embedding, limit)
        medium_results = await self.medium_term.retrieve(thread_id, query_embedding, limit)
        long_results = await self.long_term.retrieve(query_embedding, limit)
        
        # 合并结果
        all_results = short_results + medium_results + long_results
        
        # 按相关性 + 重要性排序
        all_results.sort(
            key=lambda m: (m.score or 0) * 0.7 + m.importance * 0.3,
            reverse=True
        )
        
        return all_results[:limit]

    async def _evaluate_upgrade(self, memory: Memory):
        """评估记忆升级"""
        if memory.memory_type == MemoryType.SHORT_TERM and memory.importance > 0.6:
            await self._upgrade_memory(memory, MemoryType.MEDIUM_TERM)
        
        elif memory.memory_type == MemoryType.MEDIUM_TERM and memory.importance > 0.8:
            await self._upgrade_memory(memory, MemoryType.LONG_TERM)

    async def _upgrade_memory(self, memory: Memory, target_type: MemoryType):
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

    async def consolidate(self, thread_id: str):
        """压缩短期记忆到中期记忆"""
        await self.consolidation.consolidate_short_to_medium(thread_id)
```

### 4.5 SSE管理器 (sse/manager.py)

```python
# backend/app/domain/sse/manager.py
"""
SSE管理器 - Server-Sent Events实时消息推送
"""
from typing import Dict, Set, Optional, AsyncGenerator
import asyncio
import json
from datetime import datetime

from app.schemas.sse import SSEMessage, SSEMessageType


class SSEManager:
    """SSE连接管理器"""

    def __init__(self):
        # 维护活跃连接: {thread_id: {client_id: asyncio.Queue}}
        self._connections: Dict[str, Dict[str, asyncio.Queue]] = {}
        self._lock = asyncio.Lock()

    async def connect(
        self,
        thread_id: str,
        client_id: str
    ) -> AsyncGenerator[str, None]:
        """建立SSE连接"""
        queue = asyncio.Queue(maxsize=100)

        async with self._lock:
            if thread_id not in self._connections:
                self._connections[thread_id] = {}
            self._connections[thread_id][client_id] = queue

        try:
            # 发送连接成功消息
            yield self._format_message({
                "type": SSEMessageType.HEARTBEAT,
                "data": {"connected": True},
                "timestamp": datetime.utcnow().isoformat()
            })

            # 持续推送消息
            while True:
                message = await queue.get()
                yield self._format_message(message)
        finally:
            # 清理连接
            async with self._lock:
                if thread_id in self._connections:
                    self._connections[thread_id].pop(client_id, None)
                    if not self._connections[thread_id]:
                        self._connections.pop(thread_id, None)

    async def broadcast(self, thread_id: str, message: Dict[str, Any]):
        """广播消息到指定线程的所有客户端"""
        async with self._lock:
            if thread_id in self._connections:
                for queue in self._connections[thread_id].values():
                    try:
                        queue.put_nowait(message)
                    except asyncio.QueueFull:
                        # 背压处理：队列满时丢弃
                        pass

    async def send_to_client(
        self,
        thread_id: str,
        client_id: str,
        message: Dict[str, Any]
    ):
        """向指定客户端发送消息"""
        async with self._lock:
            if thread_id in self._connections:
                queue = self._connections[thread_id].get(client_id)
                if queue:
                    await queue.put(message)

    async def broadcast_token(
        self,
        thread_id: str,
        token: str,
        is_final: bool = False
    ):
        """流式推送Token"""
        await self.broadcast(thread_id, {
            "type": SSEMessageType.LLM_TOKEN,
            "data": {
                "token": token,
                "is_final": is_final
            },
            "timestamp": datetime.utcnow().isoformat()
        })

    @property
    def connection_count(self) -> int:
        """获取总连接数"""
        return sum(len(clients) for clients in self._connections.values())

    @property
    def thread_count(self) -> int:
        """获取线程数"""
        return len(self._connections)

    def _format_message(self, message: Dict[str, Any]) -> str:
        """格式化SSE消息"""
        return f"data: {json.dumps(message, ensure_ascii=False)}\n\n"
```

---

## 5. 配置文件设计

### 5.1 核心配置 (core/config.py)

```python
# backend/app/core/config.py
"""
应用配置管理
"""
from pydantic_settings import BaseSettings
from typing import List, Optional


class Settings(BaseSettings):
    """应用配置"""

    # 应用基础配置
    APP_NAME: str = "Codify Plus"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # API配置
    API_PREFIX: str = "/api/v1"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]
    
    # 数据库配置
    DATABASE_URL: str = "postgresql+asyncpg://user:pass@localhost:5432/codify_plus"
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20
    
    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_MAX_CONNECTIONS: int = 50
    
    # Qdrant配置
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_COLLECTION: str = "codify_plus_memories"
    
    # JWT配置
    SECRET_KEY: str = "your-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # LLM配置
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4"
    OPENAI_MAX_TOKENS: int = 2000
    OPENAI_TEMPERATURE: float = 0.7
    
    # LlamaIndex配置
    LLAMA_CLOUD_API_KEY: Optional[str] = None
    EMBEDDING_MODEL: str = "text-embedding-3-small"
    EMBEDDING_DIMENSION: int = 1536
    
    # 记忆配置
    SHORT_TERM_TTL: int = 1800  # 30分钟
    SHORT_TERM_MAX_MEMORIES: int = 100
    MEDIUM_TERM_TTL: int = 604800  # 7天
    
    # SSE配置
    SSE_HEARTBEAT_INTERVAL: int = 30
    SSE_QUEUE_SIZE: int = 100
    
    # 限流配置
    RATE_LIMIT_PER_MINUTE: int = 100
    
    # 日志配置
    LOG_LEVEL: str = "INFO"
    LOG_FILE: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
```

### 5.2 环境变量示例 (.env.example)

```bash
# 应用配置
APP_NAME=Codify Plus
DEBUG=false

# 数据库配置
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/codify_plus

# Redis配置
REDIS_URL=redis://localhost:6379/0

# Qdrant配置
QDRANT_URL=http://localhost:6333

# JWT配置
SECRET_KEY=your-secret-key-change-in-production

# LLM配置
OPENAI_API_KEY=sk-xxx
OPENAI_MODEL=gpt-4

# LlamaIndex配置
LLAMA_CLOUD_API_KEY=xxx

# 日志配置
LOG_LEVEL=INFO
```

---

## 6. 数据库模型设计

### 6.1 模型基类 (models/base.py)

```python
# backend/app/models/base.py
"""
数据库模型基类
"""
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.postgresql import UUID
import uuid


Base = declarative_base()


class BaseModel(Base):
    """模型基类"""
    __abstract__ = True
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_deleted = Column(Boolean, default=False, nullable=False)
    
    def to_dict(self):
        """转换为字典"""
        return {
            column.name: getattr(self, column.name)
            for column in self.__table__.columns
        }
```

### 6.2 工作流模型 (models/workflow.py)

```python
# backend/app/models/workflow.py
"""
工作流相关模型
"""
from sqlalchemy import Column, String, Text, JSON, ForeignKey, Integer, Enum
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum


class WorkflowStatus(str, enum.Enum):
    """工作流状态"""
    DRAFT = "draft"
    ACTIVE = "active"
    ARCHIVED = "archived"


class Workflow(BaseModel):
    """工作流定义"""
    __tablename__ = "workflows"
    
    name = Column(String(256), nullable=False)
    description = Column(Text)
    definition = Column(JSON, nullable=False)  # 图结构定义
    status = Column(Enum(WorkflowStatus), default=WorkflowStatus.DRAFT)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    
    # 关系
    executions = relationship("WorkflowExecution", back_populates="workflow")


class WorkflowExecution(BaseModel):
    """工作流执行记录"""
    __tablename__ = "workflow_executions"
    
    workflow_id = Column(UUID(as_uuid=True), ForeignKey("workflows.id"), nullable=False)
    status = Column(String(32), nullable=False)  # running, completed, failed, paused
    initial_state = Column(JSON)
    final_state = Column(JSON)
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    error_message = Column(Text)
    thread_id = Column(String(64), unique=True)
    
    # 关系
    workflow = relationship("Workflow", back_populates="executions")
    checkpoints = relationship("WorkflowCheckpoint", back_populates="execution")


class WorkflowCheckpoint(BaseModel):
    """工作流检查点"""
    __tablename__ = "workflow_checkpoints"
    
    execution_id = Column(UUID(as_uuid=True), ForeignKey("workflow_executions.id"))
    step = Column(String(256))
    state = Column(JSON, nullable=False)
    checkpoint_type = Column(String(32))  # node_complete, manual, timeout
```

### 6.3 Agent模型 (models/agent.py)

```python
# backend/app/models/agent.py
"""
Agent相关模型
"""
from sqlalchemy import Column, String, Text, JSON, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum


class CollaborationMode(str, enum.Enum):
    """协作模式"""
    CREWAI = "crewai"
    AUTOGEN = "autogen"
    AUTOGPT = "autogpt"


class AgentRole(BaseModel):
    """Agent角色定义"""
    __tablename__ = "agent_roles"
    
    name = Column(String(256), nullable=False)
    goal = Column(Text, nullable=False)
    backstory = Column(Text)
    allow_delegation = Column(Boolean, default=True)
    tools = Column(JSON, default=list)
    llm_config = Column(JSON, default=dict)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))


class AgentTask(BaseModel):
    """Agent任务"""
    __tablename__ = "agent_tasks"
    
    name = Column(String(256), nullable=False)
    description = Column(Text, nullable=False)
    mode = Column(Enum(CollaborationMode))
    roles = Column(JSON, nullable=False)  # 角色列表
    subtasks = Column(JSON)  # 子任务列表
    context = Column(JSON)  # 执行上下文
    status = Column(String(32), default="idle")
    result = Column(JSON)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    
    # 关系
    logs = relationship("AgentExecutionLog", back_populates="task")


class AgentExecutionLog(BaseModel):
    """Agent执行日志"""
    __tablename__ = "agent_execution_logs"
    
    task_id = Column(UUID(as_uuid=True), ForeignKey("agent_tasks.id"))
    agent_name = Column(String(256))
    action = Column(String(64))
    content = Column(Text)
    metadata = Column(JSON)
    
    # 关系
    task = relationship("AgentTask", back_populates="logs")
```

### 6.4 记忆模型 (models/memory.py)

```python
# backend/app/models/memory.py
"""
记忆相关模型
"""
from sqlalchemy import Column, String, Text, Float, JSON, DateTime
from app.models.base import BaseModel


class MediumTermMemory(BaseModel):
    """中期记忆"""
    __tablename__ = "medium_term_memories"
    
    thread_id = Column(String(64), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), index=True)
    content = Column(Text, nullable=False)
    summary = Column(Text)
    importance = Column(Float, default=0.5)
    metadata = Column(JSON, default=dict)
    last_accessed = Column(DateTime, default=datetime.utcnow)


class UserPreference(BaseModel):
    """用户偏好"""
    __tablename__ = "user_preferences"
    
    user_id = Column(UUID(as_uuid=True), primary_key=True)
    preferences = Column(JSON, nullable=False)
    last_updated = Column(DateTime, default=datetime.utcnow)
```

---

## 7. API路由设计

### 7.1 工作流API (api/v1/workflows.py)

```python
# backend/app/api/v1/workflows.py
"""
工作流API路由
"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from typing import Optional, Dict, Any
import uuid

from app.schemas.workflow import (
    WorkflowCreate, WorkflowUpdate, WorkflowResponse,
    WorkflowExecuteRequest, WorkflowExecutionResponse
)
from app.services.workflow_service import WorkflowService
from app.api.dependencies import get_workflow_service, get_sse_manager
from app.domain.sse.manager import SSEManager


router = APIRouter()


@router.post("/", response_model=WorkflowResponse)
async def create_workflow(
    request: WorkflowCreate,
    service: WorkflowService = Depends(get_workflow_service)
):
    """创建工作流"""
    return await service.create_workflow(request)


@router.get("/", response_model=list[WorkflowResponse])
async def list_workflows(
    skip: int = 0,
    limit: int = 20,
    service: WorkflowService = Depends(get_workflow_service)
):
    """获取工作流列表"""
    return await service.list_workflows(skip, limit)


@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(
    workflow_id: str,
    service: WorkflowService = Depends(get_workflow_service)
):
    """获取工作流详情"""
    workflow = await service.get_workflow(workflow_id)
    if not workflow:
        raise HTTPException(status_code=404, detail="工作流不存在")
    return workflow


@router.post("/{workflow_id}/execute")
async def execute_workflow(
    workflow_id: str,
    request: WorkflowExecuteRequest,
    enable_stream: bool = True,
    service: WorkflowService = Depends(get_workflow_service),
    sse_manager: SSEManager = Depends(get_sse_manager)
):
    """执行工作流（支持SSE流式）"""
    thread_id = request.thread_id or str(uuid.uuid4())
    
    if enable_stream:
        # SSE流式响应
        async def event_generator():
            async for state_update in service.execute_workflow_stream(
                workflow_id, request.initial_state, thread_id
            ):
                yield f"data: {json.dumps(state_update, ensure_ascii=False)}\n\n"
        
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
        result = await service.execute_workflow(
            workflow_id, request.initial_state, thread_id
        )
        return {"execution_id": thread_id, "result": result}


@router.post("/executions/{execution_id}/pause")
async def pause_execution(
    execution_id: str,
    service: WorkflowService = Depends(get_workflow_service)
):
    """暂停工作流执行"""
    await service.pause_execution(execution_id)
    return {"status": "paused"}


@router.post("/executions/{execution_id}/resume")
async def resume_execution(
    execution_id: str,
    service: WorkflowService = Depends(get_workflow_service)
):
    """恢复工作流执行"""
    result = await service.resume_execution(execution_id)
    return {"status": "resumed", "result": result}
```

### 7.2 Agent API (api/v1/agents.py)

```python
# backend/app/api/v1/agents.py
"""
Agent API路由
"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from typing import Optional
import uuid

from app.schemas.agent import (
    AgentRoleCreate, AgentRoleResponse,
    AgentTaskCreate, AgentTaskResponse, AgentTaskExecuteRequest
)
from app.services.agent_service import AgentService
from app.api.dependencies import get_agent_service, get_sse_manager
from app.domain.sse.manager import SSEManager


router = APIRouter()


@router.post("/roles", response_model=AgentRoleResponse)
async def create_agent_role(
    request: AgentRoleCreate,
    service: AgentService = Depends(get_agent_service)
):
    """创建Agent角色"""
    return await service.create_role(request)


@router.get("/roles", response_model=list[AgentRoleResponse])
async def list_agent_roles(
    skip: int = 0,
    limit: int = 20,
    service: AgentService = Depends(get_agent_service)
):
    """获取Agent角色列表"""
    return await service.list_roles(skip, limit)


@router.post("/tasks", response_model=AgentTaskResponse)
async def create_agent_task(
    request: AgentTaskCreate,
    service: AgentService = Depends(get_agent_service)
):
    """创建Agent任务"""
    return await service.create_task(request)


@router.post("/tasks/{task_id}/execute")
async def execute_agent_task(
    task_id: str,
    request: AgentTaskExecuteRequest,
    enable_stream: bool = True,
    service: AgentService = Depends(get_agent_service),
    sse_manager: SSEManager = Depends(get_sse_manager)
):
    """执行Agent任务（支持SSE流式）"""
    thread_id = request.thread_id or str(uuid.uuid4())
    
    if enable_stream:
        async def event_generator():
            async for update in service.execute_task_stream(task_id, thread_id):
                yield f"data: {json.dumps(update, ensure_ascii=False)}\n\n"
        
        return StreamingResponse(
            event_generator(),
            media_type="text/event-stream"
        )
    else:
        result = await service.execute_task(task_id, thread_id)
        return {"task_id": task_id, "result": result}


@router.get("/tools")
async def list_available_tools(
    service: AgentService = Depends(get_agent_service)
):
    """获取可用工具列表"""
    return await service.list_tools()
```

### 7.3 记忆API (api/v1/memory.py)

```python
# backend/app/api/v1/memory.py
"""
记忆管理API路由
"""
from fastapi import APIRouter, Depends, HTTPException
from typing import Optional

from app.schemas.memory import (
    MemoryStoreRequest, MemoryRetrieveRequest,
    MemoryResponse, MemoryUpgradeRequest
)
from app.services.memory_service import MemoryService
from app.api.dependencies import get_memory_service


router = APIRouter()


@router.post("/retrieve", response_model=list[MemoryResponse])
async def retrieve_memories(
    request: MemoryRetrieveRequest,
    service: MemoryService = Depends(get_memory_service)
):
    """检索记忆"""
    return await service.retrieve(
        thread_id=request.thread_id,
        query=request.query,
        memory_type=request.memory_type,
        limit=request.limit
    )


@router.post("/store", response_model=MemoryResponse)
async def store_memory(
    request: MemoryStoreRequest,
    service: MemoryService = Depends(get_memory_service)
):
    """存储记忆"""
    return await service.store(
        thread_id=request.thread_id,
        content=request.content,
        memory_type=request.memory_type,
        importance=request.importance,
        metadata=request.metadata
    )


@router.post("/upgrade")
async def upgrade_memory(
    request: MemoryUpgradeRequest,
    service: MemoryService = Depends(get_memory_service)
):
    """升级记忆"""
    await service.upgrade(
        memory_id=request.memory_id,
        target_type=request.target_type
    )
    return {"status": "upgraded"}


@router.delete("/clear")
async def clear_memories(
    thread_id: str,
    memory_type: Optional[str] = None,
    service: MemoryService = Depends(get_memory_service)
):
    """清除记忆"""
    await service.clear(thread_id, memory_type)
    return {"status": "cleared"}


@router.post("/consolidate")
async def consolidate_memories(
    thread_id: str,
    service: MemoryService = Depends(get_memory_service)
):
    """压缩短期记忆"""
    await service.consolidate(thread_id)
    return {"status": "consolidated"}
```

---

## 8. 依赖注入设计

### 8.1 依赖注入配置 (api/dependencies.py)

```python
# backend/app/api/dependencies.py
"""
依赖注入配置
"""
from functools import lru_cache
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession
import redis.asyncio as redis
from qdrant_client import QdrantClient

from app.core.config import settings
from app.core.database import get_db_session
from app.core.cache import get_redis_client
from app.core.vector_store import get_qdrant_client

from app.services.workflow_service import WorkflowService
from app.services.agent_service import AgentService
from app.services.knowledge_service import KnowledgeService
from app.services.memory_service import MemoryService

from app.domain.workflow.engine import WorkflowEngine
from app.domain.agents.engine import AgentEngine
from app.domain.knowledge.engine import KnowledgeEngine
from app.domain.memory.manager import MemoryManager
from app.domain.sse.manager import SSEManager


# 缓存依赖
@lru_cache()
def get_sse_manager() -> SSEManager:
    """获取SSE管理器（单例）"""
    return SSEManager()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """获取数据库会话"""
    async for session in get_db_session():
        yield session


async def get_redis() -> redis.Redis:
    """获取Redis客户端"""
    return await get_redis_client()


async def get_qdrant() -> QdrantClient:
    """获取Qdrant客户端"""
    return await get_qdrant_client()


async def get_workflow_service(
    db: AsyncSession = Depends(get_db),
    redis: redis.Redis = Depends(get_redis),
    sse_manager: SSEManager = Depends(get_sse_manager)
) -> WorkflowService:
    """获取工作流服务"""
    engine = WorkflowEngine(
        checkpoint_manager=CheckpointManager(redis),
        sse_manager=sse_manager
    )
    return WorkflowService(db, engine)


async def get_agent_service(
    db: AsyncSession = Depends(get_db),
    sse_manager: SSEManager = Depends(get_sse_manager)
) -> AgentService:
    """获取Agent服务"""
    engine = AgentEngine(
        selector=ModeSelector(),
        registry=AgentRegistry(),
        sse_manager=sse_manager
    )
    return AgentService(db, engine)


async def get_memory_service(
    db: AsyncSession = Depends(get_db),
    redis: redis.Redis = Depends(get_redis),
    qdrant: QdrantClient = Depends(get_qdrant)
) -> MemoryService:
    """获取记忆服务"""
    manager = MemoryManager(
        short_term=ShortTermMemory(redis),
        medium_term=MediumTermMemory(db),
        long_term=LongTermMemory(qdrant),
        embedding=EmbeddingService()
    )
    return MemoryService(manager)


async def get_knowledge_service(
    db: AsyncSession = Depends(get_db),
    qdrant: QdrantClient = Depends(get_qdrant)
) -> KnowledgeService:
    """获取知识服务"""
    engine = KnowledgeEngine(
        parser=DocumentParser(),
        chunker=DocumentChunker(),
        indexer=IndexBuilder(qdrant)
    )
    return KnowledgeService(db, engine)
```

---

## 9. 测试代码结构

### 9.1 测试配置 (tests/conftest.py)

```python
# backend/tests/conftest.py
"""
测试配置
"""
import pytest
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
import redis.asyncio as redis

from app.models.base import Base
from app.core.config import settings


@pytest.fixture(scope="session")
def event_loop():
    """事件循环"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def db_engine():
    """数据库引擎"""
    engine = create_async_engine(
        "postgresql+asyncpg://test:test@localhost:5432/test_db",
        echo=True
    )
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    yield engine
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    
    await engine.dispose()


@pytest.fixture
async def db_session(db_engine):
    """数据库会话"""
    async_session = sessionmaker(
        db_engine, class_=AsyncSession, expire_on_commit=False
    )
    
    async with async_session() as session:
        yield session


@pytest.fixture
async def redis_client():
    """Redis客户端"""
    client = redis.from_url("redis://localhost:6379/1")
    yield client
    await client.flushdb()
    await client.close()


@pytest.fixture
def sse_manager():
    """SSE管理器"""
    from app.domain.sse.manager import SSEManager
    return SSEManager()
```

### 9.2 工作流单元测试 (tests/unit/workflow/test_engine.py)

```python
# backend/tests/unit/workflow/test_engine.py
"""
工作流引擎单元测试
"""
import pytest
from app.domain.workflow.engine import WorkflowEngine
from app.models.workflow import WorkflowDefinition, WorkflowNode, WorkflowEdge


@pytest.mark.asyncio
async def test_register_workflow(sse_manager):
    """测试注册工作流"""
    engine = WorkflowEngine(
        compiler=WorkflowCompiler(),
        checkpoint_manager=CheckpointManager(redis_client),
        sse_manager=sse_manager
    )
    
    workflow_def = WorkflowDefinition(
        id="test_wf",
        name="测试工作流",
        nodes=[
            WorkflowNode(id="start", type="start"),
            WorkflowNode(id="end", type="end")
        ],
        edges=[
            WorkflowEdge(source="start", target="end")
        ],
        entry_point="start"
    )
    
    workflow_id = await engine.register_workflow(workflow_def)
    
    assert workflow_id == "test_wf"
    assert "test_wf" in engine._workflows


@pytest.mark.asyncio
async def test_execute_workflow(sse_manager, redis_client):
    """测试执行工作流"""
    engine = WorkflowEngine(
        compiler=WorkflowCompiler(),
        checkpoint_manager=CheckpointManager(redis_client),
        sse_manager=sse_manager
    )
    
    # 注册工作流
    workflow_def = create_test_workflow()
    await engine.register_workflow(workflow_def)
    
    # 执行
    result = await engine.execute_workflow(
        workflow_id="test_wf",
        initial_state={"input": "test"},
        enable_stream=False
    )
    
    assert result is not None
```

---

## 附录

### A. 文件命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 模型文件 | 小写，下划线分隔 | `workflow.py` |
| 服务文件 | 小写，下划线分隔，带_service | `workflow_service.py` |
| API文件 | 小写，下划线分隔 | `workflows.py` |
| Schema文件 | 小写，下划线分隔 | `workflow.py` |
| 测试文件 | test_前缀 | `test_engine.py` |
| 配置文件 | 小写 | `config.py` |

### B. 类命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 模型类 | 大驼峰，无后缀 | `Workflow` |
| 服务类 | 大驼峰，Service后缀 | `WorkflowService` |
| Engine类 | 大驼峰，Engine后缀 | `WorkflowEngine` |
| Manager类 | 大驼峰，Manager后缀 | `MemoryManager` |
| Schema类 | 大驼峰，Request/Response后缀 | `WorkflowCreateRequest` |

### C. 函数命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| API路由 | 小驼峰 | `create_workflow` |
| 服务方法 | 小驼峰 | `get_workflow` |
| 私有方法 | 下划线前缀 | `_validate_workflow` |
| 异步方法 | async前缀 | `async def execute` |

---

**文档结束**

---

**维护记录**
| 版本 | 日期 | 修改人 | 描述 |
|------|------|--------|------|
| v1.0 | 2026-06-06 | AI Assistant | 初始版本 |