import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { User, Task } from './types';

// Create axios instance with base configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem('token'); // Or sessionStorage
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access (e.g., redirect to login)
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// Authentication service
interface LoginResponse {
  token: string;
  user: User;
}

interface SignupResponse {
  token: string;
  user: User;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post('/auth/login', {
      email,
      password,
    });
    const { access_token, user_id, email: userEmail, name } = response.data;

    // Create user object from response
    const user = { id: user_id, email: userEmail, name };

    // Store token and user data
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token: access_token, user };
  },

  async signup(name: string, email: string, password: string): Promise<SignupResponse> {
    const response = await apiClient.post('/auth/signup', {
      name,
      email,
      password,
    });
    const { access_token, user_id, email: userEmail, name: userName } = response.data;

    // Create user object from response
    const user = { id: user_id, email: userEmail, name: userName };

    // Store token and user data
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token: access_token, user };
  },

  async logout(): Promise<void> {
    // Clear authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  setToken(token: string): void {
    localStorage.setItem('token', token);
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};

// Task service
interface GetTasksParams {
  completed?: boolean;
  limit?: number;
  offset?: number;
}

interface GetTasksResponse {
  tasks: Task[];
  total: number;
  offset: number;
  limit: number;
}

export const taskService = {
  async getTasks(userId: number, params?: GetTasksParams): Promise<GetTasksResponse> {
    const response = await apiClient.get(`/api/users/${userId}/tasks`, { params });
    return response.data;
  },

  async getTaskById(userId: number, taskId: number): Promise<Task> {
    const response = await apiClient.get(`/api/users/${userId}/tasks/${taskId}`);
    return response.data;
  },

  async createTask(userId: number, taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.post(`/api/users/${userId}/tasks`, {
      ...taskData,
      user_id: userId
    });
    return response.data;
  },

  async updateTask(userId: number, taskId: number, taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.put(`/api/users/${userId}/tasks/${taskId}`, taskData);
    return response.data;
  },

  async toggleTaskCompletion(userId: number, taskId: number, completed: boolean): Promise<Task> {
    const response = await apiClient.patch(`/api/users/${userId}/tasks/${taskId}/complete`, { completed });
    return response.data;
  },

  async deleteTask(userId: number, taskId: number): Promise<void> {
    await apiClient.delete(`/api/users/${userId}/tasks/${taskId}`);
  },
};