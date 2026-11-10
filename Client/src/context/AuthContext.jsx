import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProfileAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    // Abort if server doesn't respond in 15s (increased from 8s to
    // accommodate cold-start on Render free tier after inactivity)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    getProfileAPI(controller.signal)
      .then((res) => setUser(res.data ?? res))
      .catch((err) => {
        // Only remove the token when the server explicitly rejects it
        // (401 Unauthorized / 403 Forbidden / token-related error messages).
        // Network errors, timeouts, and 5xx errors should NOT delete the
        // token — the user may still have a valid session and the server
        // is just temporarily unavailable (e.g., Render cold start).
        const msg = (err.message || '').toLowerCase()
        const isAuthError =
          msg.includes('unauthorized') ||
          msg.includes('forbidden') ||
          msg.includes('invalid token') ||
          msg.includes('jwt') ||
          msg.includes('token expired') ||
          msg.includes('not authenticated')

        if (isAuthError) {
          localStorage.removeItem('token')
        }
        // On network/timeout errors we keep the token so the user stays
        // "logged in" and can retry when the server comes back.
      })
      .finally(() => {
        clearTimeout(timeout)
        setLoading(false)
      })

    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('token', token)
    setUser(userData)
    navigate('/dashboard')
  }

  const updateUser = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }))
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
