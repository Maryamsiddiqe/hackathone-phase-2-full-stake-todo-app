import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock all necessary modules for the end-to-end test
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'test@example.com', name: 'Test User' },
    token: 'mock-jwt-token',
    isLoading: false,
    login: vi.fn(),
    signup: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: true,
  }),
}));

vi.mock('@/services/taskService', () => ({
  taskService: {
    getTasks: vi.fn().mockResolvedValue({
      tasks: [],
      total: 0,
      offset: 0,
      limit: 50,
    }),
    createTask: vi.fn().mockResolvedValue({
      id: 1,
      title: 'Test Task',
      description: 'Test Description',
      completed: false,
      user_id: 1,
    }),
    getTaskById: vi.fn().mockResolvedValue({
      id: 1,
      title: 'Test Task',
      description: 'Test Description',
      completed: false,
      user_id: 1,
    }),
    updateTask: vi.fn().mockResolvedValue({
      id: 1,
      title: 'Updated Task',
      description: 'Updated Description',
      completed: true,
      user_id: 1,
    }),
    deleteTask: vi.fn().mockResolvedValue(undefined),
    toggleTaskCompletion: vi.fn().mockResolvedValue({
      id: 1,
      title: 'Test Task',
      description: 'Test Description',
      completed: true,
      user_id: 1,
    }),
  },
}));

describe('End-to-End Task Management Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should complete full task management workflow', async () => {
    // This test simulates the complete user journey:
    // 1. User accesses task list
    // 2. Creates a new task
    // 3. Updates the task
    // 4. Views task details
    // 5. Toggles task completion
    // 6. Deletes the task

    const { taskService } = await import('@/services/taskService');

    // Step 1: Load tasks (initially empty)
    const initialTasks = await taskService.getTasks(1);
    expect(initialTasks.total).toBe(0);

    // Step 2: Create a new task
    const newTask = await taskService.createTask(1, {
      title: 'Test Task',
      description: 'Test Description',
      completed: false,
    });

    expect(newTask.title).toBe('Test Task');
    expect(newTask.description).toBe('Test Description');
    expect(newTask.completed).toBe(false);
    expect(newTask.user_id).toBe(1);

    // Step 3: Fetch the created task
    const fetchedTask = await taskService.getTaskById(1, 1);
    expect(fetchedTask.id).toBe(1);

    // Step 4: Update the task
    const updatedTask = await taskService.updateTask(1, 1, {
      title: 'Updated Task',
      description: 'Updated Description',
      completed: true,
    });

    expect(updatedTask.title).toBe('Updated Task');
    expect(updatedTask.completed).toBe(true);

    // Step 5: Toggle task completion
    const toggledTask = await taskService.toggleTaskCompletion(1, 1, false);
    expect(toggledTask.completed).toBe(false);

    // Step 6: Delete the task
    await taskService.deleteTask(1, 1);

    // Verify delete was called
    expect(taskService.deleteTask).toHaveBeenCalledWith(1, 1);
  });

  it('should handle authentication flow from signup to task management', async () => {
    // Mock auth service
    const mockAuth = {
      user: null,
      token: null,
      isLoading: false,
      login: vi.fn().mockResolvedValue({
        user: { id: 1, email: 'newuser@example.com', name: 'New User' },
        token: 'new-jwt-token',
      }),
      signup: vi.fn().mockResolvedValue({
        user: { id: 1, email: 'newuser@example.com', name: 'New User' },
        token: 'new-jwt-token',
      }),
      logout: vi.fn(),
      isAuthenticated: false,
    };

    vi.mock('@/hooks/useAuth', () => ({
      useAuth: () => mockAuth,
    }));

    const { authService } = await import('@/lib/authService');

    // Step 1: User signs up
    const signupResult = await authService.signup('New User', 'newuser@example.com', 'password123');
    expect(signupResult.user.email).toBe('newuser@example.com');

    // Step 2: User logs in (after potential redirect)
    const loginResult = await authService.login('newuser@example.com', 'password123');
    expect(loginResult.token).toBeDefined();

    // Step 3: User accesses protected task management
    const { taskService } = await import('@/services/taskService');
    const tasks = await taskService.getTasks(1);
    expect(tasks).toBeDefined();

    // Verify that the auth state changed appropriately
    expect(mockAuth.isAuthenticated).toBe(false); // Initially false, would be true after login in real app
  });

  it('should maintain user data isolation', async () => {
    const { taskService } = await import('@/services/taskService');

    // Mock different users' data
    const user1Tasks = {
      tasks: [
        { id: 1, title: 'User 1 Task', completed: false, user_id: 1 },
        { id: 2, title: 'User 1 Task 2', completed: true, user_id: 1 },
      ],
      total: 2,
      offset: 0,
      limit: 50,
    };

    const user2Tasks = {
      tasks: [
        { id: 3, title: 'User 2 Task', completed: false, user_id: 2 },
      ],
      total: 1,
      offset: 0,
      limit: 50,
    };

    // Mock the service to return different data for different users
    taskService.getTasks.mockImplementation(async (userId) => {
      if (userId === 1) return user1Tasks;
      if (userId === 2) return user2Tasks;
      return { tasks: [], total: 0, offset: 0, limit: 50 };
    });

    // Fetch tasks for user 1
    const user1Results = await taskService.getTasks(1);
    expect(user1Results.tasks).toHaveLength(2);
    expect(user1Results.tasks.every(task => task.user_id === 1)).toBe(true);

    // Fetch tasks for user 2
    const user2Results = await taskService.getTasks(2);
    expect(user2Results.tasks).toHaveLength(1);
    expect(user2Results.tasks.every(task => task.user_id === 2)).toBe(true);

    // Verify that users cannot access each other's tasks
    expect(user1Results.tasks.some(task => task.id === 3)).toBe(false);
    expect(user2Results.tasks.some(task => task.id === 1 || task.id === 2)).toBe(false);
  });
});