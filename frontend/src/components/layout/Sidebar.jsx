
import { useState } from 'react'
import {
  LayoutDashboard,
  Code2,
  FileCode2,
  Trophy,
  BarChart3,
  Users,
  UserRound,
  Settings,
  LogOut,
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navigation = [
  {
    title: 'WORKSPACE',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { label: 'Problems', icon: Code2, path: '/problems' },
      { label: 'Submissions', icon: FileCode2, path: '/submissions' },
    ],
  },
  {
    title: 'COMPETITION',
    items: [
      { label: 'Contests', icon: Trophy, path: '/contests' },
      { label: 'Leaderboard', icon: BarChart3, path: '/leaderboard' },
    ],
  },
  {
    title: 'COMMUNITY',
    items: [
    { label: 'Help & Support', icon: Users, path: '/help-support' },
    ],
  },
]

function Sidebar() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    if (signingOut) return

    setSigningOut(true)

    try {
      await logout()
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      navigate('/login', { replace: true })
      setSigningOut(false)
    }
  }

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
      isActive
        ? 'bg-[var(--accent-lime-soft)] text-[var(--color-lime)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
    }`

  return (
    <aside className="flex h-screen w-[250px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]">

      {/* Brand */}
      <div className="flex h-[76px] shrink-0 items-center border-b border-[var(--border-subtle)] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-lime)] text-[var(--color-obsidian)]">
            <Code2 size={21} strokeWidth={2.5} />
          </div>

          <span className="text-lg font-extrabold tracking-tight">
            Code<span className="text-[var(--color-lime)]">Arena</span>
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-xs font-bold tracking-[0.18em] text-[var(--text-secondary)]">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    end={item.path === '/dashboard'}
                    className={navClass}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon size={19} strokeWidth={1.8} />
                        <span>{item.label}</span>

                        {isActive && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--color-lime)]" />
                        )}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="shrink-0 space-y-1 border-t border-[var(--border-subtle)] p-4">
        <NavLink to="/profile" className={navClass}>
          <UserRound size={19} />
          My Profile
        </NavLink>

        <NavLink to="/settings" className={navClass}>
          <Settings size={19} />
          Settings
        </NavLink>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[var(--color-coral)] transition hover:bg-[var(--accent-coral-soft)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={19} />
          {signingOut ? 'Signing Out...' : 'Sign Out'}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
