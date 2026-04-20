import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice.ts";
import tasksReducer from "./tasksSlice.ts";
import metricsReducer from "./metricsSlice.ts";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: tasksReducer,
    metrics: metricsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
