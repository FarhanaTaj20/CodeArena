
import { useCallback, useEffect, useState } from 'react'
import {
  Code2,
  Trophy,
  Target,
  ArrowUpRight,
  Clock3,
  ChevronRight,
  CheckCircle2,
  CircleDot,
  Zap,
  BookOpen,
  TrendingUp,
  Medal,
  Play,
  Star,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const quickLinks = [
  {
    label: 'Practice Problems',
    description: 'Improve your coding skills',
    icon: Code2,
    path: '/problems',
    color: 'text-[#B8F36B]',
    bg: 'bg-[#B8F36B]/10',
  },
  {
    label: 'Contests',
    description: 'Challenge yourself',
    icon: Trophy,
    path: '/contests',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
  },
  {
    label: 'Leaderboard',
    description: 'See your competition',
    icon: Medal,
    path: '/leaderboard',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
  },
  {
    label: 'Submissions',
    description: 'Review your attempts',
    icon: Clock3,
    path: '/submissions',
    color: 'text-gray-300',
    bg: 'bg-white/10',
  },
]

const primaryButtonClass =
  'inline-flex items-center gap-2 rounded-xl !bg-[#A7D957] px-5 py-3 text-sm font-bold !text-[#11150B] transition hover:!bg-[#B8E875] hover:-translate-y-0.5'

function formatNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toLocaleString() : '0'
}

function StudentDashboard() {
  const { user } = useAuth()

  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const displayName =
    user?.full_name ||
    user?.name ||
    user?.username ||
    user?.email?.split('@')[0] ||
    'Student'

  const loadStatistics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const response = await api.get('/statistics/me')

      const data =
        response.data?.statistics ??
        response.data?.data ??
        response.data

      setStatistics(data || {})
    } catch (err) {
      console.error('Failed to load student statistics:', err)

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to load your statistics. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadStatistics()

  }, [loadStatistics])

  const solved = Number(statistics?.problems_solved ?? 0)
  const submissions = Number(statistics?.total_submissions ?? 0)
  const accepted = Number(statistics?.accepted_submissions ?? 0)
  const wrong = Number(statistics?.wrong_submissions ?? 0)
  const contests = Number(statistics?.contests_participated ?? 0)
  const totalScore = Number(statistics?.total_score ?? 0)

  const acceptanceRate = Number(statistics?.acceptance_rate ?? 0)

  const safeAcceptanceRate = Number.isFinite(acceptanceRate)
    ? Math.max(0, Math.min(100, acceptanceRate))
    : 0

  const stats = [
    {
      label: 'Problems Solved',
      value: loading ? '—' : formatNumber(solved),
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'text-[#B8F36B]',
      bg: 'bg-[#B8F36B]/10',
    },
    {
      label: 'Total Submissions',
      value: loading ? '—' : formatNumber(submissions),
      description: 'Code submissions made',
      icon: Code2,
      color: 'text-gray-300',
      bg: 'bg-white/10',
    },
    {
      label: 'Acceptance Rate',
      value: loading ? '—' : `${safeAcceptanceRate.toFixed(1)}%`,
      description: 'Accepted submissions',
      icon: Target,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
    },
    {
      label: 'Contests Participated',
      value: loading ? '—' : formatNumber(contests),
      description: 'Registered contests',
      icon: Trophy,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
    },
  ]

  return (
    <DashboardLayout>
      <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* Welcome */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#172018] via-[#111713] to-[#101512] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#B8F36B]/[0.07] blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#B8F36B]">
                  <Zap size={15} />
                  YOUR CODING JOURNEY
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome back, {displayName}!
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
                  Every problem you solve makes you a better developer.
                  Keep learning, practicing, and competing.
                </p>

                <Link to="/problems" className={`${primaryButtonClass} mt-6`}>
                  <Play size={16} fill="currentColor" />
                  Start Practicing
                  <ArrowUpRight size={16} />
                </Link>
              </div>

              <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-3xl border border-[#B8F36B]/10 bg-[#B8F36B]/[0.06] sm:flex">
                <Code2 size={64} className="text-[#B8F36B]" strokeWidth={1.2} />
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Your Statistics
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your progress from actual submissions
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadStatistics(true)}
                disabled={loading || refreshing}
                className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-semibold text-gray-400 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={refreshing || loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>

            {error && (
              <div className="mb-4 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm text-red-300">
                  <AlertCircle size={17} />
                  {error}
                </div>

                <button
                  type="button"
                  onClick={() => loadStatistics(true)}
                  className="text-left text-sm font-semibold text-[#B8F36B] hover:underline"
                >
                  Try again
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/[0.07] bg-[#141916] p-5 transition hover:border-white/[0.13]"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                        <Icon size={21} className={stat.color} />
                      </div>
                      <TrendingUp size={17} className="text-gray-600" />
                    </div>

                    <p className="mt-5 text-2xl font-bold text-white">
                      {stat.value}
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-300">
                      {stat.label}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {stat.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Submission Overview */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#141916] p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Submission Overview
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Accepted and total submissions
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F36B]/10">
                  <Target size={19} className="text-[#B8F36B]" />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/[0.05] bg-[#0E1310] p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <CheckCircle2 size={16} className="text-[#B8F36B]" />
                    Accepted
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {loading ? '—' : formatNumber(accepted)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.05] bg-[#0E1310] p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <CircleDot size={16} className="text-gray-400" />
                    Total
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {loading ? '—' : formatNumber(submissions)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.05] bg-[#0E1310] p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <AlertCircle size={16} className="text-red-400" />
                    Wrong Submissions
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {loading ? '—' : formatNumber(wrong)}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.05] bg-[#0E1310] p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Star size={16} className="text-amber-400" />
                    Total Score
                  </div>

                  <p className="mt-3 text-2xl font-bold text-white">
                    {loading ? '—' : formatNumber(totalScore)}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-gray-500">Acceptance rate</span>
                  <span className="font-semibold text-[#B8F36B]">
                    {loading ? '—' : `${safeAcceptanceRate.toFixed(1)}%`}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-[#B8F36B] transition-all duration-700"
                    style={{
                      width: `${loading ? 0 : safeAcceptanceRate}%`,
                    }}
                  />
                </div>
              </div>

              <Link
                to="/submissions"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#B8F36B] transition hover:gap-3"
              >
                View submission history
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#B8F36B]/10 bg-gradient-to-br from-[#1B2618] to-[#111713] p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10">
                  <Star size={21} className="text-[#B8F36B]" />
                </div>

                <h2 className="mt-5 text-lg font-bold text-white">
                  Keep Growing
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Build consistency by solving problems, exploring new
                  concepts, and participating in coding contests.
                </p>
              </div>

              <Link
                to="/problems"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-[#B8F36B]/20 bg-[#B8F36B]/10 px-4 py-3 text-sm font-semibold text-[#B8F36B] transition hover:bg-[#B8F36B]/15"
              >
                Explore Problems
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          {/* Quick Access */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white">
                Quick Access
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Jump straight into your next activity
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickLinks.map((item) => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className="group flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#141916] p-5 transition hover:-translate-y-0.5 hover:border-white/[0.15]"
                  >
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.bg}`}>
                      <Icon size={22} className={item.color} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.description}
                      </p>
                    </div>

                    <ChevronRight
                      size={18}
                      className="text-gray-600 transition group-hover:translate-x-1 group-hover:text-[#B8F36B]"
                    />
                  </Link>
                )
              })}
            </div>
          </section>

          {/* Next Steps */}
          <section className="rounded-2xl border border-white/[0.07] bg-[#141916] p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#B8F36B]">
                  <BookOpen size={16} />
                  YOUR NEXT STEP
                </div>

                <h2 className="mt-2 text-xl font-bold text-white">
                  Ready for another challenge?
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Choose a problem, write your solution, and submit your code.
                </p>
              </div>

              <Link
                to="/problems"
                className={`${primaryButtonClass} shrink-0 justify-center`}
              >
                Browse Problems
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

        </div>
      </div>
    </DashboardLayout>
  )
}

export default StudentDashboard
