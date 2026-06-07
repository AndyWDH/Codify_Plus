import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { workflowApi } from '../../api/workflows';
import type { WorkflowDefinition, WorkflowExecution, WorkflowCreateRequest } from '../../types/workflow';

interface WorkflowState {
  workflows: WorkflowDefinition[];
  currentWorkflow: WorkflowDefinition | null;
  executions: WorkflowExecution[];
  isLoading: boolean;
  error: string | null;
}

const initialState: WorkflowState = {
  workflows: [],
  currentWorkflow: null,
  executions: [],
  isLoading: false,
  error: null,
};

export const fetchWorkflows = createAsyncThunk('workflow/fetch', async () => {
  const response = await workflowApi.list();
  return response;
});

export const fetchWorkflow = createAsyncThunk('workflow/get', async (id: string) => {
  const response = await workflowApi.get(id);
  return response;
});

export const createWorkflow = createAsyncThunk('workflow/create', async (data: WorkflowCreateRequest) => {
  const response = await workflowApi.create(data);
  return response;
});

export const updateWorkflow = createAsyncThunk('workflow/update', async ({ id, data }: { id: string; data: Partial<WorkflowCreateRequest> }) => {
  const response = await workflowApi.update(id, data);
  return response;
});

export const deleteWorkflow = createAsyncThunk('workflow/delete', async (id: string) => {
  await workflowApi.delete(id);
  return id;
});

export const executeWorkflow = createAsyncThunk('workflow/execute', async ({ id, data }: { id: string; data: { initialState?: Record<string, any>; enableStream?: boolean } }) => {
  const response = await workflowApi.execute(id, data);
  return response;
});

export const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkflows.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchWorkflows.fulfilled, (state, action: PayloadAction<WorkflowDefinition[]>) => {
        state.isLoading = false;
        state.workflows = action.payload;
      })
      .addCase(fetchWorkflows.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || '获取工作流失败';
      })
      .addCase(fetchWorkflow.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchWorkflow.fulfilled, (state, action: PayloadAction<WorkflowDefinition>) => {
        state.isLoading = false;
        state.currentWorkflow = action.payload;
      })
      .addCase(createWorkflow.fulfilled, (state, action: PayloadAction<WorkflowDefinition>) => {
        state.workflows.push(action.payload);
      })
      .addCase(updateWorkflow.fulfilled, (state, action: PayloadAction<WorkflowDefinition>) => {
        const index = state.workflows.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.workflows[index] = action.payload;
        }
        if (state.currentWorkflow?.id === action.payload.id) {
          state.currentWorkflow = action.payload;
        }
      })
      .addCase(deleteWorkflow.fulfilled, (state, action: PayloadAction<string>) => {
        state.workflows = state.workflows.filter(w => w.id !== action.payload);
        if (state.currentWorkflow?.id === action.payload) {
          state.currentWorkflow = null;
        }
      });
  },
});

export const { clearError } = workflowSlice.actions;
export default workflowSlice.reducer;