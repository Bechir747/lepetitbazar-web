import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { sendPasswordResetEmail } from '../../services/auth'
import { Notification, useNotification } from '../../components/ui/Notification'

export function ForgotPasswordPage() {
  const { notify } = useNotification()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(evt) {
    evt.preventDefault()
    if (!email.trim()) {
      setError('Email is required')
      return
    }
    setError('')
    setIsLoading(true)
    try {
      await sendPasswordResetEmail(email.trim())
      setSent(true)
      notify('Password reset email sent. Check your inbox.', 'success')
    } catch (err) {
      notify(err.message || 'Failed to send reset email.', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-light flex items-center justify-center px-4">
      <Notification />
      <div className="w-full max-w-sm">
        <div className="mb-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>

        <div className="bg-white border border-gray-200 rounded-md p-6">
          <h1 className="text-base font-semibold text-gray-900 mb-1">
            Reset your password
          </h1>
          <p className="text-sm text-gray-500 mb-4">
            Enter your email and we'll send you a reset link.
          </p>

          {sent ? (
            <div className="bg-green-50 border border-green-200 rounded-md px-4 py-3 text-sm text-green-700">
              Check your inbox for a password reset link.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary ${
                    error ? 'border-red-400' : 'border-gray-300'
                  }`}
                  autoComplete="email"
                />
                {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2 px-4 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
