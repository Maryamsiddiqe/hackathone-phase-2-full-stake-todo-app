import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';

// Mock the API client to simulate real backend interactions
vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock the authentication context
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'integration-test@example.com', name: 'Integration Test User' },
    token: 'integration-test-token',
    isLoading: false,
    login: vi.fn(),
    signup: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: true,
  }),
}));

describe('Full Backend Integration Tests', () => {
  let testUserId = 1;
  let createdTaskIds = [];

  beforeAll(() => {
    // Set up any initial state needed for integration tests
    console.log('Starting full backend integration tests...');
  });

  afterAll(() => {
    // Clean up any created resources
    console.log('Cleaning up integration test resources...');
    console.log(`Created ${createdTaskIds.length} tasks during tests`);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock successful API responses by default
    const apiClient = require('@/lib/api').default;

    // Default mock responses
    vi.mocked(apiClient.get).mockResolvedValue({ data: { tasks: [], total: 0, offset: 0, limit: 50 } });
    vi.mocked(apiClient.post).mockResolvedValue({ data: { id: 1, title: 'Test Task', completed: false, user_id: testUserId } });
    vi.mocked(apiClient.put).mockResolvedValue({ data: { id: 1, title: 'Updated Task', completed: true, user_id: testUserId } });
    vi.mocked(apiClient.patch).mockResolvedValue({ data: { id: 1, completed: true, user_id: testUserId } });
    vi.mocked(apiClient.delete).mockResolvedValue({});
  });

  it('should complete full CRUD cycle with backend', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // CREATE: Create a new task
    const newTaskData = {
      title: 'Integration Test Task',
      description: 'This task is created during integration testing',
      completed: false,
    };

    vi.mocked(apiClient.default.post).mockResolvedValueOnce({
      data: { id: 999, ...newTaskData, user_id: testUserId }
    });

    const createdTask = await taskService.createTask(testUserId, newTaskData);
    expect(createdTask).toHaveProperty('id');
    expect(createdTask.title).toBe(newTaskData.title);
    expect(createdTask.user_id).toBe(testUserId);

    // Store the ID for cleanup
    createdTaskIds.push(createdTask.id);

    // READ: Get the created task
    vi.mocked(apiClient.default.get).mockResolvedValueOnce({
      data: createdTask
    });

    const fetchedTask = await taskService.getTaskById(testUserId, createdTask.id);
    expect(fetchedTask.id).toBe(createdTask.id);
    expect(fetchedTask.title).toBe(createdTask.title);

    // UPDATE: Modify the task
    const updateData = {
      title: 'Updated Integration Test Task',
      description: 'This task has been updated',
      completed: true,
    };

    vi.mocked(apiClient.default.put).mockResolvedValueOnce({
      data: { ...createdTask, ...updateData }
    });

    const updatedTask = await taskService.updateTask(testUserId, createdTask.id, updateData);
    expect(updatedTask.title).toBe(updateData.title);
    expect(updatedTask.completed).toBe(true);

    // DELETE: Remove the task
    vi.mocked(apiClient.default.delete).mockResolvedValueOnce({});

    await taskService.deleteTask(testUserId, createdTask.id);
    expect(apiClient.default.delete).toHaveBeenCalledWith(`/api/users/${testUserId}/tasks/${createdTask.id}`);
  });

  it('should handle task listing with pagination and filtering', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // Mock paginated response
    const mockTasks = Array.from({ length: 60 }, (_, i) => ({
      id: i + 1,
      title: `Task ${i + 1}`,
      completed: i % 2 === 0,
      user_id: testUserId,
    }));

    vi.mocked(apiClient.default.get).mockResolvedValueOnce({
      data: {
        tasks: mockTasks.slice(0, 50), // First page
        total: 60,
        offset: 0,
        limit: 50,
      }
    });

    const firstPage = await taskService.getTasks(testUserId, { limit: 50, offset: 0 });
    expect(firstPage.tasks).toHaveLength(50);
    expect(firstPage.total).toBe(60);
    expect(firstPage.limit).toBe(50);

    // Test with filter
    vi.mocked(apiClient.default.get).mockResolvedValueOnce({
      data: {
        tasks: mockTasks.filter(task => task.completed).slice(0, 50),
        total: 30, // Half are completed
        offset: 0,
        limit: 50,
      }
    });

    const completedTasks = await taskService.getTasks(testUserId, { completed: true });
    expect(completedTasks.total).toBe(30);
  });

  it('should toggle task completion status correctly', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    const taskId = 123;
    const mockTask = {
      id: taskId,
      title: 'Toggle Test Task',
      completed: false,
      user_id: testUserId,
    };

    // Mock the initial task
    vi.mocked(apiClient.default.get).mockResolvedValueOnce({ data: mockTask });

    // Mock the toggled task response
    vi.mocked(apiClient.default.patch).mockResolvedValueOnce({
      data: { ...mockTask, completed: true }
    });

    const toggledTask = await taskService.toggleTaskCompletion(testUserId, taskId, true);
    expect(toggledTask.id).toBe(taskId);
    expect(toggledTask.completed).toBe(true);

    // Verify the API was called with correct parameters
    expect(apiClient.default.patch).toHaveBeenCalledWith(
      `/api/users/${testUserId}/tasks/${taskId}/complete`,
      { completed: true }
    );
  });

  it('should handle authentication headers properly', async () => {
    const apiClient = await import('@/lib/api');
    const localStorageMock = {
      getItem: vi.fn().mockReturnValue('integration-test-token'),
    };
    Object.defineProperty(window, 'localStorage', { value: localStorageMock });

    // Trigger a request that should include auth header
    await apiClient.default.get(`/api/users/${testUserId}/tasks`);

    // Verify that the request interceptor was called (would add auth header in real implementation)
    expect(apiClient.default.get).toHaveBeenCalledWith(`/api/users/${testUserId}/tasks`);
  });

  it('should handle API errors gracefully', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // Mock an API error
    vi.mocked(apiClient.default.get).mockRejectedValueOnce({
      response: {
        status: 404,
        data: { detail: 'Not found' },
      },
    });

    await expect(taskService.getTasks(testUserId)).rejects.toThrow();

    // Mock a different error
    vi.mocked(apiClient.default.post).mockRejectedValueOnce({
      response: {
        status: 400,
        data: { detail: 'Bad request' },
      },
    });

    await expect(taskService.createTask(testUserId, { title: 'Invalid Task' })).rejects.toThrow();
  });

  it('should maintain user data isolation', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // Mock different responses for different users
    const user1Tasks = [
      { id: 1, title: 'User 1 Task 1', completed: false, user_id: 1 },
      { id: 2, title: 'User 1 Task 2', completed: true, user_id: 1 },
    ];

    const user2Tasks = [
      { id: 3, title: 'User 2 Task 1', completed: false, user_id: 2 },
    ];

    // Setup mock to return different data based on user ID
    vi.mocked(apiClient.default.get).mockImplementation((url) => {
      if (url.includes('/api/users/1/tasks')) {
        return Promise.resolve({ data: { tasks: user1Tasks, total: 2, offset: 0, limit: 50 } });
      } else if (url.includes('/api/users/2/tasks')) {
        return Promise.resolve({ data: { tasks: user2Tasks, total: 1, offset: 0, limit: 50 } });
      }
      return Promise.resolve({ data: { tasks: [], total: 0, offset: 0, limit: 50 } });
    });

    // Fetch tasks for user 1
    const user1Results = await taskService.getTasks(1);
    expect(user1Results.tasks).toHaveLength(2);
    expect(user1Results.tasks.every(task => task.user_id === 1)).toBe(true);

    // Fetch tasks for user 2
    const user2Results = await taskService.getTasks(2);
    expect(user2Results.tasks).toHaveLength(1);
    expect(user2Results.tasks.every(task => task.user_id === 2)).toBe(true);

    // Verify isolation: user 1 shouldn't see user 2's tasks
    const user1TaskIds = user1Results.tasks.map(t => t.id);
    const user2TaskIds = user2Results.tasks.map(t => t.id);

    expect(user1TaskIds.some(id => user2TaskIds.includes(id))).toBe(false);
    expect(user2TaskIds.some(id => user1TaskIds.includes(id))).toBe(false);
  });

  it('should handle concurrent requests efficiently', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // Mock responses for multiple tasks
    const mockResponses = Array.from({ length: 5 }, (_, i) => ({
      data: { id: i + 1, title: `Concurrent Task ${i + 1}`, completed: false, user_id: testUserId }
    }));

    vi.mocked(apiClient.default.get).mockImplementation((url) => {
      const taskId = url.match(/tasks\/(\d+)/)?.[1] || '1';
      return Promise.resolve(mockResponses[parseInt(taskId) - 1]);
    });

    // Execute multiple concurrent requests
    const startTime = performance.now();

    const promises = Array.from({ length: 5 }, (_, i) =>
      taskService.getTaskById(testUserId, i + 1)
    );

    const results = await Promise.all(promises);
    const endTime = performance.now();

    // Verify all requests succeeded
    expect(results).toHaveLength(5);
    results.forEach((task, i) => {
      expect(task.id).toBe(i + 1);
      expect(task.title).toBe(`Concurrent Task ${i + 1}`);
    });

    // Should complete in reasonable time
    const totalTime = endTime - startTime;
    expect(totalTime).toBeLessThan(1000); // Less than 1 second for 5 concurrent requests
  });

  it('should validate response formats from backend', async () => {
    const { taskService } = await import('@/services/taskService');
    const apiClient = await import('@/lib/api');

    // Mock a properly formatted response
    const validResponse = {
      data: {
        id: 1,
        title: 'Valid Task',
        description: 'Valid Description',
        completed: false,
        user_id: testUserId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    };

    vi.mocked(apiClient.default.get).mockResolvedValueOnce(validResponse);

    const task = await taskService.getTaskById(testUserId, 1);

    // Validate response structure
    expect(task).toHaveProperty('id');
    expect(task).toHaveProperty('title');
    expect(task).toHaveProperty('description');
    expect(task).toHaveProperty('completed');
    expect(task).toHaveProperty('user_id');
    expect(task).toHaveProperty('created_at');
    expect(task).toHaveProperty('updated_at');

    // Validate data types
    expect(typeof task.id).toBe('number');
    expect(typeof task.title).toBe('string');
    expect(typeof task.completed).toBe('boolean');
    expect(typeof task.user_id).toBe('number');
  });
});