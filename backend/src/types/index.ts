// Auth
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

// Board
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

// Column
export interface CreateColumnRequest {
  name: string;
  boardId: string;
  order: number;
}

export interface ColumnDTO {
  id: string;
  name: string;
  order: number;
  boardId: string;
}

// Task
export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority?: string;
  label?: string;
  estimateHours?: number;
  boardId: string;
  columnId: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: string;
  label?: string;
  estimateHours?: number;
  columnId?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export interface TaskDTO {
  id: string;
  title: string;
  description?: string;
  priority: string;
  label: string;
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

// Metrics
export interface MetricsDTO {
  velocity: number;
  avgCycleTime: number;
}

// API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// JWT Payload
export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
