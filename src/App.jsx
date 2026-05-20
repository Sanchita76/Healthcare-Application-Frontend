import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import Layout       from './components/layout/Layout'
import LoginPage    from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard    from './pages/Dashboard'
import PatientsPage from './pages/PatientsPage'
import DoctorsPage  from './pages/DoctorsPage'
import MappingsPage from './pages/MappingsPage'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <FullPageLoader />
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <FullPageLoader />
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />
}

function FullPageLoader() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--navy)',
    }}>
      <div style={{ textAlign: 'center', color: 'var(--slate)' }}>
        <div style={{
          width: 40, height: 40, border: '3px solid var(--navy-light)',
          borderTopColor: 'var(--teal)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem',
        }} />
        <p style={{ fontSize: '0.9rem' }}>Loading MediCore…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--navy-mid)',
              color: 'var(--white)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
            },
            success: { iconTheme: { primary: 'var(--teal)', secondary: 'var(--navy)' } },
            error:   { iconTheme: { primary: 'var(--red)',  secondary: 'var(--navy)' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Protected — wrapped in sidebar layout */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="patients"  element={<PatientsPage />} />
            <Route path="doctors"   element={<DoctorsPage />} />
            <Route path="mappings"  element={<MappingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}