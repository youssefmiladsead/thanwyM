import { useState, useEffect } from 'react'
import AdminNav from '../../components/admin/AdminNav'
import TeamBadge from '../../components/shared/TeamBadge'
import Spinner from '../../components/shared/Spinner'
import { subscribeParticipants, subscribeTeams } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'

function RankMedal({ rank }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>
  if (rank === 2) return <span className="text-2xl">🥈</span>
  if (rank === 3) return <span className="text-2xl">🥉</span>
  return (
    <span className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-400">
      {rank}
    </span>
  )
}

export default function AdminRankings() {
  const [participants, setParticipants] = useState([])
  const [teams, setTeams] = useState([])
  const [teamsMap, setTeamsMap] = useState({})
  const [tab, setTab] = useState('participants')
  const [loading, setLoading] = useState(true)

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub1 = subscribeParticipants((data) => { setParticipants(data); setLoading(false) }, church.churchId)
    const unsub2 = subscribeTeams((data) => {
      setTeams(data)
      const map = {}
      data.forEach((t) => { map[t.id] = t })
      setTeamsMap(map)
    }, church.churchId)
    return () => { unsub1(); unsub2() }
  }, [church])

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <div className="admin-page">
        <h1 className="text-2xl font-display font-bold text-slate-100 mb-6">Live Rankings</h1>

        <div className="flex gap-2 bg-slate-800 p-1 rounded-xl mb-6">
          <button
            onClick={() => setTab('participants')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'participants' ? 'bg-sky-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            👤 Participants ({participants.length})
          </button>
          <button
            onClick={() => setTab('teams')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tab === 'teams' ? 'bg-sky-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🎨 Teams ({teams.length})
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : tab === 'participants' ? (
          <div className="space-y-2 animate-fade-in">
            {participants.map((p, idx) => {
              const team = p.teamId ? teamsMap[p.teamId] : null
              return (
                <div key={p.id} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700/50">
                  <div className="flex items-center justify-center w-8">
                    <RankMedal rank={idx + 1} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-200 truncate">{p.name}</p>
                    <div className="flex items-center gap-2">
                      {team ? <TeamBadge name={team.name} color={team.color} /> : (
                        <span className="text-xs text-slate-500">No team</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-sky-400">{p.points}</p>
                    <p className="text-xs text-slate-500">pts</p>
                  </div>
                </div>
              )
            })}
            {participants.length === 0 && (
              <p className="text-center text-slate-500 py-12">No participants yet.</p>
            )}
          </div>
        ) : (
          <div className="space-y-2 animate-fade-in">
            {teams.map((team, idx) => {
              const members = participants.filter((p) => p.teamId === team.id)
              return (
                <div key={team.id} className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-slate-800 border border-slate-700/50">
                  <div className="flex items-center justify-center w-8">
                    <RankMedal rank={idx + 1} />
                  </div>
                  <div className="flex-1">
                    <TeamBadge name={team.name} color={team.color} />
                    <p className="text-xs text-slate-500 mt-0.5">{members.length} members</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-slate-200">{team.points}</p>
                    <p className="text-xs text-slate-500">pts</p>
                  </div>
                </div>
              )
            })}
            {teams.length === 0 && (
              <p className="text-center text-slate-500 py-12">No teams yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
