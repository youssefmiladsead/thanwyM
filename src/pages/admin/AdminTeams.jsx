import { useState, useEffect } from 'react'
import AdminNav from '../../components/admin/AdminNav'
import Modal from '../../components/shared/Modal'
import { useToast } from '../../components/shared/Toast'
import Spinner from '../../components/shared/Spinner'
import TeamBadge, { getTeamStyle } from '../../components/shared/TeamBadge'
import { subscribeTeams, createTeam, updateTeam, deleteTeam, subscribeParticipants } from '../../lib/db'
import { useChurch } from '../../context/ChurchContext'

const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan']

function TeamForm({ initial, onSubmit, loading }) {
  const [name, setName] = useState(initial?.name || '')
  const [color, setColor] = useState(initial?.color || 'blue')

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ name, color })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Team Name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Blue Team" required />
      </div>
      <div>
        <label className="label">Team Color</label>
        <div className="grid grid-cols-4 gap-2">
          {COLORS.map((c) => {
            const style = getTeamStyle(c)
            return (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`py-2.5 rounded-xl capitalize text-sm font-semibold border transition-all ${style.bg} ${style.text} ${style.border} ${
                  color === c ? 'ring-2 ring-white/50 scale-105' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {c}
              </button>
            )
          })}
        </div>
      </div>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <Spinner size="sm" /> : null}
        {loading ? 'Saving...' : 'Save Team'}
      </button>
    </form>
  )
}

export default function AdminTeams() {
  const [teams, setTeams] = useState([])
  const [participants, setParticipants] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [expandedTeam, setExpandedTeam] = useState(null)
  const { show, ToastContainer } = useToast()

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub1 = subscribeTeams((data) => { setTeams(data); setLoading(false) }, church.churchId)
    const unsub2 = subscribeParticipants(setParticipants, church.churchId)
    return () => { unsub1(); unsub2() }
  }, [church])

  async function handleCreate(data) {
    setSaving(true)
    try { await createTeam({ ...data, churchId: church.churchId }); show('Team created!', 'success'); setCreateOpen(false) }
    catch { show('Failed to create.', 'error') }
    finally { setSaving(false) }
  }

  async function handleEdit(data) {
    setSaving(true)
    try { await updateTeam(editTarget.id, data, church.churchId); show('Team updated!', 'success'); setEditTarget(null) }
    catch { show('Failed to update.', 'error') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    const members = participants.filter((p) => p.teamId === id)
    if (members.length > 0) { show('Remove all members before deleting this team.', 'warning'); return }
    if (!confirm('Delete this team?')) return
    try { await deleteTeam(id, church.churchId); show('Team deleted.', 'info') }
    catch { show('Failed to delete.', 'error') }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <ToastContainer />
      <div className="admin-page">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-slate-100">Teams</h1>
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>+ Create</button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : teams.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">🎨</p>
            <p className="text-slate-400">No teams yet. Create your first team!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {teams.map((team) => {
              const style = getTeamStyle(team.color)
              const members = participants.filter((p) => p.teamId === team.id)
              const isExpanded = expandedTeam === team.id
              return (
                <div key={team.id} className={`card border ${style.border} bg-slate-800`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${style.bg} border ${style.border} flex items-center justify-center text-xl`}>
                      🎨
                    </div>
                    <div className="flex-1">
                      <TeamBadge name={team.name} color={team.color} />
                      <p className="text-xs text-slate-500 mt-0.5">{members.length} members · {team.points} pts</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setExpandedTeam(isExpanded ? null : team.id)}
                        className="text-xs text-slate-400 hover:text-slate-200 bg-slate-700 px-2 py-1.5 rounded-lg transition-colors"
                      >
                        {isExpanded ? '▲' : '▼'}
                      </button>
                      <button
                        onClick={() => setEditTarget(team)}
                        className="text-xs text-slate-400 hover:text-slate-200 bg-slate-700 px-2 py-1.5 rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(team.id)}
                        className="text-xs text-red-400 hover:text-red-300 bg-red-500/10 px-2 py-1.5 rounded-lg transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                      <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Members</p>
                      {members.length === 0 ? (
                        <p className="text-slate-500 text-sm">No members assigned yet. Assign teams from the Participants page.</p>
                      ) : (
                        <div className="space-y-1">
                          {members.map((m) => (
                            <div key={m.id} className="flex items-center justify-between bg-slate-700/40 rounded-lg px-3 py-2">
                              <span className="text-sm text-slate-200">{m.name}</span>
                              <span className="text-xs text-sky-400 font-semibold">{m.points} pts</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Team">
        <TeamForm onSubmit={handleCreate} loading={saving} />
      </Modal>
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Team">
        {editTarget && <TeamForm initial={editTarget} onSubmit={handleEdit} loading={saving} />}
      </Modal>
    </div>
  )
}
