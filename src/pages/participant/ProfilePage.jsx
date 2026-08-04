import { useEffect, useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { getParticipantById, getAllParticipants, getAttendanceForParticipant, getTeamById } from '../../lib/db'
import { subscribeParticipants } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'
import QRCodeDisplay from '../../components/shared/QRCodeDisplay'
import TeamBadge, { getTeamStyle } from '../../components/shared/TeamBadge'
import ParticipantNav from '../../components/participant/ParticipantNav'
import Spinner from '../../components/shared/Spinner'

function RankMedal({ rank }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>
  if (rank === 2) return <span className="text-2xl">🥈</span>
  if (rank === 3) return <span className="text-2xl">🥉</span>
  return <span className="text-slate-400 font-bold text-lg">#{rank}</span>
}

export default function ProfilePage() {
  const { participantId } = useParams()
  const [participant, setParticipant] = useState(null)
  const [rank, setRank] = useState(null)
  const [team, setTeam] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    localStorage.setItem('participantId', participantId)
  }, [participantId])

  const { church } = useChurch()

  useEffect(() => {
    let unsub
    async function init() {
      if (!church?.churchId) return
      const p = await getParticipantById(participantId, church.churchId)
      if (!p) { setLoading(false); return }
      setParticipant(p)

      if (p.teamId) {
        const t = await getTeamById(p.teamId, church.churchId)
        setTeam(t)
      }

      const att = await getAttendanceForParticipant(participantId, church.churchId)
      setAttendance(att)

      // Subscribe to live rank updates
      unsub = subscribeParticipants((all) => {
        const idx = all.findIndex((x) => x.id === participantId)
        setRank(idx + 1)
        const updated = all.find((x) => x.id === participantId)
        if (updated) setParticipant(updated)
      }, church.churchId)

      setLoading(false)
    }
    init()
    return () => unsub?.()
  }, [participantId, church])

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Spinner size="lg" />
    </div>
  )

  if (!participant) return <Navigate to="/" replace />

  const teamStyle = team ? getTeamStyle(team.color) : null

  return (
    <div className="min-h-screen bg-slate-900">
      <ParticipantNav participantId={participantId} />

      <div className="page-container">
        {/* QR Code card */}
        <div className="card mb-4 text-center animate-slide-up">
          <div className="mb-3">
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Your QR Code</p>
            <p className="text-slate-500 text-xs font-mono">{participant.participantCode}</p>
          </div>
          <QRCodeDisplay value={participant.participantCode} size={200} />
          <p className="text-xs text-slate-500 mt-3">Show this to scan your attendance</p>
        </div>

        {/* Stats */}
        <div className="card mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-lg font-display font-bold text-slate-100 mb-4">{participant.name}</h2>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-sky-400">{participant.points}</p>
              <p className="text-xs text-slate-400 mt-0.5">Points</p>
            </div>
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center h-8">
                <RankMedal rank={rank || '—'} />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Rank</p>
            </div>
            <div className="bg-slate-700/50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-slate-300">{attendance.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Activities</p>
            </div>
          </div>

          {team && (
            <div className={`${teamStyle.bg} border ${teamStyle.border} rounded-xl p-3 flex items-center gap-3`}>
              <span className={`text-2xl`}>🎨</span>
              <div>
                <p className="text-xs text-slate-400">My Team</p>
                <TeamBadge name={team.name} color={team.color} />
              </div>
            </div>
          )}

          {!team && (
            <div className="bg-slate-700/30 border border-slate-600/30 rounded-xl p-3 text-center">
              <p className="text-slate-500 text-sm">Not assigned to a team yet</p>
            </div>
          )}
        </div>

        {/* Attendance history */}
        <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="section-title">Attendance History</h3>
          {attendance.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No activities attended yet.<br />Show your QR code to earn points!</p>
          ) : (
            <div className="space-y-2">
              {attendance.map((att) => (
                <div key={att.id} className="flex items-center justify-between bg-slate-700/40 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{att.activityName}</p>
                    <p className="text-xs text-slate-500">
                      {att.timestamp?.toDate?.()?.toLocaleDateString?.() || 'Recently'}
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
