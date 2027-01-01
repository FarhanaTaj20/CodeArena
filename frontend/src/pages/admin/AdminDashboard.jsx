
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Code2,
  Trophy,
  FileCode2,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Zap,
  Target,
  Crown,
  RefreshCw,
  BarChart3,
  Clock3,
  Database,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

function formatNumber(value) {
  const number = Number(value ?? 0)
  return Number.isFinite(number) ? number.toLocaleString() : '0'
}

function formatDate(value) {
  if (!value) return '—'

  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function StatCard({ stat, index }) {
  const Icon = stat.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="group rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#B8F36B]/25"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-[#B8F36B]">
          <Icon size={21} />
        </div>
        <div className="rounded-lg bg-white/[0.04] p-2 text-gray-500">
          <TrendingUp size={15} />
        </div>
      </div>

      <p className="mt-5 text-sm text-gray-400">{stat.title}</p>
      <h3 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {stat.value}
      </h3>
      <p className="mt-2 text-xs text-gray-500">{stat.description}</p>
    </motion.div>
  )
}

function AdminDashboard() {
  const { user } = useAuth()

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/analytics/admin/dashboard')

      const data =
        response.data?.data ??
        response.data?.analytics ??
        response.data

      setDashboard(data)
    } catch (err) {
      console.error('Failed to load admin analytics:', err)

      setError(
        err.response?.data?.detail ||
        'Unable to load platform analytics. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const summary = dashboard?.summary ?? {}

  const studentGrowth = dashboard?.student_growth ?? []
  const submissionActivity = dashboard?.submission_activity ?? []
  const verdicts = dashboard?.submission_verdicts ?? []
  const difficulties = dashboard?.problem_difficulty ?? []
  const contestParticipation = dashboard?.contest_participation ?? []
  const dailyActivity = dashboard?.daily_activity ?? []

  const displayName =
    user?.full_name ||
    user?.name ||
    user?.username ||
    user?.email?.split('@')[0] ||
    'Administrator'

  const lastSevenDays = useMemo(
    () => dailyActivity.slice(-7),
    [dailyActivity]
  )

  const maxDailySubmissions = Math.max(
    1,
    ...lastSevenDays.map((item) => Number(item.submissions ?? 0))
  )

  const acceptedRate = summary.total_submissions
    ? (Number(summary.accepted_submissions ?? 0) /
        Number(summary.total_submissions)) *
      100
    : 0

  const activeRate = summary.total_users
    ? (Number(summary.active_users ?? 0) /
        Number(summary.total_users)) *
      100
    : 0

  const publishedRate = summary.total_problems
    ? (Number(summary.published_problems ?? 0) /
        Number(summary.total_problems)) *
      100
    : 0

  const stats = [
    {
      title: 'Total Students',
      value: loading ? '—' : formatNumber(summary.total_students),
      description: 'Registered student accounts',
      icon: Users,
    },
    {
      title: 'Published Problems',
      value: loading ? '—' : formatNumber(summary.published_problems),
      description: 'Available coding challenges',
      icon: Code2,
    },
    {
      title: 'Total Submissions',
      value: loading ? '—' : formatNumber(summary.total_submissions),
      description: 'All recorded submissions',
      icon: FileCode2,
    },
    {
      title: 'Total Contests',
      value: loading ? '—' : formatNumber(summary.total_contests),
      description: 'Created platform contests',
      icon: Trophy,
    },
  ]

  const overview = [
    {
      name: 'Accepted submissions',
      value: acceptedRate,
      color: 'bg-[#B8F36B]',
    },
    {
      name: 'Active users',
      value: activeRate,
      color: 'bg-blue-400',
    },
    {
      name: 'Published problems',
      value: publishedRate,
      color: 'bg-purple-400',
    },
  ]

  const totalVerdicts = verdicts.reduce(
    (total, item) => total + Number(item.count ?? 0),
    0
  )

  const totalDifficulty = difficulties.reduce(
    (total, item) => total + Number(item.count ?? 0),
    0
  )

  const latestGenerated = dashboard?.generated_at
    ? new Date(dashboard.generated_at).toLocaleString()
    : null

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Here's what's happening across CodeArena."
    >
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* Welcome */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-[#B8F36B]/15 bg-gradient-to-br from-[#17251A] via-[#101B18] to-[#0A1117] p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#B8F36B]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#B8F36B]" />
                <span className="text-xs font-bold tracking-[0.18em] text-[#B8F36B]">
                  ADMIN CONTROL CENTER
                </span>
              </div>

              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Welcome back, {displayName}!
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
                Monitor your platform, manage students and keep the CodeArena
                community growing.
              </p>
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#B8F36B]/20 bg-[#B8F36B]/10 text-[#B8F36B]">
              <Crown size={32} />
            </div>
          </div>
        </motion.section>

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle size={19} className="mt-0.5 shrink-0 text-red-400" />
              <p className="text-sm text-red-300">{error}</p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 text-sm font-semibold text-[#B8F36B] hover:underline disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Platform Statistics
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Live figures from your platform database
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-gray-400 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B] disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => (
              <StatCard key={stat.title} stat={stat} index={index} />
            ))}
          </div>
        </section>

        {/* Daily activity and platform overview */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Daily Submission Activity
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Actual submissions recorded over the last seven days
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-[#B8F36B]">
                <BarChart3 size={19} />
              </div>
            </div>

            <div className="mb-5 flex items-center gap-2 text-xs text-gray-400">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B8F36B]" />
              Submissions
            </div>

            <div className="flex h-[230px] items-end justify-between gap-2 border-b border-white/[0.07] sm:gap-5">
              {lastSevenDays.map((item, index) => {
                const count = Number(item.submissions ?? 0)
                const height = (count / maxDailySubmissions) * 100

                return (
                  <div
                    key={item.date}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-full w-full items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 0.7, delay: index * 0.06 }}
                        className="w-full max-w-9 rounded-t-md bg-[#B8F36B]"
                        title={`${count} submissions`}
                      />
                    </div>

                    <span className="pb-3 text-[10px] text-gray-500 sm:text-xs">
                      {formatDate(item.date)}
                    </span>
                  </div>
                )
              })}

              {!loading && lastSevenDays.length === 0 && (
                <div className="flex w-full items-center justify-center pb-12 text-sm text-gray-500">
                  No daily activity data available yet.
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
              <span>
                Total in period:{' '}
                <strong className="text-white">
                  {formatNumber(
                    lastSevenDays.reduce(
                      (total, item) =>
                        total + Number(item.submissions ?? 0),
                      0
                    )
                  )}
                </strong>
              </span>
              <span>Daily database records</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Platform Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Database statistics
                </p>
              </div>
              <Activity size={20} className="text-[#B8F36B]" />
            </div>

            <div className="space-y-6">
              {overview.map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="text-gray-400">{item.name}</span>
                    <span className="font-semibold text-white">
                      {loading ? '—' : `${item.value.toFixed(1)}%`}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-700`}
                      style={{
                        width: `${loading ? 0 : Math.min(100, item.value)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-[#B8F36B]/10 bg-[#B8F36B]/[0.05] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#B8F36B]">
                <Database size={17} />
                Database analytics
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Figures are calculated from registered users, problems and
                recorded submissions.
              </p>
            </div>
          </div>
        </section>

        {/* Verdict and difficulty distribution */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">
                Submission Verdicts
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Distribution of recorded submission results
              </p>
            </div>

            <div className="mb-5 rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-400">Total evaluated results</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? '—' : formatNumber(totalVerdicts)}
              </p>
            </div>

            <div className="space-y-4">
              {verdicts.map((item) => {
                const percentage = totalVerdicts
                  ? (Number(item.count ?? 0) / totalVerdicts) * 100
                  : 0

                return (
                  <div key={item.verdict}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="text-gray-300">
                        {String(item.verdict).replaceAll('_', ' ')}
                      </span>
                      <span className="font-semibold text-white">
                        {formatNumber(item.count)}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#B8F36B]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}

              {!loading && verdicts.length === 0 && (
                <p className="py-5 text-center text-sm text-gray-500">
                  No submission verdicts recorded yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">
                Problem Difficulty
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Published problem distribution
              </p>
            </div>

            <div className="mb-5 rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-400">Published problems</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? '—' : formatNumber(totalDifficulty)}
              </p>
            </div>

            <div className="space-y-5">
              {difficulties.map((item) => {
                const percentage = totalDifficulty
                  ? (Number(item.count ?? 0) / totalDifficulty) * 100
                  : 0

                const difficulty = String(item.difficulty).toLowerCase()

                const color =
                  difficulty === 'easy'
                    ? 'bg-[#B8F36B]'
                    : difficulty === 'medium'
                      ? 'bg-amber-400'
                      : 'bg-red-400'

                return (
                  <div key={item.difficulty}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="capitalize text-gray-300">
                        {difficulty}
                      </span>
                      <span className="font-semibold text-white">
                        {formatNumber(item.count)}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}

              {!loading && difficulties.length === 0 && (
                <p className="py-5 text-center text-sm text-gray-500">
                  No published problem data available.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Contest participation */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Contest Participation
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monthly contest registrations over the last 12 months
              </p>
            </div>

            <Trophy size={21} className="text-[#B8F36B]" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {contestParticipation.map((item) => (
              <div
                key={item.month}
                className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-3"
              >
                <p className="text-xs text-gray-500">
                  {new Date(`${item.month}-02T00:00:00`).toLocaleDateString(
                    undefined,
                    { month: 'short', year: '2-digit' }
                  )}
                </p>

                <p className="mt-2 text-xl font-bold text-white">
                  {formatNumber(item.participants)}
                </p>

                <p className="mt-1 text-[11px] text-gray-500">
                  Registrations
                </p>
              </div>
            ))}

            {!loading && contestParticipation.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm text-gray-500">
                No contest participation data available yet.
              </p>
            )}
          </div>
        </section>

        {/* Student growth information */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
              <Users size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">
                Student Growth
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Registered student account history
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-500">Total students</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? '—' : formatNumber(summary.total_students)}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-500">New students in period</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading
                  ? '—'
                  : formatNumber(
                      studentGrowth.reduce(
                        (total, item) =>
                          total + Number(item.new_students ?? 0),
                        0
                      )
                    )}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-500">Active users</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? '—' : formatNumber(summary.active_users)}
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-3 border-t border-white/[0.06] py-5 text-xs text-gray-600 sm:flex-row">
          <div>
            <p>© 2026 CodeArena Admin Panel. All rights reserved.</p>
            {latestGenerated && (
              <p className="mt-1 flex items-center gap-1">
                <Clock3 size={12} />
                Analytics generated: {latestGenerated}
              </p>
            )}
          </div>

          <p className="flex items-center gap-2">
            <Zap size={13} className="text-[#B8F36B]" />
            Code. Compete. Grow.
          </p>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminDashboard
