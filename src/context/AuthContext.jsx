import {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { endSession, fetchMe, obtainToken, persistSession } from '../api/auth.js'
import { mergeCart } from '../api/cartApi.js'
import { getAccessToken } from '../api/http.js'
import { isApiConfigured } from '../api/config.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const access = getAccessToken()
  const hasToken = Boolean(access)

  const meQuery = useQuery({
    queryKey: ['me', access],
    queryFn: fetchMe,
    enabled: isApiConfigured() && Boolean(access),
    staleTime: 60_000,
  })

  const me =
    !isApiConfigured() || !hasToken
      ? null
      : /** @type {import('../api/types.js').MeUser | null} */ (meQuery.data ?? null)

  const loading = Boolean(isApiConfigured() && hasToken && meQuery.isPending)

  const login = useCallback(
    async (usernameOrEmail, password) => {
      const data = await obtainToken(usernameOrEmail, password)
      const access = data.access
      const refresh = data.refresh
      if (!access) throw new Error('No access token in response')
      persistSession(access, refresh ?? null)
      try {
        await mergeCart()
      } catch {
        /* merge optional if endpoint differs */
      }
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      await queryClient.invalidateQueries({ queryKey: ['me'], exact: false })
      const u = await queryClient.fetchQuery({
        queryKey: ['me', getAccessToken()],
        queryFn: fetchMe,
      })
      return u
    },
    [queryClient],
  )

  const logout = useCallback(() => {
    endSession()
    queryClient.removeQueries({ queryKey: ['me'], exact: false })
    queryClient.invalidateQueries({ queryKey: ['cart'] })
  }, [queryClient])

  const refreshMe = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['me'], exact: false })
    return queryClient.fetchQuery({
      queryKey: ['me', getAccessToken()],
      queryFn: fetchMe,
    })
  }, [queryClient])

  const isAuthenticated = Boolean(me && getAccessToken())

  const value = useMemo(
    () => ({
      me,
      loading,
      isAuthenticated,
      login,
      logout,
      refreshMe,
    }),
    [me, loading, isAuthenticated, login, logout, refreshMe],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
