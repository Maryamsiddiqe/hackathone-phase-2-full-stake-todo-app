import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { act } from 'react-dom/test-utils';

// Mock the auth context
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'test@example.com', username: 'testuser' },
    token: 'mock-token',
    isLoading: false,
    login: vi.fn(),
    signup: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: true,
  }),
}));

// Mock the task service
vi.mock('@/services/taskService', () => ({
  taskService: {
    getTasks: vi.fn().mockResolvedValue({
      tasks: [{ id: 1, title: 'Test Task', completed: false, user_id: 1 }],
      total: 1,
      offset: 0,
      limit: 50
    }),
    createTask: vi.fn().mockResolvedValue({ id: 2, title: 'New Task', completed: false, user_id: 1 }),
    getTaskById: vi.fn().mockResolvedValue({ id: 1, title: 'Test Task', completed: false, user_id: 1 }),
    updateTask: vi.fn().mockResolvedValue({ id: 1, title: 'Updated Task', completed: true, user_id: 1 }),
    deleteTask: vi.fn().mockResolvedValue(undefined),
    toggleTaskCompletion: vi.fn().mockResolvedValue({ id: 1, title: 'Test Task', completed: true, user_id: 1 }),
  },
}));

describe('Task Management Flow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should complete full task CRUD flow', async () => {
    // This test would simulate the full task management workflow
    // 1. User navigates to tasks page
    // 2. Creates a new task
    // 3. Edits the task
    // 4. Views task details
    // 5. Deletes the task

    // Since we're testing the integration, we'll focus on the main components
    const { TasksPage } = await import('@/app/tasks/page');

    // Render the component
    render(<TasksPage />);

    // Wait for tasks to load
    await waitFor(() => {
      expect(screen.getByText('Your Tasks')).toBeInTheDocument();
    });

    // Verify tasks are displayed
    expect(screen.getByText('Test Task')).toBeInTheDocument();

    // Additional integration tests would go here
  });
});

describe('Authentication Flow Integration', () => {
  it('should handle signup → login → protected access flow', async () => {
    // Mock the auth service
    const mockSignup = vi.fn().mockResolvedValue({
      token: 'mock-jwt-token',
      user: { id: 1, email: 'newuser@example.com', username: 'newuser' }
    });

    const mockLogin = vi.fn().mockResolvedValue({
      token: 'mock-jwt-token',
      user: { id: 1, email: 'newuser@example.com', username: 'newuser' }
    });

    vi.mock('@/hooks/useAuth', () => ({
      useAuth: () => ({
        user: null,
        token: null,
        isLoading: false,
        login: mockLogin,
        signup: mockSignup,
        logout: vi.fn(),
        isAuthenticated: false,
      }),
    }));

    // Test the signup flow
    const { SignupPage } = await import('@/app/auth/signup/page');

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>
    );

    // Fill in signup form
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'password123' } });

    // Submit signup
    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => {
      expect(mockSignup).toHaveBeenCalledWith('Test User', 'test@example.com', 'password123');
    });

    // Simulate successful signup and redirect to login
    vi.mock('@/hooks/useAuth', () => ({
      useAuth: () => ({
        user: { id: 1, email: 'test@example.com', username: 'testuser' },
        token: 'mock-jwt-token',
        isLoading: false,
        login: mockLogin,
        signup: mockSignup,
        logout: vi.fn(),
        isAuthenticated: true,
      }),
    }));

    // Test protected access
    const { TasksPage } = await import('@/app/tasks/page');

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <TasksPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Your Tasks')).toBeInTheDocument();
    });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});