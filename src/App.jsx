import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { useChurch } from './context/ChurchContext'

// Participant pages
import RegisterPage from './pages/participant/RegisterPage'
import ProfilePage from './pages/participant/ProfilePage'
import LeaderboardPage from './pages/participant/LeaderboardPage'

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminActivities from './pages/admin/AdminActivities'
import AdminScanner from './pages/admin/AdminScanner'
import AdminChallenges from './pages/admin/AdminChallenges'
import AdminTeams from './pages/admin/AdminTeams'
import AdminParticipants from './pages/admin/AdminParticipants'
import AdminRankings from './pages/admin/AdminRankings'
import AdminParticipantDetail from './pages/admin/AdminParticipantDetail'
import AdminChurchSelection from './pages/admin/AdminChurchSelection'

// Shared
import Spinner from './components/shared/Spinner'

function ProtectedAdminRoute({ children }) {
  const { user, loading } = useAuth()
  const { church } = useChurch()
  const location = useLocation()

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Spinner /></div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (!church && location.pathname !== '/admin/select-church') return <Navigate to="/admin/select-church" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      {/* Participant routes */}
      <Route path="/" element={<RegisterPage />} />
      <Route path="/profile/:participantId" element={<ProfilePage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />

      {/* Admin routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/select-church" element={<ProtectedAdminRoute><AdminChurchSelection /></ProtectedAdminRoute>} />
      <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
      <Route path="/admin/activities" element={<ProtectedAdminRoute><AdminActivities /></ProtectedAdminRoute>} />
      <Route path="/admin/scanner/:activityId" element={<ProtectedAdminRoute><AdminScanner /></ProtectedAdminRoute>} />
      <Route path="/admin/challenges" element={<ProtectedAdminRoute><AdminChallenges /></ProtectedAdminRoute>} />
      <Route path="/admin/participants" element={<ProtectedAdminRoute><AdminParticipants /></ProtectedAdminRoute>} />
      <Route path="/admin/participants/:participantId" element={<ProtectedAdminRoute><AdminParticipantDetail /></ProtectedAdminRoute>} />
      <Route path="/admin/teams" element={<ProtectedAdminRoute><AdminTeams /></ProtectedAdminRoute>} />
      <Route path="/admin/rankings" element={<ProtectedAdminRoute><AdminRankings /></ProtectedAdminRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
