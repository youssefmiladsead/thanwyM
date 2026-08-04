import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AdminNav from '../../components/admin/AdminNav'
import TeamBadge from '../../components/shared/TeamBadge'
import Spinner from '../../components/shared/Spinner'
import { subscribeParticipants, subscribeTeams } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'

export default function AdminParticipants() {
  const [participants, setParticipants] = useState([])
  const [teamsMap, setTeamsMap] = useState({})
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub1 = subscribeParticipants((data) => {
      setParticipants(data)
      setLoading(false)
    }, church.churchId)
    const unsub2 = subscribeTeams((teams) => {
      const map = {}
      teams.forEach((t) => { map[t.id] = t })
      setTeamsMap(map)
    }, church.churchId)
    return () => { unsub1(); unsub2() }
  }, [church])

  const filtered = participants.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.participantCode.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <div className="admin-page">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-slate-100">Participants</h1>
          <span className="badge bg-sky-500/20 text-sky-400 border border-sky-500/30">{participants.length} total</span>
        </div>

        <input
          className="input mb-4"
          placeholder="Search by name, phone, or code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-slate-400">{search ? 'No participants match your search.' : 'No participants yet.'}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((p, idx) => {
              const team = p.teamId ? teamsMap[p.teamId] : null
              const rank = participants.findIndex((x) => x.id === p.id) + 1
              return (
                <Link
                  key={p.id}
                  to={`/admin/participants/${p.id}`}
                  className="card flex items-center gap-3 hover:border-sky-500/30 hover:bg-slate-700/50 transition-all active:scale-95"
                >
                  <div className="w-9 h-9 rounded-full bg-sky-500/20 flex items-center justify-center text-sm font-bold text-sky-400">
                    {rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-200 truncate">{p.name}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {team ? <TeamBadge name={team.name} color={team.color} /> : (
                        <span className="text-xs text-slate-500">No team</span>
                      )}
                      <span className="text-xs text-slate-600 font-mono">{p.participantCode}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sky-400">{p.points}</p>
                    <p className="text-xs text-slate-500">pts</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
