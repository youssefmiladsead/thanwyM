import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AdminNav from '../../components/admin/AdminNav'
import Modal from '../../components/shared/Modal'
import { useToast } from '../../components/shared/Toast'
import Spinner from '../../components/shared/Spinner'
import { useChurch } from '../../context/ChurchContext'
import { subscribeActivities, createActivity, updateActivity, deleteActivity } from '../../lib/db'

const DAYS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7']

function ActivityForm({ initial, onSubmit, loading }) {
  const [name, setName] = useState(initial?.name || '')
  const [day, setDay] = useState(initial?.day || 'Day 1')
  const [points, setPoints] = useState(initial?.points || '')

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({ name, day, points })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Activity Name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vespers Prayer" required />
      </div>
      <div>
        <label className="label">Day</label>
        <select className="input" value={day} onChange={(e) => setDay(e.target.value)}>
          {DAYS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Points</label>
        <input className="input" type="number" min="1" value={points} onChange={(e) => setPoints(e.target.value)} placeholder="e.g. 10" required />
      </div>
      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <Spinner size="sm" /> : null}
        {loading ? 'Saving...' : 'Save Activity'}
      </button>
    </form>
  )
}

export default function AdminActivities() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const { show, ToastContainer } = useToast()

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    const unsub = subscribeActivities((data) => {
      setActivities(data)
      setLoading(false)
    }, church.churchId)
    return unsub
  }, [church])

  async function handleCreate(data) {
    setSaving(true)
    try {
      await createActivity({ ...data, churchId: church.churchId })
      show('Activity created!', 'success')
      setCreateOpen(false)
    } catch { show('Failed to create.', 'error') }
    finally { setSaving(false) }
  }

  async function handleEdit(data) {
    setSaving(true)
    try {
      await updateActivity(editTarget.id, data, church.churchId)
      show('Activity updated!', 'success')
      setEditTarget(null)
    } catch { show('Failed to update.', 'error') }
    finally { setSaving(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this activity?')) return
    try {
      await deleteActivity(id, church.churchId)
      show('Activity deleted.', 'info')
    } catch { show('Failed to delete.', 'error') }
  }

  // Group by day
  const byDay = activities.reduce((acc, a) => {
    if (!acc[a.day]) acc[a.day] = []
    acc[a.day].push(a)
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <ToastContainer />
      <div className="admin-page">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-display font-bold text-slate-100">Activities</h1>
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>+ Create</button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : activities.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-slate-400">No activities yet.</p>
            <p className="text-slate-500 text-sm mt-1">Create your first activity to get started.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(byDay).map(([day, acts]) => (
              <div key={day}>
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">{day}</h2>
                <div className="space-y-2">
                  {acts.map((a) => (
                    <div key={a.id} className="card flex items-center gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-200">{a.name}</p>
                        <p className="text-sm text-sky-400 font-medium">{a.points} points</p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          to={`/admin/scanner/${a.id}`}
                          className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-emerald-500/30 transition-colors flex items-center gap-1"
                        >
                          📷 Scan
                        </Link>
                        <button
                          onClick={() => setEditTarget(a)}
                          className="bg-slate-700 text-slate-300 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-slate-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(a.id)}
                          className="bg-red-500/10 text-red-400 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-red-500/20 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Activity">
        <ActivityForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Activity">
        {editTarget && <ActivityForm initial={editTarget} onSubmit={handleEdit} loading={saving} />}
      </Modal>
    </div>
  )
}
