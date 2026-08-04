import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminNav from '../../components/admin/AdminNav'
import Spinner from '../../components/shared/Spinner'
import { useToast } from '../../components/shared/Toast'
import { useChurch } from '../../context/ChurchContext'
import { createChurch, getChurchByChurchId } from '../../lib/db'

export default function AdminChurchSelection() {
  const [mode, setMode] = useState('join')
  const [name, setName] = useState('')
  const [churchId, setChurchId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { selectChurch } = useChurch()
  const { show, ToastContainer } = useToast()

  async function handleJoin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const normalizedId = churchId.trim().toUpperCase()
      if (!normalizedId) throw new Error('Enter a church/conference ID.')
      const church = await getChurchByChurchId(normalizedId)
      if (!church) throw new Error('Church/Conference not found.')
      selectChurch(church.churchId, church.name)
      show('Joined church successfully.', 'success')
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Unable to join church.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const nameTrimmed = name.trim()
      const normalizedId = churchId.trim().toUpperCase()
      if (!nameTrimmed) throw new Error('Enter a church/conference name.')
      if (!normalizedId) throw new Error('Enter a church/conference ID.')
      const church = await createChurch({ name: nameTrimmed, churchId: normalizedId })
      selectChurch(church.churchId, church.name)
      show('Church created and selected.', 'success')
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Unable to create church.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <ToastContainer />
      <div className="admin-page">
        <div className="card max-w-xl mx-auto">
          <h1 className="text-2xl font-display font-bold text-slate-100 mb-2">Select Church / Conference</h1>
          <p className="text-slate-400 mb-6">Choose an existing church or create a new one to continue managing participants and activities.</p>

          <div className="flex gap-2 mb-6">
            <button
              className={`flex-1 py-3 rounded-2xl font-semibold ${mode === 'join' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'}`}
              onClick={() => setMode('join')}
            >
              Join Existing
            </button>
            <button
              className={`flex-1 py-3 rounded-2xl font-semibold ${mode === 'create' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'}`}
              onClick={() => setMode('create')}
            >
              Create New
            </button>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl mb-4">
              {error}
            </div>
          )}

          {mode === 'join' ? (
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="label">Church / Conference ID</label>
                <input
                  className="input"
                  value={churchId}
                  onChange={(e) => setChurchId(e.target.value)}
                  placeholder="e.g. ANBA123"
                  required
                />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? <Spinner size="sm" /> : null}
                {loading ? 'Joining...' : 'Join Church'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Church / Conference Name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Anba Bishoy"
                  required
                />
              </div>
              <div>
                <label className="label">Church / Conference ID</label>
                <input
                  className="input"
                  value={churchId}
                  onChange={(e) => setChurchId(e.target.value)}
                  placeholder="e.g. ANBA123"
                  required
                />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? <Spinner size="sm" /> : null}
                {loading ? 'Creating...' : 'Create Church'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
