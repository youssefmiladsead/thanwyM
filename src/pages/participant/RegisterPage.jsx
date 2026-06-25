import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { registerParticipant } from '../../lib/db'
import Spinner from '../../components/shared/Spinner'
import { useToast } from '../../components/shared/Toast'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { show, ToastContainer } = useToast()

  // Restore saved participant
  useEffect(() => {
    const saved = localStorage.getItem('participantId')
    if (saved) navigate(`/profile/${saved}`)
  }, [navigate])

  async function handleRegister(e) {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) return
    setLoading(true)
    try {
      const participant = await registerParticipant({ name: name.trim(), phone: phone.trim() })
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

      {/* Header */}
      <header className="px-4 pt-8 pb-6 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-2xl shadow-sky-500/30 mb-4">
          ✝
        </div>
        <h1 className="text-2xl font-display font-bold text-slate-100">Church Conference</h1>
        <p className="text-slate-400 text-sm mt-1">Register to join the experience</p>
      </header>

      {/* Form */}
      <div className="flex-1 px-4 max-w-sm mx-auto w-full">
        <div className="card animate-slide-up">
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
