
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'

import Home from './pages/Home'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import AuthCallback from './pages/auth/AuthCallback'

import Dashboard from './pages/dashboard/StudentDashboard'
import Problems from './pages/Problems'
import ProblemDetails from './pages/ProblemDetails'
import Contests from './pages/Contests'
import ContestDetails from './pages/ContestDetails'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/UserProfile'
import Settings from './pages/Settings'
import Submissions from './pages/Submissions'
import Notifications from './pages/Notifications'
import HelpSupport from './pages/HelpSupport'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminProblems from './pages/admin/AdminProblems'
import AdminContests from './pages/admin/AdminContests'
import AdminSubmissions from './pages/admin/AdminSubmissions'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminModeration from './pages/admin/AdminModeration'
import AdminSystemHealth from './pages/admin/AdminSystemHealth'
import AdminSettings from './pages/admin/AdminSettings'

function StudentRoute({ children }) {
  return (
    <ProtectedRoute allowedRole="STUDENT">
      {children}
    </ProtectedRoute>
  )
}

function AdminRoute({ children }) {
  return (
    <ProtectedRoute allowedRole="ADMIN">
      {children}
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Student routes */}
      <Route path="/dashboard" element={<StudentRoute><Dashboard /></StudentRoute>} />
      <Route path="/problems" element={<StudentRoute><Problems /></StudentRoute>} />
      <Route path="/problems/:id" element={<StudentRoute><ProblemDetails /></StudentRoute>} />
      <Route path="/contests" element={<StudentRoute><Contests /></StudentRoute>} />
      <Route path="/contests/:id" element={<StudentRoute><ContestDetails /></StudentRoute>} />
      <Route path="/leaderboard" element={<StudentRoute><Leaderboard /></StudentRoute>} />
      <Route path="/profile" element={<StudentRoute><Profile /></StudentRoute>} />
      <Route path="/settings" element={<StudentRoute><Settings /></StudentRoute>} />
      <Route path="/submissions" element={<StudentRoute><Submissions /></StudentRoute>} />
      <Route path="/notifications" element={<StudentRoute><Notifications /></StudentRoute>} />
      <Route path="/help-support" element={<StudentRoute><HelpSupport /></StudentRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
      <Route path="/admin/problems" element={<AdminRoute><AdminProblems /></AdminRoute>} />
      <Route path="/admin/contests" element={<AdminRoute><AdminContests /></AdminRoute>} />
      <Route path="/admin/submissions" element={<AdminRoute><AdminSubmissions /></AdminRoute>} />
      <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
      <Route path="/admin/moderation" element={<AdminRoute><AdminModeration /></AdminRoute>} />
      <Route path="/admin/system-health" element={<AdminRoute><AdminSystemHealth /></AdminRoute>} />
      <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />

      {/* Redirect unavailable admin routes */}
      <Route path="/admin/ai-monitoring" element={<Navigate to="/admin" replace />} />
      <Route path="/admin/notifications" element={<Navigate to="/admin" replace />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
