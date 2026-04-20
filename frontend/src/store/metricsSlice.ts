import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

interface MetricsData {
  velocity: number;
  avgCycleTime: number;
  throughput: Record<string, number>;
  history: any[];
}

interface MetricsState {
  data: MetricsData | null;
  loading: boolean;
  error: string | null;
}

const initialState: MetricsState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchMetrics = createAsyncThunk(
  "metrics/fetchMetrics",
  async ({ boardId, token }: { boardId: string; token: string | null }, { rejectWithValue }) => {
    try {
      if (!token) throw new Error("No token");
      const response = await axios.get<{ success: boolean; data: MetricsData }>(
        `${API_URL}/boards/${boardId}/metrics`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.error || "Failed to fetch metrics");
    }
  }
);

const metricsSlice = createSlice({
  name: "metrics",
  initialState,
  reducers: {
    clearMetrics: (state) => {
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMetrics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMetrics.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchMetrics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearMetrics } = metricsSlice.actions;
export default metricsSlice.reducer;
