// Frontend types - must match backend types

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserDTO;
}

export interface UserDTO {
  id: string;
  email: string;
  githubId?: string;
}

export interface CreateBoardRequest {
  name: string;
  githubRepo?: string;
}

export interface UpdateBoardRequest {
  name?: string;
  githubRepo?: string;
}

export interface BoardDTO {
  id: string;
  name: string;
  githubRepo?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  columns?: ColumnDTO[];
  tasks?: TaskDTO[];
}

export interface ColumnDTO {
  id: string;
  name: string;
  order: number;
  boardId: string;
}

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type Label = "FEATURE" | "BUG" | "CHORE";

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: Priority;
  label?: Label;
  estimateHours?: number;
  boardId: string;
  columnId: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: Priority;
  label?: Label;
  estimateHours?: number;
  boardId?: string;
  columnId?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export interface TaskDTO {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  label: Label;
  estimateHours?: number;
  githubIssueId?: number;
  columnId: string;
  boardId: string;
  startedAt?: Date;
  completedAt?: Date;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MetricsDTO {
  velocity: number;
  avgCycleTime: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
