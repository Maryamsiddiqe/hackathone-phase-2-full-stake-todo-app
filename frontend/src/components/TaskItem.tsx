import { Task } from '@/lib/types'
import Link from 'next/link'

interface TaskItemProps {
  task: Task
  onToggleCompletion: (id: number, currentStatus: boolean) => void
  onDelete: (id: number) => void
}

export default function TaskItem({ task, onToggleCompletion, onDelete }: TaskItemProps) {
  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-4">
      <div className="px-4 py-5 sm:px-6 flex items-start justify-between">
        <div className="flex items-start">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleCompletion(task.id, task.completed)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded mt-1"
          />
          <div className="ml-3">
            <h3 className={`text-lg font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {task.title}
            </h3>
            {task.description && (
              <p className={`mt-1 ${task.completed ? 'line-through text-gray-500' : 'text-gray-600'}`}>
                {task.description}
              </p>
            )}
            <p className="mt-2 text-sm text-gray-500">
              Created: {new Date(task.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Link
            href={`/tasks/${task.id}`}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-600 hover:bg-gray-700"
          >
            View
          </Link>
          <Link
            href={`/tasks/edit/${task.id}`}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Edit
          </Link>
          <button
            onClick={() => onDelete(task.id)}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}