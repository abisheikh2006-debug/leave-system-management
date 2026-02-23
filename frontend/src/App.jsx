// ============================================================
// src/App.jsx - Main App with routing setup
// ============================================================

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ApplyLeave from './pages/ApplyLeave'
import LeaveHistory from './pages/LeaveHistory'
import AdminPanel from './pages/AdminPanel'

// ---- Protected Route Component ----
// Redirects to login if user is not authenticated
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && user.role !== 'admin' && user.role !== 'manager') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes - anyone can access */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes - must be logged in */}
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/apply-leave" element={
          <ProtectedRoute><ApplyLeave /></ProtectedRoute>
        } />
        <Route path="/leave-history" element={
          <ProtectedRoute><LeaveHistory /></ProtectedRoute>
        } />

        {/* Admin only route */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}><AdminPanel /></ProtectedRoute>
        } />

        {/* Redirect root to dashboard or login */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default App
