import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { agentApi } from '../../api/agents';
import type { AgentRole, AgentTask, AgentRoleCreateRequest, AgentTaskCreateRequest } from '../../types/agent';

interface AgentState {
  roles: AgentRole[];
  tasks: AgentTask[];
  currentRole: AgentRole | null;
  currentTask: AgentTask | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AgentState = {
  roles: [],
  tasks: [],
  currentRole: null,
  currentTask: null,
  isLoading: false,
  error: null,
};

export const fetchRoles = createAsyncThunk('agent/fetchRoles', async () => {
  const response = await agentApi.listRoles();
  return response;
});

export const fetchRole = createAsyncThunk('agent/fetchRole', async (id: string) => {
  const response = await agentApi.getRole(id);
  return response;
});

export const createRole = createAsyncThunk('agent/createRole', async (data: AgentRoleCreateRequest) => {
  const response = await agentApi.createRole(data);
  return response;
});

export const updateRole = createAsyncThunk('agent/updateRole', async ({ id, data }: { id: string; data: Partial<AgentRoleCreateRequest> }) => {
  const response = await agentApi.updateRole(id, data);
  return response;
});

export const deleteRole = createAsyncThunk('agent/deleteRole', async (id: string) => {
  await agentApi.deleteRole(id);
  return id;
});

export const fetchTasks = createAsyncThunk('agent/fetchTasks', async () => {
  const response = await agentApi.listTasks();
  return response;
});

export const fetchTask = createAsyncThunk('agent/fetchTask', async (id: string) => {
  const response = await agentApi.getTask(id);
  return response;
});

export const createTask = createAsyncThunk('agent/createTask', async (data: AgentTaskCreateRequest) => {
  const response = await agentApi.createTask(data);
  return response;
});

export const executeTask = createAsyncThunk('agent/executeTask', async (id: string) => {
  const response = await agentApi.executeTask(id);
  return response;
});

export const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchRoles.fulfilled, (state, action: PayloadAction<AgentRole[]>) => {
        state.isLoading = false;
        state.roles = action.payload;
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取角色失败';
      })
      .addCase(createRole.fulfilled, (state, action: PayloadAction<AgentRole>) => {
        state.roles.push(action.payload);
      })
      .addCase(deleteRole.fulfilled, (state, action: PayloadAction<string>) => {
        state.roles = state.roles.filter(r => r.id !== action.payload);
      })
      .addCase(fetchTasks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<AgentTask[]>) => {
        state.isLoading = false;
        state.tasks = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action: PayloadAction<AgentTask>) => {
        state.tasks.push(action.payload);
      })
      .addCase(executeTask.fulfilled, (state, action: PayloadAction<AgentTask>) => {
        const index = state.tasks.findIndex(t => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask?.id === action.payload.id) {
          state.currentTask = action.payload;
        }
      });
  },
});

export const { clearError } = agentSlice.actions;
export default agentSlice.reducer;