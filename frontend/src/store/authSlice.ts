import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { UserDTO, AuthResponse } from "../types/index";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

interface AuthState {
  user: UserDTO | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem("token"),
  loading: false,
  error: null,
};

export const register = createAsyncThunk<AuthResponse, { email: string; password: string }>(
  "auth/register",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post<{ success: boolean; data: AuthResponse }>(
        `${API_URL}/auth/register`,
        { email, password }
      );
      if (response.data.data) {
        localStorage.setItem("token", response.data.data.token);
        return response.data.data;
      }
      throw new Error("No data in response");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Registration failed");
    }
  }
);

export const login = createAsyncThunk<AuthResponse, { email: string; password: string }>(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post<{ success: boolean; data: AuthResponse }>(
        `${API_URL}/auth/login`,
        { email, password }
      );
      if (response.data.data) {
        localStorage.setItem("token", response.data.data.token);
        return response.data.data;
      }
      throw new Error("No data in response");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Login failed");
    }
  }
);

export const getMe = createAsyncThunk<UserDTO, string>(
  "auth/getMe",
  async (token, { rejectWithValue }) => {
    try {
      const response = await axios.get<{ success: boolean; data: UserDTO }>(
        `${API_URL}/auth/me`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      return rejectWithValue(err.response?.data?.error || "Failed to fetch user");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(getMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(getMe.rejected, (state) => {
        state.loading = false;
        state.token = null;
        localStorage.removeItem("token");
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
