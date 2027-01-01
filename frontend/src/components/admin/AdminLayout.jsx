
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard,
  Users,
  Code2,
  Trophy,
  FileCode2,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Search,
  ChevronRight,
  Command,
  ArrowLeft,
  BarChart3,
  ShieldAlert,
  Activity,
  Settings,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navigation = [
  {
    title: 'OVERVIEW',
    items: [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { name: 'Users', path: '/admin/users', icon: Users },
      { name: 'Problems', path: '/admin/problems', icon: Code2 },
      { name: 'Contests', path: '/admin/contests', icon: Trophy },
      { name: 'Submissions', path: '/admin/submissions', icon: FileCode2 },
      { name: 'Moderation', path: '/admin/moderation', icon: ShieldAlert },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { name: 'System Health', path: '/admin/system-health', icon: Activity },
      { name: 'Settings', path: '/admin/settings', icon: Settings },
    ],
  },
]

function AdminLayout({
  children,
  title = 'Admin Dashboard',
  subtitle = 'Manage your CodeArena platform.',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const isDashboard = location.pathname === '/admin'

  const adminName =
    user?.full_name ||
    user?.username ||
    user?.name ||
    'Administrator'

  const handleLogout = async () => {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#05090D] text-white">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#080E13] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/[0.07] px-6">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F36B] text-[#05090D]">
              <Code2 size={23} strokeWidth={2.5} />
            </div>

            <div className="text-left">
              <p className="text-xl font-bold tracking-tight">
                Code<span className="text-[#B8F36B]">Arena</span>
              </p>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#B8F36B]">
                ADMIN PANEL
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/5 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-white/[0.07] p-5">
          <div className="flex items-center gap-3 rounded-xl border border-[#B8F36B]/15 bg-[#B8F36B]/[0.06] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B8F36B]/15 text-[#B8F36B]">
              <ShieldCheck size={21} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {adminName}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Administrator
              </p>
            </div>

            <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#B8F36B]" />
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.2em] text-gray-600">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/admin'}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                          isActive
                            ? 'border border-[#B8F36B]/20 bg-[#B8F36B]/10 text-[#B8F36B]'
                            : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={19} />
                          <span className="flex-1">{item.name}</span>
                          {isActive && <ChevronRight size={16} />}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-[270px]">
        <header className="sticky top-0 z-30 flex min-h-[82px] items-center justify-between gap-3 border-b border-white/[0.07] bg-[#05090D]/90 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-white/10 p-2.5 text-gray-300 hover:bg-white/5 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-white sm:text-xl">
                {title}
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            {!isDashboard && (
              <button
                type="button"
                onClick={() => {
                  navigate('/admin')
                  setSidebarOpen(false)
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#B8F36B]/25 bg-[#B8F36B]/[0.07] px-3 py-2.5 text-xs font-semibold text-[#B8F36B] transition-all hover:-translate-y-0.5 hover:border-[#B8F36B]/50 hover:bg-[#B8F36B]/15 sm:px-4 sm:text-sm"
              >
                <ArrowLeft size={16} />
                <span>Back to Dashboard</span>
              </button>
            )}

            <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 md:flex">
              <Search size={15} className="text-gray-500" />
              <span className="text-xs text-gray-500">
                Admin workspace
              </span>
              <Command size={13} className="ml-3 text-gray-600" />
              <span className="text-xs text-gray-600">K</span>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#B8F36B]/20 bg-[#B8F36B]/10 text-[#B8F36B]">
              <ShieldCheck size={20} />
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-82px)] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
