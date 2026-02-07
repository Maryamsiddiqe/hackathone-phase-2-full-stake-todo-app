import { describe, it, expect, vi, beforeEach } from 'vitest';
import { taskService } from '@/services/taskService';

// Mock the API client
vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('TaskService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getTasks', () => {
    it('should fetch tasks for a user with pagination', async () => {
      const mockResponse = {
        data: {
          tasks: [
            { id: 1, title: 'Test Task', completed: false, user_id: 1 },
            { id: 2, title: 'Another Task', completed: true, user_id: 1 },
          ],
          total: 2,
          offset: 0,
          limit: 50,
        },
      };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.get).mockResolvedValue(mockResponse);

      const result = await taskService.getTasks(1, { limit: 50, offset: 0 });

      expect(apiClient.default.get).toHaveBeenCalledWith('/api/users/1/tasks', {
        params: { limit: 50, offset: 0 },
      });

      expect(result).toEqual({
        tasks: [
          { id: 1, title: 'Test Task', completed: false, user_id: 1 },
          { id: 2, title: 'Another Task', completed: true, user_id: 1 },
        ],
        total: 2,
        offset: 0,
        limit: 50,
      });
    });
  });

  describe('getTaskById', () => {
    it('should fetch a specific task for a user', async () => {
      const mockTask = { id: 1, title: 'Test Task', completed: false, user_id: 1 };
      const mockResponse = { data: mockTask };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.get).mockResolvedValue(mockResponse);

      const result = await taskService.getTaskById(1, 1);

      expect(apiClient.default.get).toHaveBeenCalledWith('/api/users/1/tasks/1');
      expect(result).toEqual(mockTask);
    });
  });

  describe('createTask', () => {
    it('should create a new task for a user', async () => {
      const taskData = { title: 'New Task', description: 'Task description', completed: false };
      const createdTask = { id: 1, ...taskData, user_id: 1 };
      const mockResponse = { data: createdTask };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.post).mockResolvedValue(mockResponse);

      const result = await taskService.createTask(1, taskData);

      expect(apiClient.default.post).toHaveBeenCalledWith('/api/users/1/tasks', {
        ...taskData,
        user_id: 1,
      });

      expect(result).toEqual(createdTask);
    });
  });

  describe('updateTask', () => {
    it('should update a specific task for a user', async () => {
      const updateData = { title: 'Updated Task', completed: true };
      const updatedTask = { id: 1, title: 'Updated Task', completed: true, user_id: 1 };
      const mockResponse = { data: updatedTask };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.put).mockResolvedValue(mockResponse);

      const result = await taskService.updateTask(1, 1, updateData);

      expect(apiClient.default.put).toHaveBeenCalledWith('/api/users/1/tasks/1', updateData);
      expect(result).toEqual(updatedTask);
    });
  });

  describe('toggleTaskCompletion', () => {
    it('should toggle the completion status of a task', async () => {
      const updatedTask = { id: 1, title: 'Test Task', completed: true, user_id: 1 };
      const mockResponse = { data: updatedTask };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.patch).mockResolvedValue(mockResponse);

      const result = await taskService.toggleTaskCompletion(1, 1, true);

      expect(apiClient.default.patch).toHaveBeenCalledWith('/api/users/1/tasks/1/complete', {
        completed: true,
      });

      expect(result).toEqual(updatedTask);
    });
  });

  describe('deleteTask', () => {
    it('should delete a specific task for a user', async () => {
      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.delete).mockResolvedValue({});

      await taskService.deleteTask(1, 1);

      expect(apiClient.default.delete).toHaveBeenCalledWith('/api/users/1/tasks/1');
    });
  });
});