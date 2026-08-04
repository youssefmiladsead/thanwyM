import { useState, useEffect } from 'react'
import AdminNav from '../../components/admin/AdminNav'
import Modal from '../../components/shared/Modal'
import { useToast } from '../../components/shared/Toast'
import Spinner from '../../components/shared/Spinner'
import TeamBadge from '../../components/shared/TeamBadge'
import { useChurch } from '../../context/ChurchContext'
import { subscribeChallenges, createChallenge, deleteChallenge, getTeams } from '../../lib/db'

export default function AdminChallenges() {
  const [challenges, setChallenges] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const { show, ToastContainer } = useToast()

  // Form state
  const [name, setName] = useState('')
  const [teamId, setTeamId] = useState('')
  const [points, setPoints] = useState('')

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub = subscribeChallenges((data) => {
      setChallenges(data)
      setLoading(false)
    }, church.churchId)
    getTeams(church.churchId).then((t) => {
      setTeams(t)
      if (t.length > 0) setTeamId(t[0].id)
    })
    return unsub
  }, [church])

  function openCreate() {
    setName('')
    setPoints('')
    if (teams.length > 0) setTeamId(teams[0].id)
    setCreateOpen(true)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!teamId) { show('Select a team first.', 'warning'); return }
    setSaving(true)
    try {
      await createChallenge({ name, teamId, points, churchId: church.churchId })
      show('Challenge awarded! Team and all members received points.', 'success')
      setCreateOpen(false)
    } catch (err) {
      show(err.message || 'Failed to award challenge.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this challenge record?')) return
    try {
      await deleteChallenge(id, church.churchId)
      show('Challenge removed.', 'info')
    } catch { show('Failed to remove.', 'error') }
  }

  const teamsMap = Object.fromEntries(teams.map((t) => [t.id, t]))

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <ToastContainer />
      <div className="admin-page">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-slate-100">Challenges</h1>
          <button className="btn-primary" onClick={openCreate}>+ Award</button>
        </div>

        <div className="card mb-6 bg-amber-500/5 border-amber-500/20">
          <p className="text-amber-400 font-semibold text-sm mb-1">🏆 How Challenges Work</p>
          <p className="text-slate-400 text-sm">Award a challenge to a team. All team members automatically receive the same points bonus.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : challenges.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">🏆</p>
            <p className="text-slate-400">No challenges awarded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {challenges.map((c) => {
              const team = teamsMap[c.teamId]
              return (
                <div key={c.id} className="card flex items-center gap-3">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-200">{c.name}</p>
                    {team && <TeamBadge name={team.name} color={team.color} />}
                    <p className="text-xs text-slate-500 mt-1">
                      {c.createdAt?.toDate?.()?.toLocaleDateString?.() || 'Recently'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 font-bold text-lg">+{c.points}</p>
                    <p className="text-xs text-slate-500">pts</p>
                  </div>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors text-lg ml-1"
                  >
                    ✕
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Award Team Challenge">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Challenge Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bible Competition Winner"
              required
            />
          </div>
          <div>
            <label className="label">Select Team</label>
            <select className="input" value={teamId} onChange={(e) => setTeamId(e.target.value)} required>
              {teams.length === 0 && <option value="">No teams yet</option>}
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Points to Award</label>
            <input
              className="input"
              type="number"
              min="1"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="e.g. 50"
              required
            />
          </div>
          <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-3">
            <p className="text-sky-400 text-sm">
              ℹ️ These points will be added to the team total AND to each individual team member's score.
            </p>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving || teams.length === 0}>
            {saving ? <Spinner size="sm" /> : null}
            {saving ? 'Awarding...' : 'Award Challenge'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
