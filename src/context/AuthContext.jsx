import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { demo, routes } from '../config/brand'
const AuthContext = createContext(null)
function restore() {
  try {
    const p = JSON.parse(localStorage.getItem('user'))
    if (p && routes[p.role] && localStorage.getItem('accessToken')) {
      const { userId, name, email, role } = p
      return { userId, name, email, role }
    }
  } catch {
    /* Ignore corrupt or inaccessible saved sessions. */
  }
  return null
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(restore)
  const isDemo = user?.email === demo.email
  useEffect(() => {
    const sync = (e) => {
      if (e.key === 'user' || !e.key) window.location.reload()
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const save = ({ data }) => {
    if (!data.success) throw Error('Invalid response')
    const { accessToken, refreshToken, userId, name, email, role } = data.data
    const profile = { userId, name, email, role }
    localStorage.setItem('accessToken', accessToken)
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken)
    else localStorage.removeItem('refreshToken')
    localStorage.setItem('user', JSON.stringify(profile))
    setUser(profile)
    return profile
  }
  const [authBusy, setAuthBusy] = useState(false)
  const login = async (email, password, type = 'user') => {
    if (authBusy) throw Error('Sign-in already in progress')
    setAuthBusy(true)
    try {
      const { authAPI } = await import('../services/api')
      return save(
        await authAPI[type === 'user' ? 'login' : type + 'Login']({ email: email.trim(), password }),
      )
    } finally {
      setAuthBusy(false)
    }
  }
  const signup = async (data, type = 'user', key) => {
    const { authAPI } = await import('../services/api')
    const result = await authAPI[type === 'user' ? 'signup' : type + 'Signup'](
      { ...data, email: data.email.trim() },
      key,
    )
    if (user?.role === 'ADMIN' && type !== 'user') return user
    return save(result)
  }
  const logout = useCallback(() => {
    if (isDemo)
      fetch((import.meta.env.VITE_API_URL || '/api') + '/demo/session', {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + localStorage.getItem('accessToken') },
        keepalive: true,
      }).catch(() => {})
    for (const k of ['accessToken', 'refreshToken', 'user']) localStorage.removeItem(k)
    setUser(null)
  }, [isDemo])
  return (
    <AuthContext.Provider value={{ user, isDemo, authBusy, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
export function useAuth() {
  return useContext(AuthContext)
}
