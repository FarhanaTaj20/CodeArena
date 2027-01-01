
import { Link } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function Topbar() {
  const { user } = useAuth()

  const displayName =
    user?.username ||
    user?.name ||
    user?.email?.split('@')[0] ||
    'Student'

  const role = user?.role || 'STUDENT'

  const initials = displayName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'S'

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-end border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-5 sm:px-8">

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        {/* Notifications */}
        <Link
          to="/notifications"
          aria-label="Open notifications"
          title="Notifications"
          className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-2.5 text-[var(--text-secondary)] transition hover:border-[var(--color-lime)] hover:text-[var(--color-lime)]"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--color-coral)]" />
        </Link>

        {/* Profile */}
        <Link
          to="/profile"
          aria-label="Open my profile"
          className="flex items-center gap-2 rounded-xl transition hover:opacity-80"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-medium)] bg-[var(--bg-elevated)] text-sm font-bold text-[var(--color-lime)]">
            {initials}
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-[130px] truncate text-sm font-semibold text-[var(--text-primary)]">
              {displayName}
            </p>

            <p className="text-xs text-[var(--text-secondary)]">
              {role}
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-[var(--text-secondary)] sm:block"
          />
        </Link>

      </div>
    </header>
  )
}

export default Topbar
