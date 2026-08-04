import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AdminNav from '../../components/admin/AdminNav'
import QRCodeDisplay from '../../components/shared/QRCodeDisplay'
import TeamBadge from '../../components/shared/TeamBadge'
import Spinner from '../../components/shared/Spinner'
import { useToast } from '../../components/shared/Toast'
import { useChurch } from '../../context/ChurchContext'
import { getParticipantById, getAttendanceForParticipant, getTeams, assignTeam, getAllParticipants } from '../../lib/db'

export default function AdminParticipantDetail() {
  const { participantId } = useParams()
  const navigate = useNavigate()
  const [participant, setParticipant] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [teams, setTeams] = useState([])
  const [rank, setRank] = useState(null)
  const [loading, setLoading] = useState(true)
  const [teamLoading, setTeamLoading] = useState(false)
  const { show, ToastContainer } = useToast()

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    async function load() {
      const [p, att, allP, allT] = await Promise.all([
        getParticipantById(participantId, church.churchId),
        getAttendanceForParticipant(participantId, church.churchId),
        getAllParticipants(church.churchId),
        getTeams(church.churchId),
      ])
      if (!p) { navigate('/admin/participants'); return }
      setParticipant(p)
      setAttendance(att)
      setTeams(allT)
      const idx = allP.findIndex((x) => x.id === participantId)
      setRank(idx + 1)
      setLoading(false)
    }
    load()
  }, [participantId, navigate, church])

  async function handleAssignTeam(e) {
    const newTeamId = e.target.value || null
    setTeamLoading(true)
    try {
      await assignTeam(participantId, newTeamId, church.churchId)
      setParticipant((p) => ({ ...p, teamId: newTeamId }))
      show('Team updated!', 'success')
    } catch { show('Failed to update team.', 'error') }
    finally { setTeamLoading(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900"><Spinner size="lg" /></div>
  )

  const team = teams.find((t) => t.id === participant.teamId)

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <ToastContainer />
      <div className="admin-page">
        <button onClick={() => navigate('/admin/participants')} className="text-slate-400 hover:text-slate-200 text-sm mb-4 flex items-center gap-1">
          ← Back
        </button>

        {/* QR */}
        <div className="card mb-4 text-center">
          <p className="text-xs text-slate-500 font-mono mb-3">{participant.participantCode}</p>
          <QRCodeDisplay value={participant.participantCode} size={160} />
        </div>

        {/* Info */}
        <div className="card mb-4">
          <h1 className="text-xl font-display font-bold text-slate-100 mb-1">{participant.name}</h1>
          <p className="text-slate-400 text-sm mb-4">{participant.phone}</p>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-sky-400">{participant.points}</p>
              <p className="text-xs text-slate-400 mt-0.5">Points</p>
            </div>
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-slate-300">#{rank}</p>
              <p className="text-xs text-slate-400 mt-0.5">Rank</p>
            </div>
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-slate-300">{attendance.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Activities</p>
            </div>
          </div>

          {/* Team assignment */}
          <div>
            <label className="label">Assign to Team</label>
            <div className="relative">
              <select
                className="input"
                value={participant.teamId || ''}
                onChange={handleAssignTeam}
                disabled={teamLoading}
              >
                <option value="">— No Team —</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {teamLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Spinner size="sm" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Attendance history */}
        <div className="card">
          <h3 className="section-title">Attendance History</h3>
          {attendance.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No attendance recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {attendance.map((att) => (
                <div key={att.id} className="flex items-center justify-between bg-slate-700/40 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{att.activityName}</p>
                    <p className="text-xs text-slate-500">
                      {att.timestamp?.toDate?.()?.toLocaleString?.() || 'Recently'}
                    </p>
                  </div>
                  <span className="text-sky-400 font-bold text-sm">+{att.points} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
