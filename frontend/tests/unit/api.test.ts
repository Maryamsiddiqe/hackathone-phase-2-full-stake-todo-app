import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { taskService } from '@/services/taskService'
import apiClient from '@/lib/api'

// Mock the API client
vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  }
}))

describe('Task Service', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('getTasks', () => {
    it('should fetch tasks for a user', async () => {
      const mockResponse = {
        tasks: [{ id: 1, title: 'Test Task', completed: false, user_id: 1 }],
        total: 1,
        offset: 0,
        limit: 10
      }

      vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockResponse })

      const result = await taskService.getTasks(1)

      expect(apiClient.get).toHaveBeenCalledWith('/api/users/1/tasks', {})
      expect(result).toEqual(mockResponse)
    })

    it('should fetch tasks with parameters', async () => {
      const mockResponse = {
        tasks: [],
        total: 0,
        offset: 0,
        limit: 10
      }
      const params = { completed: true, limit: 5 }

      vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockResponse })

      const result = await taskService.getTasks(1, params)

      expect(apiClient.get).toHaveBeenCalledWith('/api/users/1/tasks', { params })
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getTaskById', () => {
    it('should fetch a specific task by ID', async () => {
      const mockTask = { id: 1, title: 'Test Task', completed: false, user_id: 1 }

      vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockTask })

      const result = await taskService.getTaskById(1, 1)

      expect(apiClient.get).toHaveBeenCalledWith('/api/users/1/tasks/1')
      expect(result).toEqual(mockTask)
    })
  })

  describe('createTask', () => {
    it('should create a new task', async () => {
      const taskData = { title: 'New Task', description: 'Task description' }
      const expectedTask = { id: 1, ...taskData, completed: false, user_id: 1 }

      vi.mocked(apiClient.post).mockResolvedValueOnce({ data: expectedTask })

      const result = await taskService.createTask(1, taskData)

      expect(apiClient.post).toHaveBeenCalledWith('/api/users/1/tasks', {
        ...taskData,
        user_id: 1
      })
      expect(result).toEqual(expectedTask)
    })
  })

  describe('updateTask', () => {
    it('should update an existing task', async () => {
      const taskData = { title: 'Updated Task' }
      const expectedTask = { id: 1, title: 'Updated Task', completed: false, user_id: 1 }

      vi.mocked(apiClient.put).mockResolvedValueOnce({ data: expectedTask })

      const result = await taskService.updateTask(1, 1, taskData)

      expect(apiClient.put).toHaveBeenCalledWith('/api/users/1/tasks/1', taskData)
      expect(result).toEqual(expectedTask)
    })
  })

  describe('toggleTaskCompletion', () => {
    it('should toggle task completion status', async () => {
      const expectedTask = { id: 1, title: 'Test Task', completed: true, user_id: 1 }

      vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: expectedTask })

      const result = await taskService.toggleTaskCompletion(1, 1, true)

      expect(apiClient.patch).toHaveBeenCalledWith('/api/users/1/tasks/1/complete', { completed: true })
      expect(result).toEqual(expectedTask)
    })
  })

  describe('deleteTask', () => {
    it('should delete a task', async () => {
      vi.mocked(apiClient.delete).mockResolvedValueOnce({})

      await taskService.deleteTask(1, 1)

      expect(apiClient.delete).toHaveBeenCalledWith('/api/users/1/tasks/1')
    })
  })
})