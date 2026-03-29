import { create } from 'zustand'
import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

let nextId = 1

const useNotificationStore = create((set) => ({
  notifications: [],

  add: (message, type = 'success') => {
    const id = nextId++
    set((s) => ({
      notifications: [...s.notifications, { id, message, type }],
    }))
    return id
  },

  remove: (id) =>
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    })),
}))

export function useNotification() {
  const add = useNotificationStore((s) => s.add)
  const remove = useNotificationStore((s) => s.remove)

  return {
    notify: (message, type = 'success') => {
      const id = add(message, type)
      setTimeout(() => remove(id), 4000)
    },
  }
}

function NotificationItem({ notification, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(notification.id), 4000)
    return () => clearTimeout(timer)
  }, [notification.id, onRemove])

  const isSuccess = notification.type === 'success'

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-md shadow-sm text-sm text-white ${
        isSuccess ? 'bg-green-600' : 'bg-red-600'
      }`}
    >
      {isSuccess ? (
        <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
      ) : (
        <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
      )}
      <span className="flex-1">{notification.message}</span>
      <button
        onClick={() => onRemove(notification.id)}
        className="opacity-75 hover:opacity-100"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export function Notification() {
  const notifications = useNotificationStore((s) => s.notifications)
  const remove = useNotificationStore((s) => s.remove)

  if (notifications.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} onRemove={remove} />
      ))}
    </div>
  )
}
