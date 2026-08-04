import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminNav from '../../components/admin/AdminNav'
import { getAllParticipants, getTeams, getActivities, getChallenges } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'
import Spinner from '../../components/shared/Spinner'

function StatCard({ label, value, icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  )
}

function QuickLink({ to, icon, label, sub }) {
  return (
    <Link
      to={to}
      className="card hover:border-sky-500/40 hover:bg-slate-700/50 transition-all active:scale-95 flex items-center gap-4 group"
    >
      <span className="text-3xl">{icon}</span>
      <div className="flex-1">
        <p className="font-semibold text-slate-200 group-hover:text-sky-300 transition-colors">{label}</p>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
      <span className="text-slate-600 group-hover:text-sky-400 transition-colors">→</span>
    </Link>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ participants: 0, teams: 0, activities: 0, challenges: 0 })
  const [loading, setLoading] = useState(true)
  const { church } = useChurch()

  useEffect(() => {
    async function load() {
      const churchId = church?.churchId
      const [p, t, a, c] = await Promise.all([
        getAllParticipants(churchId),
        getTeams(churchId),
        getActivities(churchId),
        getChallenges(churchId),
      ])
      setStats({ participants: p.length, teams: t.length, activities: a.length, challenges: c.length })
      setLoading(false)
    }
    if (church?.churchId) load()
  }, [church])

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <div className="admin-page">
        <h1 className="text-2xl font-display font-bold text-slate-100 mb-6">Dashboard</h1>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <StatCard label="Participants" value={stats.participants} icon="👥" color="bg-sky-500/20" />
              <StatCard label="Teams" value={stats.teams} icon="🎨" color="bg-purple-500/20" />
              <StatCard label="Activities" value={stats.activities} icon="📋" color="bg-emerald-500/20" />
              <StatCard label="Challenges" value={stats.challenges} icon="🏆" color="bg-amber-500/20" />
            </div>

            <h2 className="section-title">Quick Access</h2>
            <div className="space-y-3">
              <QuickLink to="/admin/activities" icon="📋" label="Activities & Attendance" sub="Create activities and scan QR codes" />
              <QuickLink to="/admin/challenges" icon="🏆" label="Team Challenges" sub="Award bonus points to teams" />
              <QuickLink to="/admin/participants" icon="👥" label="Participants" sub="View and manage participants" />
              <QuickLink to="/admin/teams" icon="🎨" label="Teams" sub="Manage teams and assignments" />
              <QuickLink to="/admin/rankings" icon="📊" label="Rankings" sub="Live leaderboards and standings" />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
