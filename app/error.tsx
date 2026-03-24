'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Global error:', error)
  }, [error])

  return (
    <html>
      <body className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center p-8 max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-serif text-stone-800 mb-4">Something went wrong</h2>
          <p className="text-stone-600 mb-6">
            {error.message || 'An unexpected error occurred. Please try again.'}
          </p>
          <button
            onClick={() => reset()}
            className="bg-stone-800 text-white px-6 py-3 rounded-full hover:bg-stone-700 transition-colors"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
