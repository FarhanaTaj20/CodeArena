
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

function normalizeUser(user) {
  if (!user) return null

  return {
    ...user,
    role: user.role?.toUpperCase(),
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me')
      const normalizedUser = normalizeUser(response.data.user)

      setUser(normalizedUser)
      return normalizedUser
    } catch {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadSession() {
      try {
        const response = await api.get('/auth/me')

        if (active) {
          setUser(normalizeUser(response.data.user))
        }
      } catch {
        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadSession()

    return () => {
      active = false
    }
  }, [])

  const login = async (identifier, password) => {
    const response = await api.post('/auth/login', {
      identifier,
      password,
    })

    const normalizedUser = normalizeUser(response.data.user)

    setUser(normalizedUser)
    return normalizedUser
  }

  const register = async (username, email, password) => {
    const response = await api.post('/auth/register', {
      username,
      email,
      password,
    })

    const normalizedUser = normalizeUser(response.data.user)

    setUser(normalizedUser)
    return normalizedUser
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    isStudent: user?.role === 'STUDENT',
    login,
    register,
    logout,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
