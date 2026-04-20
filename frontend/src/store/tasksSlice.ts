import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { BoardDTO, TaskDTO, CreateTaskRequest, UpdateTaskRequest } from "../types/index";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

interface TasksState {
  boards: BoardDTO[];
  selectedBoard: BoardDTO | null;
  tasks: TaskDTO[];
  loading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  boards: [],
  selectedBoard: null,
  tasks: [],
  loading: false,
  error: null,
};

const getAuthHeader = (token: string | null) => ({
  Authorization: `Bearer ${token}`,
});

export const fetchBoards = createAsyncThunk(
  "tasks/fetchBoards",
  async (token: string | null, { rejectWithValue }) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.get<{ success: boolean; data: BoardDTO[] }>(
        `${API_URL}/boards`,
        { headers: getAuthHeader(token) }
      );
      return response.data.data || [];
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to fetch boards");
    }
  }
);

export const createBoard = createAsyncThunk(
  "tasks/createBoard",
  async (
    { data, token }: { data: { name: string; githubRepo?: string }; token: string | null },
    { rejectWithValue }
  ) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.post<{ success: boolean; data: BoardDTO }>(
        `${API_URL}/boards`,
        data,
        { headers: getAuthHeader(token) }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to create board");
    }
  }
);

export const fetchBoard = createAsyncThunk(
  "tasks/fetchBoard",
  async ({ boardId, token }: { boardId: string; token: string | null }, { rejectWithValue }) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.get<{ success: boolean; data: BoardDTO }>(
        `${API_URL}/boards/${boardId}`,
        { headers: getAuthHeader(token) }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to fetch board");
    }
  }
);

export const createTask = createAsyncThunk(
  "tasks/createTask",
  async (
    { data, token }: { data: CreateTaskRequest; token: string | null },
    { rejectWithValue }
  ) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.post<{ success: boolean; data: TaskDTO }>(
        `${API_URL}/tasks`,
        data,
        { headers: getAuthHeader(token) }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to create task");
    }
  }
);

export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async (
    {
      taskId,
      data,
      token,
    }: { taskId: string; data: UpdateTaskRequest; token: string | null },
    { rejectWithValue }
  ) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.patch<{ success: boolean; data: TaskDTO }>(
        `${API_URL}/tasks/${taskId}`,
        data,
        { headers: getAuthHeader(token) }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to update task");
    }
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (
    { taskId, boardId, token }: { taskId: string; boardId: string; token: string | null },
    { rejectWithValue }
  ) => {
    try {
      if (!token) throw new Error("No token");
      await axios.delete(`${API_URL}/tasks/${taskId}`, {
        headers: getAuthHeader(token),
        data: { boardId },
      });
      return taskId;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to delete task");
    }
  }
);

export const syncBoard = createAsyncThunk(
  "tasks/syncBoard",
  async (
    { boardId, token }: { boardId: string; token: string | null },
    { rejectWithValue }
  ) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.post<{ success: boolean; data: { synced: number } }>(
        `${API_URL}/boards/${boardId}/sync`,
        {},
        { headers: getAuthHeader(token) }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to sync with GitHub");
    }
  }
);

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setSelectedBoard: (state, action) => {
      state.selectedBoard = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    optimisticUpdateTask: (state, action) => {
      const index = state.tasks.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.loading = false;
        state.boards = action.payload;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.boards.push(action.payload);
      })
      .addCase(fetchBoard.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBoard = action.payload;
        state.tasks = action.payload.tasks || [];
      })
      .addCase(fetchBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t.id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(syncBoard.pending, (state) => {
        state.loading = true;
      })
      .addCase(syncBoard.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(syncBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedBoard, clearError, optimisticUpdateTask } = tasksSlice.actions;
export default tasksSlice.reducer;
