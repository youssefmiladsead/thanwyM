import { Link, useLocation } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../../lib/firebase'

const navItems = [
  { path: '/admin', label: 'Home', icon: '⊞' },
  { path: '/admin/activities', label: 'Activities', icon: '📋' },
  { path: '/admin/challenges', label: 'Challenges', icon: '🏆' },
  { path: '/admin/participants', label: 'People', icon: '👥' },
  { path: '/admin/teams', label: 'Teams', icon: '🎨' },
  { path: '/admin/rankings', label: 'Rankings', icon: '📊' },
]

export default function AdminNav() {
  const { pathname } = useLocation()

  return (
    <>
      {/* Top header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-sky-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">✝</div>
          <span className="font-display font-bold text-slate-100">Admin Panel</span>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
        >
          Sign out
        </button>
      </header>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-sm border-t border-slate-800">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const active = item.path === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all ${
                  active
                    ? 'text-sky-400 bg-sky-500/10'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
