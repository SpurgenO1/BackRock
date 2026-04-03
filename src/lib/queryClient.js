import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error && typeof error === 'object' && 'status' in error) {
          const s = /** @type {{ status?: number }} */ (error).status
          if (s === 401 || s === 403 || s === 404) return false
        }
        return failureCount < 2
      },
    },
  },
})
