import { useEffect, useState } from 'react'

interface NotificationProps {
  message: string
  type?: 'success' | 'error' | 'info' | 'warning'
  duration?: number // in milliseconds, 0 means persistent
  onClose?: () => void
}

export default function Notification({ message, type = 'info', duration = 5000, onClose }: NotificationProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        if (onClose) onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  if (!isVisible) return null

  const typeStyles = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
  }

  return (
    <div className={`fixed top-4 right-4 ${typeStyles[type]} text-white px-4 py-2 rounded-md shadow-lg z-50`}>
      <div className="flex items-center">
        <span>{message}</span>
        {duration === 0 && (
          <button
            onClick={() => {
              setIsVisible(false)
              if (onClose) onClose()
            }}
            className="ml-2 text-white hover:text-gray-200"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}