// User type representing the authenticated user
export interface User {
  id: number;
  email: string;
  username?: string;
  name?: string;
  created_at: string;
  updated_at: string;
}

// Task type representing a single task entity
export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id: number;
  created_at: string;
  updated_at: string;
}

// API Response types
export interface GetTasksResponse {
  tasks: Task[];
  total: number;
  offset: number;
  limit: number;
}

// Form data types
export interface LoginFormValues {
  email: string;
  password: string;
}

export interface SignupFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface TaskFormValues {
  title: string;
  description?: string;
  completed: boolean;
}