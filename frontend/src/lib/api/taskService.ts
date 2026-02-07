import apiClient from './apiClient';
import { Task } from '../types';

export const taskService = {
  /**
   * Get all tasks for a specific user
   */
  async getTasks(userId: number, params?: { completed?: boolean; limit?: number; offset?: number }) {
    const response = await apiClient.get(`/api/users/${userId}/tasks`, { params });
    return response.data;
  },

  /**
   * Get a specific task by ID for a user
   */
  async getTaskById(userId: number, taskId: number) {
    const response = await apiClient.get(`/api/users/${userId}/tasks/${taskId}`);
    return response.data as Task;
  },

  /**
   * Create a new task for a user
   */
  async createTask(userId: number, taskData: Partial<Task>) {
    const response = await apiClient.post(`/api/users/${userId}/tasks`, {
      ...taskData,
      user_id: userId
    });
    return response.data as Task;
  },

  /**
   * Update a specific task for a user
   */
  async updateTask(userId: number, taskId: number, taskData: Partial<Task>) {
    const response = await apiClient.put(`/api/users/${userId}/tasks/${taskId}`, taskData);
    return response.data as Task;
  },

  /**
   * Toggle the completion status of a task
   */
  async toggleTaskCompletion(userId: number, taskId: number, completed: boolean) {
    const response = await apiClient.patch(`/api/users/${userId}/tasks/${taskId}/complete`, { completed });
    return response.data as Task;
  },

  /**
   * Delete a specific task for a user
   */
  async deleteTask(userId: number, taskId: number) {
    const response = await apiClient.delete(`/api/users/${userId}/tasks/${taskId}`);
    return response.data;
  }
};