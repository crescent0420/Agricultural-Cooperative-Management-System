import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './AuthContext'
import { clearSession, getToken, saveSession } from './tokenStore'

/**
 * Holds the logged-in user for the whole app (URD FR-AUTH-01..07).
 * The backend stays responsible for security; this only decides what the screens show.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState(() => ({
    status: getToken() ? 'loading' : 'anonymous',
    user: null,
    notice: null,
  }))

  const endSession = useCallback(
    (notice) => {
      clearSession()
      queryClient.clear()
      setSession({ status: 'anonymous', user: null, notice })
    },
    [queryClient],
  )

  // Any logged-in call answering 401 means the token expired or was invalidated (FR-AUTH-06).
  useEffect(() => {
    setUnauthorizedHandler(() => endSession('session-expired'))
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  // Start-up: a token survived a page refresh; check it and load the user.
  useEffect(() => {
    if (session.status !== 'loading') return
    let cancelled = false
    authApi
      .getCurrentUser()
      .then((user) => {
        if (!cancelled) setSession({ status: 'authenticated', user, notice: null })
      })
      .catch(() => {
        if (!cancelled) endSession(null)
      })
    return () => {
      cancelled = true
    }
  }, [session.status, endSession])

  const login = useCallback(async (username, password) => {
    const answer = await authApi.login(username, password)
    saveSession(answer.accessToken, answer.expiresIn)
    try {
      const user = await authApi.getCurrentUser()
      setSession({ status: 'authenticated', user, notice: null })
      return user
    } catch (error) {
      clearSession()
      throw error
    }
  }, [])

  // 'logged-out': the next person to log in on this browser starts on their own Dashboard (RequireAuth).
  const logout = useCallback(() => endSession('logged-out'), [endSession])

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      const username = session.user?.username
      await authApi.changePassword(currentPassword, newPassword)
      // The old token no longer works; log in again with the new password.
      clearSession()
      if (!username) {
        endSession('password-changed')
        return
      }
      try {
        await login(username, newPassword)
      } catch {
        endSession('password-changed')
      }
    },
    [session.user?.username, login, endSession],
  )

  const updateProfile = useCallback(async (fullName) => {
    const user = await authApi.updateAccount(fullName)
    setSession((current) => ({ ...current, user }))
    return user
  }, [])

  /** The own account changed elsewhere (a new picture, or the administrator's own username): read it again. */
  const refreshUser = useCallback(async () => {
    const user = await authApi.getCurrentUser()
    setSession((current) => ({ ...current, user }))
  }, [])

  const hasPermission = useCallback(
    (permission) => session.user?.permissions.includes(permission) ?? false,
    [session.user],
  )

  const value = useMemo(
    () => ({ ...session, login, logout, changePassword, updateProfile, refreshUser, hasPermission }),
    [session, login, logout, changePassword, updateProfile, refreshUser, hasPermission],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
