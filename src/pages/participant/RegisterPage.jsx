import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerParticipant, getChurchByChurchId } from '../../lib/db'
import Spinner from '../../components/shared/Spinner'
import { useToast } from '../../components/shared/Toast'
import { useChurch } from '../../context/ChurchContext'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [churchCode, setChurchCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [loading, setLoading] = useState(false)
  const [joining, setJoining] = useState(false)
  const navigate = useNavigate()
  const { church, selectChurch, clearChurch } = useChurch()
  const { show, ToastContainer } = useToast()

  useEffect(() => {
    const saved = localStorage.getItem('participantId')
    if (saved && church) navigate(`/profile/${saved}`)
  }, [navigate, church])

  async function handleJoinChurch(e) {
    e.preventDefault()
    setJoinError('')
    setJoining(true)
    try {
      const normalizedId = churchCode.trim().toUpperCase()
      if (!normalizedId) throw new Error('Enter a church/conference ID.')
      const found = await getChurchByChurchId(normalizedId)
      if (!found) throw new Error('Church/Conference not found.')
      selectChurch(found.churchId, found.name)
      show('Church selected. Complete registration to continue.', 'success')
    } catch (err) {
      setJoinError(err.message || 'Unable to join church.')
    } finally {
      setJoining(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    if (!name.trim() || !phone.trim() || !church) return
    setLoading(true)
    try {
      const participant = await registerParticipant({
        name: name.trim(),
        phone: phone.trim(),
        churchId: church.churchId,
      })
      localStorage.setItem('participantId', participant.id)
      if (participant.alreadyExists) {
        show('Welcome back! Found your existing registration.', 'info')
      } else {
        show('Registration successful!', 'success')
      }
      navigate(`/profile/${participant.id}`)
    } catch (err) {
      show('Registration failed. Please try again.', 'error')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <ToastContainer />

      <header className="px-4 pt-8 pb-6 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-2xl shadow-sky-500/30 mb-4">
          ✝
        </div>
        <h1 className="text-2xl font-display font-bold text-slate-100">مؤتمر 2026</h1>
        <p className="text-slate-400 text-sm mt-1">Register to join the experience</p>
      </header>

      <div className="flex-1 px-4 max-w-sm mx-auto w-full">
        {!church ? (
          <div className="card animate-slide-up">
            <h2 className="text-lg font-semibold text-slate-100 mb-4">Join Your Church / Conference</h2>
            <form onSubmit={handleJoinChurch} className="space-y-4">
              <div>
                <label className="label">Church / Conference ID</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. ANBA123"
                  value={churchCode}
                  onChange={(e) => setChurchCode(e.target.value)}
                  required
                />
              </div>
              {joinError && <p className="text-red-400 text-sm">{joinError}</p>}
              <button type="submit" className="btn-primary w-full" disabled={joining}>
                {joining ? <Spinner size="sm" /> : null}
                {joining ? 'Joining...' : 'Join Church'}
              </button>
            </form>
            <p className="text-slate-500 text-xs mt-6">
              Don't have an ID? Ask your admin to share the church/conference code.
            </p>
          </div>
        ) : (
          <div className="card animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Selected Church</p>
                <p className="text-lg font-semibold text-slate-100">{church.name}</p>
                <p className="text-slate-500 text-xs">{church.churchId}</p>
              </div>
              <button
                type="button"
                onClick={() => clearChurch()}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Change
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="label">Phone Number</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  autoComplete="tel"
                />
              </div>

              <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
                {loading ? <Spinner size="sm" /> : null}
                {loading ? 'Registering...' : 'Register & Get QR Code'}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-slate-500 text-xs mt-6">
          Already registered? Your QR code will appear automatically.
        </p>

        <div className="mt-8 text-center">
          <Link to="/leaderboard" className="text-sky-400 text-sm hover:text-sky-300 transition-colors">
            View Leaderboard →
          </Link>
        </div>
      </div>
    </div>
  )
}
