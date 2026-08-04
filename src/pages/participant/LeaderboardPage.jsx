import { useState, useEffect } from 'react'
import { subscribeParticipants, subscribeTeams } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'
import TeamBadge from '../../components/shared/TeamBadge'
import ParticipantNav from '../../components/participant/ParticipantNav'
import Spinner from '../../components/shared/Spinner'

function RankDisplay({ rank }) {
  if (rank === 1) return <span className="text-xl">🥇</span>
  if (rank === 2) return <span className="text-xl">🥈</span>
  if (rank === 3) return <span className="text-xl">🥉</span>
  return (
    <span className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">
      {rank}
    </span>
  )
}

export default function LeaderboardPage() {
  const [tab, setTab] = useState('participants')
  const [participants, setParticipants] = useState([])
  const [teams, setTeams] = useState([])
  const [teamsMap, setTeamsMap] = useState({})
  const [loading, setLoading] = useState(true)
  const savedId = localStorage.getItem('participantId')

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub1 = subscribeParticipants((data) => {
      setParticipants(data)
      setLoading(false)
    }, church.churchId)
    const unsub2 = subscribeTeams((data) => {
      setTeams(data)
      const map = {}
      data.forEach((t) => { map[t.id] = t })
      setTeamsMap(map)
    }, church.churchId)
    return () => { unsub1(); unsub2() }
  }, [church])

  const participantId = savedId

  return (
    <div className="min-h-screen bg-slate-900">
      <ParticipantNav participantId={participantId} />

      <div className="page-container">
        <h1 className="text-2xl font-display font-bold text-slate-100 mb-6">Leaderboard</h1>

        {/* Tabs */}
        <div className="flex gap-2 bg-slate-800 p-1 rounded-xl mb-6">
          <button
            onClick={() => setTab('participants')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'participants' ? 'bg-sky-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            👤 Participants
          </button>
          <button
            onClick={() => setTab('teams')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'teams' ? 'bg-sky-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🎨 Teams
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : tab === 'participants' ? (
          <div className="space-y-2 animate-fade-in">
            {participants.length === 0 && (
              <p className="text-center text-slate-500 py-12">No participants yet.</p>
            )}
            {participants.map((p, idx) => {
              const team = p.teamId ? teamsMap[p.teamId] : null
              const isMe = p.id === participantId
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all ${
                    isMe
                      ? 'bg-sky-500/10 border-sky-500/30 shadow-lg shadow-sky-500/10'
                      : 'bg-slate-800 border-slate-700/50'
                  }`}
                >
                  <div className="flex items-center justify-center w-8">
                    <RankDisplay rank={idx + 1} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm truncate ${isMe ? 'text-sky-300' : 'text-slate-200'}`}>
                      {p.name} {isMe && <span className="text-xs text-sky-400">(You)</span>}
                    </p>
                    {team && <TeamBadge name={team.name} color={team.color} />}
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${isMe ? 'text-sky-400' : 'text-slate-200'}`}>{p.points}</p>
                    <p className="text-xs text-slate-500">pts</p>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="space-y-2 animate-fade-in">
            {teams.length === 0 && (
              <p className="text-center text-slate-500 py-12">No teams yet.</p>
            )}
            {teams.map((team, idx) => (
              <div
                key={team.id}
                className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-slate-800 border border-slate-700/50"
              >
                <div className="flex items-center justify-center w-8">
                  <RankDisplay rank={idx + 1} />
                </div>
                <div className="flex-1">
                  <TeamBadge name={team.name} color={team.color} />
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-slate-200">{team.points}</p>
                  <p className="text-xs text-slate-500">pts</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
