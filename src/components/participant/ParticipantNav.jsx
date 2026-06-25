import { Link, useLocation } from 'react-router-dom'

export default function ParticipantNav({ participantId }) {
  const { pathname } = useLocation()

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 px-4 py-3 flex items-center gap-3">
        <div className="w-7 h-7 bg-sky-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">✝</div>
        <span className="font-display font-bold text-slate-100">Church Conference</span>
      </header>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-sm border-t border-slate-800">
        <div className="flex items-center justify-around px-2 py-2">
          {participantId && (
            <Link
              to={`/profile/${participantId}`}
              className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all ${
                pathname.startsWith('/profile') ? 'text-sky-400 bg-sky-500/10' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className="text-lg">👤</span>
              <span className="text-[10px] font-medium">My Profile</span>
            </Link>
          )}
          <Link
            to="/leaderboard"
            className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all ${
              pathname === '/leaderboard' ? 'text-sky-400 bg-sky-500/10' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-lg">🏆</span>
            <span className="text-[10px] font-medium">Leaderboard</span>
          </Link>
          <Link
            to="/"
            className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all ${
              pathname === '/' ? 'text-sky-400 bg-sky-500/10' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-lg">🏠</span>
            <span className="text-[10px] font-medium">Home</span>
          </Link>
        </div>
      </nav>
    </>
  )
}
