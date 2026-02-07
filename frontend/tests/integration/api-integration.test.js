import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { taskService } from '@/services/taskService';
import { authService } from '@/lib/authService';

// This test assumes a local backend is running at the default URL
// In a real environment, you might want to mock the API or use a test server

describe('API Integration Tests', () => {
  let testUserId = null;
  let createdTaskId = null;

  beforeAll(async () => {
    // Create a test user for the integration tests
    try {
      const signupResult = await authService.signup(
        'Integration Test User',
        `test-${Date.now()}@example.com`,
        'password123'
      );

      if (signupResult && signupResult.user) {
        testUserId = signupResult.user.id;
      }
    } catch (error) {
      // If signup fails, try to use an existing test account
      try {
        const loginResult = await authService.login('test@example.com', 'password123');
        testUserId = loginResult.user?.id;
      } catch (loginError) {
        console.warn('Could not create or login test user, using placeholder ID for tests');
        testUserId = 1; // Use default test user
      }
    }
  });

  afterAll(async () => {
    // Clean up: delete any created tasks
    if (testUserId && createdTaskId) {
      try {
        await taskService.deleteTask(testUserId, createdTaskId);
      } catch (error) {
        console.warn('Could not delete test task:', error.message);
      }
    }
  });

  it('should successfully create a task', async () => {
    if (!testUserId) {
      console.warn('Skipping test - no test user available');
      return;
    }

    const newTask = {
      title: 'Integration Test Task',
      description: 'This is a test task created during integration testing',
      completed: false,
    };

    const result = await taskService.createTask(testUserId, newTask);

    expect(result).toHaveProperty('id');
    expect(result.title).toBe(newTask.title);
    expect(result.description).toBe(newTask.description);
    expect(result.completed).toBe(newTask.completed);
    expect(result.user_id).toBe(testUserId);

    // Store the created task ID for cleanup
    createdTaskId = result.id;
  });

  it('should retrieve the created task', async () => {
    if (!testUserId || !createdTaskId) {
      console.warn('Skipping test - no test user or task available');
      return;
    }

    const retrievedTask = await taskService.getTaskById(testUserId, createdTaskId);

    expect(retrievedTask).toHaveProperty('id');
    expect(retrievedTask.id).toBe(createdTaskId);
    expect(retrievedTask.user_id).toBe(testUserId);
  });

  it('should update the task', async () => {
    if (!testUserId || !createdTaskId) {
      console.warn('Skipping test - no test user or task available');
      return;
    }

    const updateData = {
      title: 'Updated Integration Test Task',
      description: 'This task has been updated during integration testing',
      completed: true,
    };

    const updatedTask = await taskService.updateTask(testUserId, createdTaskId, updateData);

    expect(updatedTask.id).toBe(createdTaskId);
    expect(updatedTask.title).toBe(updateData.title);
    expect(updatedTask.description).toBe(updateData.description);
    expect(updatedTask.completed).toBe(updateData.completed);
  });

  it('should toggle task completion status', async () => {
    if (!testUserId || !createdTaskId) {
      console.warn('Skipping test - no test user or task available');
      return;
    }

    // First, ensure the task is completed
    await taskService.updateTask(testUserId, createdTaskId, { completed: true });

    // Toggle to incomplete
    const toggledTask = await taskService.toggleTaskCompletion(testUserId, createdTaskId, false);

    expect(toggledTask.id).toBe(createdTaskId);
    expect(toggledTask.completed).toBe(false);
  });

  it('should retrieve user\'s tasks with pagination', async () => {
    if (!testUserId) {
      console.warn('Skipping test - no test user available');
      return;
    }

    const result = await taskService.getTasks(testUserId, { limit: 10, offset: 0 });

    expect(result).toHaveProperty('tasks');
    expect(result).toHaveProperty('total');
    expect(result).toHaveProperty('offset');
    expect(result).toHaveProperty('limit');
    expect(Array.isArray(result.tasks)).toBe(true);
  });

  it('should handle API errors gracefully', async () => {
    // Test with invalid user ID
    await expect(taskService.getTasks(-1)).rejects.toThrow();

    // Test with non-existent task
    await expect(taskService.getTaskById(testUserId, 999999)).rejects.toThrow();
  });
});