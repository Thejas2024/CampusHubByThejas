import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api.js'

const AuthContext = createContext(null)
const TOKEN_KEY = 'campushub-auth-token'
const USER_KEY = 'campushub-auth-user'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(USER_KEY) || 'null')
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  const clearAuth = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      if (!token) {
        if (!cancelled) setLoading(false)
        return
      }

      try {
        const response = await apiRequest('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!cancelled) {
          const student = response.student
          sessionStorage.setItem(USER_KEY, JSON.stringify(student))
          setUser(student)
        }
      } catch (error) {
        if (!cancelled && (error.status === 401 || error.status === 403)) {
          clearAuth()
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    restoreSession()
    return () => {
      cancelled = true
    }
  }, [])

  const login = async (credentials) => {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    if (!response?.token || !response?.student) {
      throw new Error('The server did not return authentication information.')
    }

    sessionStorage.setItem(TOKEN_KEY, response.token)
    sessionStorage.setItem(USER_KEY, JSON.stringify(response.student))
    setToken(response.token)
    setUser(response.student)
    return response.student
  }

  const register = async (details) =>
    apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    })

  const logout = () => clearAuth()

  const value = useMemo(
    () => ({ token, user, loading, isAuthenticated: Boolean(token && user), login, register, logout }),
    [token, user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
