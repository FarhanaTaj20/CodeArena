
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Trophy,
  ArrowLeft,
  Plus,
  Search,
  CalendarDays,
  Users,
  Clock3,
  CheckCircle2,
  Pencil,
  Eye,
  X,
  CalendarClock,
  Globe,
  Lock,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Save,
} from 'lucide-react'
import api from '../../services/api'

const PAGE_SIZE = 20

const EMPTY_FORM = {
  title: '',
  slug: '',
  description: '',
  contest_type: 'admin_created',
  status: 'draft',
  start_date: '',
  start_time: '10:00',
  end_date: '',
  end_time: '12:00',
  registration_opens_date: '',
  registration_opens_time: '10:00',
  registration_closes_date: '',
  registration_closes_time: '09:00',
  max_participants: '',
  is_public: true,
}

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Live' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const TYPE_OPTIONS = [
  { value: 'admin_created', label: 'Admin Created' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'auto_generated', label: 'Auto Generated' },
  { value: 'recurring', label: 'Recurring' },
]

const STATUS_STYLES = {
  draft: 'bg-amber-400/10 text-amber-300 border-amber-400/20',
  scheduled: 'bg-sky-400/10 text-sky-300 border-sky-400/20',
  ongoing: 'bg-lime-400/10 text-lime-300 border-lime-400/20',
  completed: 'bg-white/5 text-white/55 border-white/10',
  cancelled: 'bg-rose-400/10 text-rose-300 border-rose-400/20',
}

function getErrorMessage(error) {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function formatDate(value) {
  if (!value) return 'Not set'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not set'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value) {
  if (!value) return 'Not set'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not set'

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function toLocalInput(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const pad = (number) => String(number).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function combineDateTime(date, time) {
  if (!date || !time) return null

  const value = new Date(`${date}T${time}`)

  if (Number.isNaN(value.getTime())) return null

  return value.toISOString()
}

function splitDateTime(value) {
  if (!value) return { date: '', time: '' }

  const local = toLocalInput(value)

  if (!local) return { date: '', time: '' }

  return {
    date: local.slice(0, 10),
    time: local.slice(11, 16),
  }
}

function generateSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200)
}

function getStatusLabel(status) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label || status
}

function StatCard({ label, value, icon: Icon, color, bg, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/55">{label}</span>
        <div className={`rounded-xl p-2.5 ${bg}`}>
          <Icon size={19} className={color} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-white">{value}</p>
    </motion.div>
  )
}

function FormField({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium text-white/70">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full rounded-xl border border-white/10 bg-[#060C11] px-4 py-3 text-sm text-white outline-none transition focus:border-lime-300/50'

function DateTimeFields({
  title,
  date,
  time,
  onDateChange,
  onTimeChange,
  required = false,
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <FormField label={`${title} date`}>
        <input
          required={required}
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className={inputClass}
        />
      </FormField>

      <FormField label={`${title} time`}>
        <input
          required={required}
          type="time"
          value={time}
          onChange={(event) => onTimeChange(event.target.value)}
          className={inputClass}
        />
      </FormField>
    </div>
  )
}

export default function AdminContests() {
  const navigate = useNavigate()
  const [contests, setContests] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    completed: 0,
    ongoing: 0,
  })

  const [registrationCounts, setRegistrationCounts] = useState({})

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [detailsContest, setDetailsContest] = useState(null)
  const [editingContest, setEditingContest] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [registrationsLoading, setRegistrationsLoading] = useState(false)
  const [registrations, setRegistrations] = useState([])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const fetchStats = useCallback(async () => {
    try {
      const requests = [
        api.get('/admin/contests', {
          params: { page: 1, page_size: 1 },
        }),
        ...['scheduled', 'completed', 'ongoing'].map((status) =>
          api.get('/admin/contests', {
            params: {
              page: 1,
              page_size: 1,
              contest_status: status,
            },
          })
        ),
      ]

      const responses = await Promise.all(requests)

      setStats({
        total: responses[0].data.total || 0,
        scheduled: responses[1].data.total || 0,
        completed: responses[2].data.total || 0,
        ongoing: responses[3].data.total || 0,
      })
    } catch {
      // The contest list remains usable if summary requests fail.
    }
  }, [])

  const fetchRegistrationCounts = useCallback(async (items) => {
    if (!items.length) {
      setRegistrationCounts({})
      return
    }

    const results = await Promise.all(
      items.map(async (contest) => {
        try {
          const response = await api.get(
            `/admin/contests/${contest.id}/registrations`,
            {
              params: {
                page: 1,
                page_size: 1,
                registration_status: 'registered',
              },
            }
          )

          return [contest.id, response.data.total || 0]
        } catch {
          return [contest.id, null]
        }
      })
    )

    setRegistrationCounts(Object.fromEntries(results))
  }, [])

  const fetchContests = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      try {
        const params = {
          page,
          page_size: PAGE_SIZE,
        }

        if (search.trim()) params.search = search.trim()
        if (statusFilter !== 'All') params.contest_status = statusFilter
        if (typeFilter !== 'All') params.contest_type = typeFilter

        const response = await api.get('/admin/contests', { params })
        const items = response.data.items || []

        setContests(items)
        setTotal(response.data.total || 0)

        fetchRegistrationCounts(items)
      } catch (requestError) {
        setError(getErrorMessage(requestError))
        setContests([])
        setTotal(0)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [page, search, statusFilter, typeFilter, fetchRegistrationCounts]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContests()
    }, 300)

    return () => clearTimeout(timer)
  }, [fetchContests])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const visibleContests = useMemo(() => contests, [contests])

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const openCreate = () => {
    setEditingContest(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (contest) => {
    const start = splitDateTime(contest.start_at)
    const end = splitDateTime(contest.end_at)

    setEditingContest(contest)

    // The admin list API does not return description, registration
    // windows or max_participants. Do not overwrite those fields.
    setForm({
      ...EMPTY_FORM,
      title: contest.title || '',
      slug: contest.slug || '',
      contest_type: contest.contest_type || 'admin_created',
      status: contest.status || 'draft',
      start_date: start.date,
      start_time: start.time || '10:00',
      end_date: end.date,
      end_time: end.time || '12:00',
      is_public: Boolean(contest.is_public),
    })

    setFormError('')
    setModalOpen(true)
  }

  const validateForm = () => {
    if (form.title.trim().length < 3) {
      return 'Contest title must contain at least 3 characters.'
    }

    const slug = form.slug.trim().toLowerCase()

    if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(slug)) {
      return 'Enter a valid slug using lowercase letters, numbers, hyphens or underscores.'
    }

    const startAt = combineDateTime(form.start_date, form.start_time)
    const endAt = combineDateTime(form.end_date, form.end_time)

    if (!startAt || !endAt) {
      return 'Please provide valid contest start and end date/time.'
    }

    if (new Date(endAt) <= new Date(startAt)) {
      return 'Contest end time must be after its start time.'
    }

    if (!editingContest) {
      const opensAt =
        form.registration_opens_date && form.registration_opens_time
          ? combineDateTime(
              form.registration_opens_date,
              form.registration_opens_time
            )
          : null

      const closesAt =
        form.registration_closes_date && form.registration_closes_time
          ? combineDateTime(
              form.registration_closes_date,
              form.registration_closes_time
            )
          : null

      if (
        opensAt &&
        new Date(opensAt) >= new Date(startAt)
      ) {
        return 'Registration must open before the contest starts.'
      }

      if (
        closesAt &&
        new Date(closesAt) > new Date(startAt)
      ) {
        return 'Registration must close no later than contest start.'
      }

      if (
        opensAt &&
        closesAt &&
        new Date(closesAt) <= new Date(opensAt)
      ) {
        return 'Registration closing time must be after opening time.'
      }

      if (form.max_participants) {
        const maximum = Number(form.max_participants)

        if (!Number.isInteger(maximum) || maximum <= 0) {
          return 'Maximum participants must be a positive whole number.'
        }
      }
    }

    return ''
  }

  const saveContest = async (event) => {
    event.preventDefault()

    const validationError = validateForm()

    if (validationError) {
      setFormError(validationError)
      return
    }

    setSaving(true)
    setFormError('')

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim().toLowerCase(),
      contest_type: form.contest_type,
      status: form.status,
      start_at: combineDateTime(form.start_date, form.start_time),
      end_at: combineDateTime(form.end_date, form.end_time),
      is_public: form.is_public,
    }

    try {
      if (editingContest) {
        // Only update fields available in the list response.
        // This preserves description and registration settings.
        await api.patch(
          `/admin/contests/${editingContest.id}`,
          payload
        )

        setNotice('Contest updated successfully.')
      } else {
        const registrationOpensAt =
          form.registration_opens_date && form.registration_opens_time
            ? combineDateTime(
                form.registration_opens_date,
                form.registration_opens_time
              )
            : null

        const registrationClosesAt =
          form.registration_closes_date && form.registration_closes_time
            ? combineDateTime(
                form.registration_closes_date,
                form.registration_closes_time
              )
            : null

        await api.post('/admin/contests', {
          ...payload,
          description: form.description.trim() || null,
          registration_opens_at: registrationOpensAt,
          registration_closes_at: registrationClosesAt,
          max_participants: form.max_participants
            ? Number(form.max_participants)
            : null,
        })

        setNotice('Contest created successfully.')
      }

      setModalOpen(false)
      setEditingContest(null)

      if (page !== 1) {
        setPage(1)
      } else {
        await fetchContests({ silent: true })
        await fetchStats()
      }
    } catch (requestError) {
      setFormError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (contest, nextStatus) => {
    if (contest.status === 'completed' || contest.status === 'cancelled') {
      setNotice('Completed or cancelled contests cannot be edited.')
      return
    }

    try {
      await api.patch(`/admin/contests/${contest.id}`, {
        status: nextStatus,
      })

      setNotice(
        `${contest.title} status changed to ${getStatusLabel(nextStatus)}.`
      )

      await fetchContests({ silent: true })
      await fetchStats()

      if (detailsContest?.id === contest.id) {
        setDetailsContest({
          ...detailsContest,
          status: nextStatus,
        })
      }
    } catch (requestError) {
      setNotice(getErrorMessage(requestError))
    }
  }

  const openRegistrations = async (contest) => {
    setDetailsContest(contest)
    setRegistrations([])
    setRegistrationsLoading(true)

    try {
      const response = await api.get(
        `/admin/contests/${contest.id}/registrations`,
        {
          params: {
            page: 1,
            page_size: 100,
          },
        }
      )

      setRegistrations(response.data.items || [])
    } catch (requestError) {
      setNotice(getErrorMessage(requestError))
    } finally {
      setRegistrationsLoading(false)
    }
  }

  const totalRegistrations = Object.values(registrationCounts).reduce(
    (sum, count) => sum + (typeof count === 'number' ? count : 0),
    0
  )

  return (
    <div className="space-y-7 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-lime-300">
            ADMINISTRATION / CONTESTS
          </p>

          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Contest Management
          </h1>

          <p className="mt-2 text-sm text-white/50 sm:text-base">
            Create, schedule and manage coding competitions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:border-lime-300/30 hover:bg-white/5 hover:text-lime-300"
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>

          <button
            onClick={() => fetchContests({ silent: true })}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-bold text-[#10170B] transition hover:bg-[#c9ff7b]"
          >
            <Plus size={18} />
            Create Contest
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Contests"
          value={stats.total.toLocaleString()}
          icon={Trophy}
          color="text-lime-300"
          bg="bg-lime-400/10"
          delay={0}
        />

        <StatCard
          label="Scheduled"
          value={stats.scheduled.toLocaleString()}
          icon={CalendarClock}
          color="text-sky-300"
          bg="bg-sky-400/10"
          delay={0.06}
        />

        <StatCard
          label="Completed"
          value={stats.completed.toLocaleString()}
          icon={CheckCircle2}
          color="text-emerald-300"
          bg="bg-emerald-400/10"
          delay={0.12}
        />

        <StatCard
          label="Registrations"
          value={totalRegistrations.toLocaleString()}
          icon={Users}
          color="text-violet-300"
          bg="bg-violet-400/10"
          delay={0.18}
        />
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search contests by title, slug or description..."
              className="w-full rounded-xl border border-white/10 bg-[#080E13] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-lime-300/50"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-white/10 bg-[#080E13] px-4 py-3 text-sm text-white outline-none focus:border-lime-300/50"
          >
            <option value="All">All statuses</option>
            {STATUS_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-white/10 bg-[#080E13] px-4 py-3 text-sm text-white outline-none focus:border-lime-300/50"
          >
            <option value="All">All contest types</option>
            {TYPE_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-lime-300/20 bg-lime-300/[0.07] px-4 py-3 text-sm text-lime-200">
          <span>{notice}</span>

          <button onClick={() => setNotice('')} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-4 text-sm text-rose-200">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Unable to load contests</p>
            <p className="mt-1 text-rose-200/75">{error}</p>
          </div>
          <button
            onClick={() => fetchContests()}
            className="rounded-lg border border-rose-300/20 px-3 py-1.5 text-xs hover:bg-rose-300/10"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035]">
        <div className="flex flex-col justify-between gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">All Contests</h2>

            <p className="mt-1 text-sm text-white/45">
              {total.toLocaleString()} contest(s) found
            </p>
          </div>

          <span className="text-xs text-white/35">
            Live backend data
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center px-5 py-20">
            <LoaderCircle size={30} className="animate-spin text-lime-300" />
            <p className="mt-4 text-sm text-white/45">Loading contests...</p>
          </div>
        ) : visibleContests.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Trophy size={34} className="mx-auto text-white/20" />

            <h3 className="mt-4 text-lg font-semibold text-white">
              No contests found
            </h3>

            <p className="mt-1 text-sm text-white/45">
              Try changing your search or filters, or create a contest.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {visibleContests.map((contest) => {
              const registrationCount = registrationCounts[contest.id]
              const isFinal =
                contest.status === 'completed' ||
                contest.status === 'cancelled'

              return (
                <div
                  key={contest.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.025] xl:flex-row xl:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="rounded-xl bg-lime-300/10 p-3 text-lime-300">
                      <Trophy size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-white">
                        {contest.title}
                      </h3>

                      <p className="mt-1 break-all text-xs text-white/35">
                        {contest.slug}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/45">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(contest.start_at)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {formatDateTime(contest.start_at).split(', ').slice(-1)[0]}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} />
                          {registrationCount === undefined
                            ? 'Loading registrations...'
                            : registrationCount === null
                              ? 'Registrations unavailable'
                              : `${registrationCount} registered`}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          {contest.is_public ? (
                            <Globe size={14} />
                          ) : (
                            <Lock size={14} />
                          )}
                          {contest.is_public ? 'Public' : 'Private'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                        STATUS_STYLES[contest.status] ||
                        'border-white/10 bg-white/5 text-white/60'
                      }`}
                    >
                      {getStatusLabel(contest.status)}
                    </span>

                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/65">
                      {TYPE_OPTIONS.find(
                        (item) => item.value === contest.contest_type
                      )?.label || contest.contest_type}
                    </span>

                    <button
                      onClick={() => openRegistrations(contest)}
                      title="View contest and registrations"
                      className="rounded-lg border border-white/10 p-2.5 text-white/65 transition hover:border-lime-300/30 hover:text-lime-300"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      onClick={() => openEdit(contest)}
                      disabled={isFinal}
                      title={
                        isFinal
                          ? 'Completed or cancelled contests cannot be edited'
                          : 'Edit contest'
                      }
                      className="rounded-lg border border-white/10 p-2.5 text-white/65 transition hover:border-lime-300/30 hover:text-lime-300 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-4">
          <p className="text-sm text-white/40">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page === 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !saving) {
                setModalOpen(false)
              }
            }}
          >
            <motion.form
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              onSubmit={saveContest}
              className="my-6 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0B131A] p-5 shadow-2xl sm:p-7"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-lime-300">
                    CONTEST CONFIGURATION
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-white">
                    {editingContest ? 'Edit Contest' : 'Create Contest'}
                  </h2>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-white/10 p-2 text-white/60 hover:text-white disabled:opacity-40"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-5">
                <FormField label="Contest title">
                  <input
                    required
                    minLength={3}
                    maxLength={200}
                    value={form.title}
                    onChange={(event) => {
                      const title = event.target.value

                      setForm((current) => ({
                        ...current,
                        title,
                        slug: editingContest
                          ? current.slug
                          : generateSlug(title),
                      }))
                    }}
                    placeholder="Enter contest title"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Contest slug">
                  <input
                    required
                    minLength={3}
                    maxLength={200}
                    value={form.slug}
                    onChange={(event) =>
                      updateForm(
                        'slug',
                        event.target.value.toLowerCase().replace(/\s+/g, '-')
                      )
                    }
                    placeholder="contest-slug"
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-white/35">
                    Use lowercase letters, numbers, hyphens or underscores.
                  </p>
                </FormField>

                {!editingContest && (
                  <FormField label="Description">
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(event) =>
                        updateForm('description', event.target.value)
                      }
                      placeholder="Describe the contest..."
                      className={`${inputClass} resize-none`}
                    />
                  </FormField>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Contest type">
                    <select
                      value={form.contest_type}
                      onChange={(event) =>
                        updateForm('contest_type', event.target.value)
                      }
                      className={inputClass}
                    >
                      {TYPE_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Status">
                    <select
                      value={form.status}
                      onChange={(event) =>
                        updateForm('status', event.target.value)
                      }
                      className={inputClass}
                    >
                      {STATUS_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <h3 className="text-sm font-semibold text-white">
                    Contest schedule
                  </h3>

                  <DateTimeFields
                    title="Start"
                    date={form.start_date}
                    time={form.start_time}
                    onDateChange={(value) => updateForm('start_date', value)}
                    onTimeChange={(value) => updateForm('start_time', value)}
                    required
                  />

                  <DateTimeFields
                    title="End"
                    date={form.end_date}
                    time={form.end_time}
                    onDateChange={(value) => updateForm('end_date', value)}
                    onTimeChange={(value) => updateForm('end_time', value)}
                    required
                  />
                </div>

                {!editingContest && (
                  <>
                    <div className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          Registration window
                        </h3>
                        <p className="mt-1 text-xs text-white/40">
                          Leave dates empty if you do not want to set a custom
                          registration window.
                        </p>
                      </div>

                      <DateTimeFields
                        title="Registration opens"
                        date={form.registration_opens_date}
                        time={form.registration_opens_time}
                        onDateChange={(value) =>
                          updateForm('registration_opens_date', value)
                        }
                        onTimeChange={(value) =>
                          updateForm('registration_opens_time', value)
                        }
                      />

                      <DateTimeFields
                        title="Registration closes"
                        date={form.registration_closes_date}
                        time={form.registration_closes_time}
                        onDateChange={(value) =>
                          updateForm('registration_closes_date', value)
                        }
                        onTimeChange={(value) =>
                          updateForm('registration_closes_time', value)
                        }
                      />
                    </div>

                    <FormField label="Maximum participants">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.max_participants}
                        onChange={(event) =>
                          updateForm('max_participants', event.target.value)
                        }
                        placeholder="Leave empty for unlimited participants"
                        className={inputClass}
                      />
                    </FormField>
                  </>
                )}

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Public contest
                    </p>
                    <p className="mt-1 text-xs text-white/40">
                      Public contests can appear in the student contest list.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.is_public}
                    onChange={(event) =>
                      updateForm('is_public', event.target.checked)
                    }
                    className="h-5 w-5 accent-[#B8F36B]"
                  />
                </label>

                {formError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-3 text-sm text-rose-200">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {editingContest && (
                  <p className="text-xs leading-5 text-white/35">
                    Editing uses the fields available from the admin contest
                    list. Existing description and registration settings are
                    preserved.
                  </p>
                )}
              </div>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-white/70 hover:bg-white/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-bold text-[#10170B] hover:bg-[#c9ff7b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving
                    ? 'Saving...'
                    : editingContest
                      ? 'Save Changes'
                      : 'Create Contest'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}

        {detailsContest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDetailsContest(null)
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="my-6 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0B131A] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-lime-300/10 p-3 text-lime-300">
                    <Trophy size={22} />
                  </div>

                  <div>
                    <p className="text-xs text-lime-300">
                      CONTEST DETAILS
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-white">
                      {detailsContest.title}
                    </h2>
                  </div>
                </div>

                <button
                  onClick={() => setDetailsContest(null)}
                  className="rounded-lg p-2 text-white/50 hover:bg-white/5 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="mt-4 break-all text-xs text-white/35">
                {detailsContest.slug}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  ['Start', formatDateTime(detailsContest.start_at)],
                  ['End', formatDateTime(detailsContest.end_at)],
                  [
                    'Contest type',
                    TYPE_OPTIONS.find(
                      (item) => item.value === detailsContest.contest_type
                    )?.label || detailsContest.contest_type,
                  ],
                  [
                    'Visibility',
                    detailsContest.is_public ? 'Public' : 'Private',
                  ],
                  [
                    'Registrations',
                    registrationCounts[detailsContest.id] === null
                      ? 'Unavailable'
                      : registrationCounts[detailsContest.id] ?? 'Loading...',
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3"
                  >
                    <p className="text-xs text-white/40">{label}</p>
                    <p className="mt-1 break-words text-sm font-semibold text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs ${
                    STATUS_STYLES[detailsContest.status] || ''
                  }`}
                >
                  {getStatusLabel(detailsContest.status)}
                </span>

                <div className="flex flex-wrap gap-2">
                  {detailsContest.status === 'draft' && (
                    <button
                      onClick={() => changeStatus(detailsContest, 'scheduled')}
                      className="rounded-lg bg-lime-300 px-3 py-2 text-xs font-bold text-[#10170B]"
                    >
                      Schedule
                    </button>
                  )}

                  {detailsContest.status === 'scheduled' && (
                    <button
                      onClick={() => changeStatus(detailsContest, 'ongoing')}
                      className="rounded-lg bg-lime-300 px-3 py-2 text-xs font-bold text-[#10170B]"
                    >
                      Start Contest
                    </button>
                  )}

                  {detailsContest.status === 'ongoing' && (
                    <button
                      onClick={() => changeStatus(detailsContest, 'completed')}
                      className="rounded-lg bg-lime-300 px-3 py-2 text-xs font-bold text-[#10170B]"
                    >
                      Complete Contest
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-7 border-t border-white/[0.07] pt-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Contest registrations
                    </h3>
                    <p className="mt-1 text-xs text-white/40">
                      Registration records from the backend
                    </p>
                  </div>

                  <span className="text-xs text-white/40">
                    {registrations.length} shown
                  </span>
                </div>

                {registrationsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <LoaderCircle
                      size={23}
                      className="animate-spin text-lime-300"
                    />
                  </div>
                ) : registrations.length === 0 ? (
                  <p className="py-8 text-center text-sm text-white/40">
                    No registration records found.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {registrations.map((registration) => (
                      <div
                        key={registration.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            Student ID
                          </p>
                          <p className="mt-1 break-all font-mono text-xs text-white/40">
                            {registration.user_id}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/65">
                            {registration.status}
                          </span>
                          <p className="mt-2 text-xs text-white/35">
                            {formatDate(registration.registered_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs text-white/30">
                  Showing up to 100 registration records.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
