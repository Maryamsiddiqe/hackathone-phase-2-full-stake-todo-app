import apiClient from '@/lib/api'
import { Task } from '@/lib/types'

interface GetTasksParams {
  completed?: boolean
  limit?: number
  offset?: number
}

interface GetTasksResponse {
  tasks: Task[]
  total: number
  offset: number
  limit: number
}

export const taskService = {
  async getTasks(userId: number, params?: GetTasksParams): Promise<GetTasksResponse> {
    const response = await apiClient.get(`/api/users/${userId}/tasks`, { params })
    return response.data
  },

  async getTaskById(userId: number, taskId: number): Promise<Task> {
    const response = await apiClient.get(`/api/users/${userId}/tasks/${taskId}`)
    return response.data
  },

  async createTask(userId: number, taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.post(`/api/users/${userId}/tasks`, {
      ...taskData,
      user_id: userId
    })
    return response.data
  },

  async updateTask(userId: number, taskId: number, taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.put(`/api/users/${userId}/tasks/${taskId}`, taskData)
    return response.data
  },

  async toggleTaskCompletion(userId: number, taskId: number, completed: boolean): Promise<Task> {
    const response = await apiClient.patch(`/api/users/${userId}/tasks/${taskId}/complete`, { completed })
    return response.data
  },

  async deleteTask(userId: number, taskId: number): Promise<void> {
    await apiClient.delete(`/api/users/${userId}/tasks/${taskId}`)
  },
}