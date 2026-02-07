'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { taskService } from '@/services/taskService'
import { Task } from '@/lib/types'

export default function TaskDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const taskId = parseInt(Array.isArray(id) ? id[0] : id ?? '0')
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user && taskId) {
      fetchTask()
    }
  }, [user, taskId])

  const fetchTask = async () => {
    if (!user) return

    try {
      setLoading(true)
      const fetchedTask = await taskService.getTaskById(user.id, taskId)
      setTask(fetchedTask)
    } catch (err) {
      setError('Failed to load task. Please try again.')
      console.error('Error fetching task:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleCompletion = async () => {
    if (!user || !task) return

    try {
      const updatedTask = await taskService.toggleTaskCompletion(user.id, task.id, !task.completed)
      setTask(updatedTask)
    } catch (err) {
      setError('Failed to update task status. Please try again.')
      console.error('Error updating task status:', err)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="container mx-auto py-10 px-4">
        <div className="rounded-md bg-red-50 p-4 mb-4">
          <p className="text-sm text-red-700">Task not found or you don't have permission to access it.</p>
        </div>
        <Link
          href="/tasks"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Back to Tasks
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-3xl">
      <div className="mb-8">
        <Link
          href="/tasks"
          className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          ← Back to Tasks
        </Link>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 mb-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h3 className={`text-lg leading-6 font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                {task.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Created: {new Date(task.created_at).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={toggleCompletion}
              className={`inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                task.completed
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-yellow-600 hover:bg-yellow-700'
              }`}
            >
              {task.completed ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </div>
        <div className="px-4 py-5 sm:p-6">
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Description</h4>
            <p className="mt-1 text-gray-900">
              {task.description || 'No description provided.'}
            </p>
          </div>

          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Status</h4>
            <div className="mt-1">
              <span
                className={`inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium ${
                  task.completed
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {task.completed ? 'Completed' : 'Pending'}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Updated</h4>
            <p className="mt-1 text-gray-900">
              {new Date(task.updated_at).toLocaleString()}
            </p>
          </div>

          <div className="flex space-x-4">
            <Link
              href={`/tasks/edit/${task.id}`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Edit Task
            </Link>
            <button
              onClick={() => router.back()}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}