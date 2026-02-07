import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import TaskForm from '@/components/TaskForm'
import TaskItem from '@/components/TaskItem'
import Header from '@/components/Header'

// Mock the necessary hooks and services
vi.mock('@/hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({ user: { id: 1, email: 'test@example.com', name: 'Test User' }, isLoading: false }))
}))

vi.mock('@/services/taskService', () => ({
  taskService: {
    toggleTaskCompletion: vi.fn(() => Promise.resolve({ id: 1, title: 'Test Task', completed: true, user_id: 1 })),
    deleteTask: vi.fn(() => Promise.resolve()),
  }
}))

describe('TaskForm Component', () => {
  const mockOnSubmit = vi.fn()
  const mockOnCancel = vi.fn()

  it('renders correctly with default values', () => {
    render(
      <TaskForm
        task={null}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        submitButtonText="Create Task"
      />
    )

    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByText(/mark as completed/i)).toBeInTheDocument()
  })

  it('calls onSubmit with correct data when submitted', () => {
    render(
      <TaskForm
        task={null}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        submitButtonText="Create Task"
      />
    )

    const titleInput = screen.getByRole('textbox', { name: /title/i })
    fireEvent.change(titleInput, { target: { value: 'New Task' } })

    const descriptionInput = screen.getByRole('textbox', { name: /description/i })
    fireEvent.change(descriptionInput, { target: { value: 'Task description' } })

    const submitButton = screen.getByRole('button', { name: /create task/i })
    fireEvent.click(submitButton)

    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: 'New Task',
      description: 'Task description',
      completed: false
    })
  })

  it('displays error when title is empty', () => {
    render(
      <TaskForm
        task={null}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        submitButtonText="Create Task"
      />
    )

    const submitButton = screen.getByRole('button', { name: /create task/i })
    fireEvent.click(submitButton)

    expect(screen.getByText(/title is required/i)).toBeInTheDocument()
  })
})

describe('TaskItem Component', () => {
  const mockTask = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    completed: false,
    user_id: 1,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z'
  }

  const mockOnToggle = vi.fn()
  const mockOnDelete = vi.fn()

  it('renders task details correctly', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleCompletion={mockOnToggle}
        onDelete={mockOnDelete}
      />
    )

    expect(screen.getByText('Test Task')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('calls toggle completion handler when checkbox is clicked', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleCompletion={mockOnToggle}
        onDelete={mockOnDelete}
      />
    )

    const checkbox = screen.getByRole('checkbox')
    fireEvent.click(checkbox)

    expect(mockOnToggle).toHaveBeenCalledWith(1, false)
  })

  it('calls delete handler when delete button is clicked', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleCompletion={mockOnToggle}
        onDelete={mockOnDelete}
      />
    )

    const deleteButton = screen.getByRole('button', { name: /delete/i })
    fireEvent.click(deleteButton)

    expect(mockOnDelete).toHaveBeenCalledWith(1)
  })
})

describe('Header Component', () => {
  it('renders login and signup links when not authenticated', () => {
    render(<Header />)

    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /sign up/i })).toBeInTheDocument()
  })
})