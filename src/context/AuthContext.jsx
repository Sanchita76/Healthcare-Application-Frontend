import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Rehydrate from localStorage on first load
  useEffect(() => {
    const stored = localStorage.getItem('user')
    const token  = localStorage.getItem('access_token')
    if (stored && token) {
      try { setUser(JSON.parse(stored)) } catch { clearAuth() }
    }
    setLoading(false)
  }, [])

  const clearAuth = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const saveAuth = (userData, tokens) => {
    localStorage.setItem('access_token',  tokens.access)
    localStorage.setItem('refresh_token', tokens.refresh)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const register = useCallback(async (name, email, password) => {
    const res = await authAPI.register({ name, email, password })
    saveAuth(res.data.user, res.data.tokens)
    toast.success(`Welcome, ${res.data.user.name}!`)
    return res.data
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password })
    saveAuth(res.data.user, res.data.tokens)
    toast.success(`Welcome back, ${res.data.user.name}!`)
    return res.data
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    toast.success('Logged out successfully.')
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}