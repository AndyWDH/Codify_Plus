# Codify Plus - 多优势融合智能体平台(持续完善...)

## 项目简介

Codify Plus 是一个融合了多个优秀 AI Agent 项目优势的综合性智能体平台，整合了以下项目的核心特性：

- **LangGraph** - 图结构化工作流建模、状态管理、持久化、人机协作
- **LlamaIndex** - RAG架构、多源数据连接器、混合检索、文档解析
- **AutoGPT** - 自主任务分解、工具协作、混合记忆系统、自我反思
- **CrewAI** - 角色-任务-团队架构、预定义流程、固定责任边界
- **AutoGen** - 对话驱动协作、动态角色调整、群聊模式
- **Dify** - 一站式平台、可视化部署、监控、多模型兼容

## 项目架构

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      前端 (React + Vite)                      │
│  ┌─────────┬─────────┬─────────┬─────────┬─────────┬──────┐ │
│  │ 工作流  │ 智能体  │ 知识库  │ 记忆系统│  设置   │ 首页 │ │
│  └─────────┴─────────┴─────────┴─────────┴─────────┴──────┘ │
└───────────────────────────┬─────────────────────────────────┘
                            │ RESTful API / SSE
┌───────────────────────────┴─────────────────────────────────┐
│                    后端 (FastAPI + Async)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    API Gateway                        │   │
│  │  ┌────────┬────────┬────────┬────────┬────────┬───┐  │   │
│  │  │Workflow│ Agent  │Knowledge│ Memory │  SSE   │Auth│  │   │
│  │  └────────┴────────┴────────┴────────┴────────┴───┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   Service Layer                       │   │
│  │  ┌────────────┬────────────┬────────────┬─────────┐  │   │
│  │  │WorkflowSvc │ AgentSvc   │KnowledgeSvc│MemorySvc│  │   │
│  │  └────────────┴────────────┴────────────┴─────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   Domain Layer                        │   │
│  │  ┌──────────┬──────────┬──────────┬──────────────┐  │   │
│  │  │ Workflow │  Agent   │ Knowledge│    Memory    │  │   │
│  │  │  Engine  │ Engine   │  Manager │    Manager   │  │   │
│  │  └──────────┴──────────┴──────────┴──────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                      数据存储层                               │
│  ┌──────────┬──────────┬──────────┬──────────────────────┐ │
│  │ PostgreSQL│  Redis   │  Qdrant  │    SQLite(测试)      │ │
│  │ (中期记忆)│ (短期记忆)│(长期记忆)│                      │ │
│  └──────────┴──────────┴──────────┴──────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 目录结构

```
Codify_Plus/
├── backend/                    # 后端项目
│   ├── app/
│   │   ├── api/v1/            # API路由
│   │   │   ├── workflows.py   # 工作流API
│   │   │   ├── agents.py      # Agent API
│   │   │   ├── memory.py      # 记忆系统API
│   │   │   ├── knowledge.py   # 知识库API
│   │   │   ├── sse.py         # SSE流式API
│   │   │   ├── auth.py        # 认证API
│   │   │   └── health.py      # 健康检查
│   │   │
│   │   ├── core/              # 核心配置
│   │   │   ├── config.py      # 配置管理
│   │   │   ├── database.py    # 数据库连接
│   │   │   ├── cache.py       # Redis缓存
│   │   │   └── vector_store.py# 向量存储
│   │   │
│   │   ├── domain/            # 领域逻辑
│   │   │   ├── memory/        # 记忆系统
│   │   │   │   ├── manager.py # 记忆管理器
│   │   │   │   ├── short_term.py   # 短期记忆(Redis)
│   │   │   │   ├── medium_term.py  # 中期记忆(PostgreSQL)
│   │   │   │   ├── long_term.py    # 长期记忆(Qdrant)
│   │   │   │   └── embedding.py    # 嵌入服务
│   │   │   └── sse/           # SSE系统
│   │   │       ├── manager.py # SSE管理器
│   │   │       └── heartbeat.py    # 心跳检测
│   │   │
│   │   ├── models/            # ORM模型
│   │   │   ├── base.py        # 模型基类
│   │   │   ├── workflow.py    # 工作流模型
│   │   │   ├── agent.py       # Agent模型
│   │   │   ├── memory.py      # 记忆模型
│   │   │   ├── user.py        # 用户模型
│   │   │   └── knowledge.py   # 知识模型
│   │   │
│   │   ├── schemas/           # Pydantic Schema
│   │   │   ├── workflow.py    # 工作流Schema
│   │   │   ├── agent.py       # Agent Schema
│   │   │   ├── memory.py      # 记忆Schema
│   │   │   ├── auth.py        # 认证Schema
│   │   │   ├── sse.py         # SSE Schema
│   │   │   └── common.py      # 公共Schema
│   │   │
│   │   ├── services/          # 业务服务
│   │   │   ├── workflow_service.py
│   │   │   ├── agent_service.py
│   │   │   └── memory_service.py
│   │   │
│   │   └── main.py            # 应用入口
│   │
│   ├── requirements.txt       # Python依赖
│   └── .env.example          # 环境变量示例
│
├── frontend/                  # 前端项目
│   ├── src/
│   │   ├── api/              # API客户端
│   │   │   ├── client.ts     # HTTP客户端封装
│   │   │   ├── workflows.ts  # 工作流API
│   │   │   ├── agents.ts     # Agent API
│   │   │   ├── knowledge.ts  # 知识库API
│   │   │   ├── memory.ts     # 记忆系统API
│   │   │   └── auth.ts       # 认证API
│   │   │
│   │   ├── components/       # 组件库
│   │   │   ├── layout/       # 布局组件
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── MainLayout.tsx
│   │   │   ├── workflow/     # 工作流组件
│   │   │   ├── agent/        # Agent组件
│   │   │   ├── knowledge/    # 知识库组件
│   │   │   ├── memory/       # 记忆系统组件
│   │   │   └── sse/          # SSE组件
│   │   │
│   │   ├── pages/            # 页面层
│   │   │   ├── Login.tsx     # 登录页
│   │   │   ├── Home.tsx      # 首页仪表盘
│   │   │   ├── Workflows.tsx # 工作流管理
│   │   │   ├── Agents.tsx    # 智能体管理
│   │   │   ├── Knowledge.tsx # 知识库
│   │   │   ├── Memory.tsx    # 记忆系统
│   │   │   ├── Settings.tsx  # 设置页
│   │   │   └── NotFound.tsx  # 404页面
│   │   │
│   │   ├── hooks/            # 自定义Hooks
│   │   │   ├── useAuth.ts    # 认证Hook
│   │   │   └── useSSE.ts     # SSE连接Hook
│   │   │
│   │   ├── store/            # Redux状态管理
│   │   │   ├── slices/       # Redux Slices
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── workflowSlice.ts
│   │   │   │   └── agentSlice.ts
│   │   │   └── index.ts      # Store配置
│   │   │
│   │   ├── services/         # 服务层
│   │   │   ├── sseService.ts # SSE服务
│   │   │   └── storageService.ts # 本地存储
│   │   │
│   │   ├── types/            # TypeScript类型定义
│   │   │   ├── workflow.ts
│   │   │   ├── agent.ts
│   │   │   ├── memory.ts
│   │   │   ├── knowledge.ts
│   │   │   ├── sse.ts
│   │   │   └── auth.ts
│   │   │
│   │   ├── styles/           # 样式文件
│   │   │   └── global.css    # 全局样式
│   │   │
│   │   ├── App.tsx           # 应用根组件
│   │   └── main.tsx          # 应用入口
│   │
│   ├── index.html            # HTML模板
│   ├── package.json          # 依赖配置
│   ├── tsconfig.json         # TypeScript配置
│   ├── vite.config.ts        # Vite配置
│   └── .env.example          # 环境变量示例
│
├── PERFECT_AGENT_SCHEME.md   # 完美智能体平台设计方案
├── MODULE_DESIGN_SPEC.md     # 模块功能设计文档
├── CODE_STRUCTURE_SPEC.md    # 代码结构设计文档
└── README.md                 # 项目说明文档
```

## 主要功能

### 1. 工作流引擎 (Workflow Engine)

基于 LangGraph 的图结构化工作流建模：

- **节点类型**: LLM节点、工具节点、人工节点、条件节点、开始/结束节点
- **状态管理**: 支持工作流执行状态的持久化和恢复
- **检查点机制**: 支持工作流暂停、恢复、回滚
- **人机协作**: 支持人工介入和审批流程

### 2. 智能体系统 (Agent System)

融合 CrewAI、AutoGen、AutoGPT 的多模式协作：

- **协作模式**:
  - CrewAI模式: 角色-任务-团队架构，适合固定流程
  - AutoGen模式: 对话驱动协作，动态角色调整
  - AutoGPT模式: 完全自主，自我反思和任务分解
- **角色管理**: 定义Agent角色、目标、背景故事、工具权限
- **任务执行**: 支持并行/串行任务执行，实时状态监控

### 3. 知识库系统 (Knowledge Management)

基于 LlamaIndex 的 RAG 架构：

- **多源数据**: 支持文件、网页、数据库、API等多种数据源
- **文档处理**: 自动分块、解析、索引构建
- **混合检索**: 向量检索 + 关键词检索 + 重排序
- **RAG问答**: 基于知识库的智能问答，支持引用溯源

### 4. 记忆系统 (Memory System)

三级记忆架构，自动升级机制：

- **短期记忆 (Redis)**:
  - TTL: 30分钟
  - 存储当前对话上下文
  - 高速读写，支持实时更新
- **中期记忆 (PostgreSQL)**:
  - TTL: 7天
  - 存储重要对话摘要
  - 支持结构化查询
- **长期记忆 (Qdrant)**:
  - 持久化存储
  - 向量化存储，支持语义检索
  - 存储高重要性记忆
- **自动升级机制**: 根据重要性评分自动升级记忆层级

### 5. SSE流式通信 (Server-Sent Events)

实时消息推送系统：

- **Token级流式**: LLM响应Token级实时推送
- **事件订阅**: 支持多客户端订阅同一事件流
- **心跳检测**: 自动连接保活和断线重连
- **消息类型**: 工作流状态、Agent思考、LLM输出、记忆更新等

### 6. 认证系统 (Authentication)

JWT认证机制：

- **用户管理**: 注册、登录、权限管理
- **Token管理**: 自动刷新、过期处理
- **安全防护**: 密码加密、Token验证

## 技术栈

### 后端技术栈

| 技术         | 版本     | 用途     |
| ---------- | ------ | ------ |
| Python     | 3.11+  | 编程语言   |
| FastAPI    | 0.109+ | Web框架  |
| SQLAlchemy | 2.0+   | ORM框架  |
| Pydantic   | 2.5+   | 数据验证   |
| Redis      | 7.0+   | 短期记忆存储 |
| PostgreSQL | 15+    | 中期记忆存储 |
| Qdrant     | 1.7+   | 向量数据库  |
| JWT        | -      | 认证机制   |

### 前端技术栈

| 技术            | 版本    | 用途      |
| ------------- | ----- | ------- |
| React         | 18.2+ | UI框架    |
| TypeScript    | 5.3+  | 编程语言    |
| Vite          | 5.1+  | 构建工具    |
| Ant Design    | 5.15+ | UI组件库   |
| Redux Toolkit | 2.2+  | 状态管理    |
| Axios         | 1.6+  | HTTP客户端 |
| EventSource   | -     | SSE客户端  |

## 快速开始

### 环境要求

- Python 3.11+
- Node.js 18+
- Redis 7.0+ (可选，用于短期记忆)
- PostgreSQL 15+ (可选，用于中期记忆)
- Qdrant 1.7+ (可选，用于长期记忆)

### 后端启动

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
pip install -r requirements.txt

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等信息

# 4. 启动服务
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 前端启动

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置API地址

# 4. 启动开发服务器
npm run dev
```

### 访问地址

| 服务    | 地址                                    | 说明         |
| ----- | ------------------------------------- | ---------- |
| 前端首页  | <http://localhost:5173>               | React应用    |
| API文档 | <http://localhost:8000/api/docs>      | Swagger UI |
| API文档 | <http://localhost:8000/api/redoc>     | ReDoc      |
| 健康检查  | <http://localhost:8000/api/v1/health> | 服务状态       |

## API接口概览

### 认证接口

| 接口                      | 方法   | 说明     |
| ----------------------- | ---- | ------ |
| `/api/v1/auth/login`    | POST | 用户登录   |
| `/api/v1/auth/register` | POST | 用户注册   |
| `/api/v1/auth/logout`   | POST | 用户登出   |
| `/api/v1/auth/me`       | GET  | 获取当前用户 |

### 工作流接口

| 接口                               | 方法     | 说明      |
| -------------------------------- | ------ | ------- |
| `/api/v1/workflows`              | GET    | 获取工作流列表 |
| `/api/v1/workflows`              | POST   | 创建工作流   |
| `/api/v1/workflows/{id}`         | GET    | 获取工作流详情 |
| `/api/v1/workflows/{id}`         | PUT    | 更新工作流   |
| `/api/v1/workflows/{id}`         | DELETE | 删除工作流   |
| `/api/v1/workflows/{id}/execute` | POST   | 执行工作流   |

### Agent接口

| 接口                                  | 方法   | 说明     |
| ----------------------------------- | ---- | ------ |
| `/api/v1/agents/roles`              | GET  | 获取角色列表 |
| `/api/v1/agents/roles`              | POST | 创建角色   |
| `/api/v1/agents/tasks`              | GET  | 获取任务列表 |
| `/api/v1/agents/tasks`              | POST | 创建任务   |
| `/api/v1/agents/tasks/{id}/execute` | POST | 执行任务   |

### 记忆接口

| 接口                           | 方法   | 说明     |
| ---------------------------- | ---- | ------ |
| `/api/v1/memory/store`       | POST | 存储记忆   |
| `/api/v1/memory/retrieve`    | POST | 检索记忆   |
| `/api/v1/memory/upgrade`     | POST | 升级记忆层级 |
| `/api/v1/memory/consolidate` | POST | 整合记忆   |

### 知识库接口

| 接口                            | 方法   | 说明     |
| ----------------------------- | ---- | ------ |
| `/api/v1/knowledge/documents` | GET  | 获取文档列表 |
| `/api/v1/knowledge/documents` | POST | 上传文档   |
| `/api/v1/knowledge/query`     | POST | 查询知识库  |
| `/api/v1/knowledge/qa`        | POST | RAG问答  |

### SSE接口

| 接口                                | 方法  | 说明    |
| --------------------------------- | --- | ----- |
| `/api/v1/sse/connect/{thread_id}` | GET | SSE连接 |

## 配置说明

### 后端配置 (backend/.env)

```env
# 应用配置
APP_NAME=Codify Plus
DEBUG=true

# 数据库配置 (生产环境使用PostgreSQL)
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/codify_plus
# 测试环境可使用SQLite
# DATABASE_URL=sqlite+aiosqlite:///./test.db

# Redis配置
REDIS_URL=redis://localhost:6379/0

# Qdrant配置
QDRANT_URL=http://localhost:6333

# JWT配置
SECRET_KEY=your_secret_key_here
ACCESS_TOKEN_EXPIRE_MINUTES=30

# LLM配置
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4

# 记忆系统配置
SHORT_TERM_TTL=1800      # 短期记忆TTL(秒)
MEDIUM_TERM_TTL=604800   # 中期记忆TTL(秒)
MEMORY_IMPORTANCE_THRESHOLD=0.7  # 记忆升级阈值

# SSE配置
SSE_TIMEOUT=60           # SSE超时(秒)
SSE_HEARTBEAT=30         # SSE心跳间隔(秒)
```

### 前端配置 (frontend/.env)

```env
VITE_API_URL=http://localhost:8000
```

## 开发指南

### 后端开发

1. 所有API使用异步方式 (`async/await`)
2. 数据库操作使用 SQLAlchemy async session
3. 使用 Pydantic 进行数据验证
4. 遵循 RESTful API 设计规范

### 前端开发

1. 使用 TypeScript 进行类型安全开发
2. 使用 Redux Toolkit 进行状态管理
3. 使用 Ant Design 组件库
4. 使用 SSE 进行实时通信

## 项目文档

- **[PERFECT\_AGENT\_SCHEME.md](./PERFECT_AGENT_SCHEME.md)** - 完美智能体平台设计方案
- **[MODULE\_DESIGN\_SPEC.md](./MODULE_DESIGN_SPEC.md)** - 模块功能详细设计文档
- **[CODE\_STRUCTURE\_SPEC.md](./CODE_STRUCTURE_SPEC.md)** - 代码结构设计文档

## 许可证

MIT License

## 贡献指南

欢迎提交 Issue 和 Pull Request！

***

**Codify Plus** - 融合多优势，构建完美智能体平台 🚀
