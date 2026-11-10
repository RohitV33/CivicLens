import { useEffect, Component } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'

import Landing from './pages/Landing'
import AboutUs from './pages/AboutUs'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import ReportIssue from './pages/ReportIssue'
import ComplaintDetails from './pages/ComplaintDetails'
import MapExplorer from './pages/MapExplorer'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

// ── Error Boundary ──────────────────────────────────────────────────────
// Catches render errors in any page component and shows a friendly fallback
// instead of a blank white screen. Includes a retry button.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('🚨 ErrorBoundary caught:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-white dark:bg-[#0F1117]">
          <div className="max-w-md space-y-4">
            <div className="text-5xl">⚠️</div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Something went wrong
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              An unexpected error occurred while loading this page. This may happen after an app update.
            </p>
            {this.state.error && (
              <pre className="mt-2 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs text-red-600 dark:text-red-400 overflow-auto max-h-32 text-left">
                {this.state.error.message || String(this.state.error)}
              </pre>
            )}
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={this.handleRetry}
                className="px-5 py-2.5 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-full border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// ---- Route Guards ----

/**
 * Redirects unauthenticated users to /login.
 * Shows a minimal spinner while auth state is still loading.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  return user ? children : <Navigate to="/login" replace />
}

/**
 * Like ProtectedRoute but also enforces the ADMIN role.
 * Non-admin authenticated users are sent to /dashboard.
 */
function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  return children
}

// ---- Scroll reset on route change ----
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AnimatedRoutes() {
  const location = useLocation()
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/signup'

  return (
    <>
      <ScrollToTop />
      {/* 
        mode="wait" ensures the exiting route fully unmounts before the entering
        route mounts. This prevents both routes from rendering simultaneously,
        which caused blank pages when the exit animation stalled (especially
        after tab inactivity when requestAnimationFrame is throttled).
      */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isAuthRoute ? 'auth-route' : location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/login" element={<Auth initialMode="login" />} />
            <Route path="/signup" element={<Auth initialMode="signup" />} />

            {/* Protected routes (auth required) */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/report" element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
            <Route path="/complaint/:id" element={<ProtectedRoute><ComplaintDetails /></ProtectedRoute>} />
            <Route path="/map" element={<ProtectedRoute><MapExplorer /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* Admin-only route */}
            <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        {/* AuthProvider gives every page access to user info + login/logout */}
        <AuthProvider>
          <ErrorBoundary>
            <AnimatedRoutes />
          </ErrorBoundary>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
