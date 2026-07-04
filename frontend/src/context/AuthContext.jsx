import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [school, setSchool] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('vazhikaatti_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedSchool = localStorage.getItem('vazhikaatti_school')
    if (token && storedSchool) {
      try {
        setSchool(JSON.parse(storedSchool))
      } catch {
        // ignore parse errors
      }
    }
    setLoading(false)
  }, [token])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token: newToken, school: newSchool } = res.data
    localStorage.setItem('vazhikaatti_token', newToken)
    localStorage.setItem('vazhikaatti_school', JSON.stringify(newSchool))
    setToken(newToken)
    setSchool(newSchool)
    return newSchool
  }, [])

  const register = useCallback(async (payload) => {
    const res = await api.post('/auth/register', payload)
    const { token: newToken, school: newSchool } = res.data
    localStorage.setItem('vazhikaatti_token', newToken)
    localStorage.setItem('vazhikaatti_school', JSON.stringify(newSchool))
    setToken(newToken)
    setSchool(newSchool)
    return newSchool
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('vazhikaatti_token')
    localStorage.removeItem('vazhikaatti_school')
    setToken(null)
    setSchool(null)
  }, [])

  const value = {
    school,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
    setSchool,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
