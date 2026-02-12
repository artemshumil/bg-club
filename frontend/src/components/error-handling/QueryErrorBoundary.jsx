import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { ErrorBoundary } from './ErrorBoundary'

/**
 * QueryErrorBoundary - Catches React Query errors
 * Automatically resets query cache on error recovery
 *
 * Usage:
 *   <QueryErrorBoundary>
 *     <YourComponent />
 *   </QueryErrorBoundary>
 */
export function QueryErrorBoundary({ children, onReset, Fallback, onError }) {
  const { reset } = useQueryErrorResetBoundary()

  const handleReset = () => {
    reset() // Reset query cache
    onReset?.() // Call custom onReset if provided
  }

  return (
    <ErrorBoundary
      onReset={handleReset}
      Fallback={Fallback}
      onError={onError}
    >
      {children}
    </ErrorBoundary>
  )
}
