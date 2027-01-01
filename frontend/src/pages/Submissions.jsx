
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Search,
  Code2,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  FileCode2,
  CalendarDays,
  TrendingUp,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import api from '../services/api'

const PAGE_SIZE = 20

const STATUS_CONFIG = {
  Accepted: {
    color: '#B8F36B',
    background: 'rgba(184,243,107,0.10)',
    icon: CheckCircle2,
  },
  'Wrong Answer': {
    color: '#FF8585',
    background: 'rgba(255,100,100,0.10)',
    icon: XCircle,
  },
  'Time Limit Exceeded': {
    color: '#F5C46B',
    background: 'rgba(245,196,107,0.10)',
    icon: Clock3,
  },
  'Runtime Error': {
    color: '#C49BFF',
    background: 'rgba(196,155,255,0.10)',
    icon: AlertCircle,
  },
  'Compilation Error': {
    color: '#FF9D72',
    background: 'rgba(255,157,114,0.10)',
    icon: AlertCircle,
  },
  Pending: {
    color: '#A5B4FC',
    background: 'rgba(165,180,252,0.10)',
    icon: Clock3,
  },
  Running: {
    color: '#A5B4FC',
    background: 'rgba(165,180,252,0.10)',
    icon: Loader2,
  },
  Unknown: {
    color: '#9297A3',
    background: 'rgba(146,151,163,0.10)',
    icon: AlertCircle,
  },
}

const FILTERS = [
  'All',
  'Accepted',
  'Wrong Answer',
  'Time Limit Exceeded',
  'Runtime Error',
  'Compilation Error',
  'Pending',
  'Running',
]

function normalizeStatus(value) {
  const raw = String(value || '').trim().toLowerCase()

  const statusMap = {
    accepted: 'Accepted',
    ac: 'Accepted',
    success: 'Accepted',
    wrong_answer: 'Wrong Answer',
    wronganswer: 'Wrong Answer',
    wa: 'Wrong Answer',
    time_limit_exceeded: 'Time Limit Exceeded',
    timelimitexceeded: 'Time Limit Exceeded',
    tle: 'Time Limit Exceeded',
    runtime_error: 'Runtime Error',
    runtimeerror: 'Runtime Error',
    re: 'Runtime Error',
    compilation_error: 'Compilation Error',
    compilationerror: 'Compilation Error',
    compile_error: 'Compilation Error',
    ce: 'Compilation Error',
    pending: 'Pending',
    queued: 'Pending',
    running: 'Running',
    judging: 'Running',
    processing: 'Running',
  }

  return statusMap[raw.replace(/[\s-]/g, '_')] ||
    statusMap[raw.replace(/[\s_-]/g, '')] ||
    'Unknown'
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatRuntime(submission) {
  const value =
    submission.execution_time_ms ??
    submission.runtime_ms ??
    submission.execution_time ??
    submission.runtime

  if (value === null || value === undefined || value === '') return '—'

  if (typeof value === 'string') return value

  return `${value} ms`
}

function formatMemory(submission) {
  const value =
    submission.memory_used_mb ??
    submission.memory_mb ??
    submission.memory_used ??
    submission.memory

  if (value === null || value === undefined || value === '') return '—'

  if (typeof value === 'string') return value

  return `${value} MB`
}

function getProblemTitle(submission) {
  return (
    submission.problem?.title ||
    submission.problem_title ||
    submission.problem_name ||
    submission.title ||
    'Problem details unavailable'
  )
}

function getLanguage(submission) {
  const language =
    submission.language?.name ||
    submission.language_name ||
    submission.language

  if (!language) return '—'

  if (typeof language === 'object') {
    return language.name || language.slug || '—'
  }

  return String(language)
}

function getSubmissionDate(submission) {
  return (
    submission.submitted_at ||
    submission.created_at ||
    submission.created_on ||
    submission.timestamp ||
    submission.date ||
    null
  )
}

function getSubmissionId(submission) {
  return (
    submission.id ||
    submission.submission_id ||
    submission.uuid ||
    '—'
  )
}

function formatAcceptanceRate(value) {
  if (value === null || value === undefined || value === '') return '—'

  const number = Number(value)

  if (!Number.isFinite(number)) return String(value)

  return `${number.toFixed(2)}%`
}

function Submissions() {
  const navigate = useNavigate()

  const [submissions, setSubmissions] = useState([])
  const [statistics, setStatistics] = useState(null)

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [statsLoading, setStatsLoading] = useState(true)
  const [error, setError] = useState('')
  const [statsError, setStatsError] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    const loadSubmissions = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/submissions', {
          params: {
            page,
            page_size: PAGE_SIZE,
          },
        })

        if (!active) return

        const payload = response?.data ?? {}
        const items = Array.isArray(payload.items) ? payload.items : []

        setSubmissions(items)
        setTotal(Number(payload.total ?? items.length))
        setTotalPages(Number(payload.total_pages ?? 0))
        setHasNext(Boolean(payload.has_next))
        setHasPrevious(Boolean(payload.has_previous))
      } catch (err) {
        if (!active) return

        setSubmissions([])
        setTotal(0)
        setTotalPages(0)
        setHasNext(false)
        setHasPrevious(false)

        setError(
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Unable to load your submissions. Please try again.',
        )
      } finally {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    }

    loadSubmissions()

    return () => {
      active = false
    }
  }, [page, refreshKey])

  useEffect(() => {
    let active = true

    const loadStatistics = async () => {
      try {
        setStatsLoading(true)
        setStatsError(false)

        const response = await api.get('/statistics/me')

        if (!active) return

        setStatistics(response?.data ?? null)
      } catch {
        if (!active) return

        setStatistics(null)
        setStatsError(true)
      } finally {
        if (active) setStatsLoading(false)
      }
    }

    loadStatistics()

    return () => {
      active = false
    }
  }, [refreshKey])

  const filteredSubmissions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return submissions.filter((submission) => {
      const title = getProblemTitle(submission).toLowerCase()
      const language = getLanguage(submission).toLowerCase()
      const id = String(getSubmissionId(submission)).toLowerCase()
      const status = normalizeStatus(submission.status)

      const matchesSearch =
        !query ||
        title.includes(query) ||
        language.includes(query) ||
        id.includes(query)

      const matchesFilter =
        activeFilter === 'All' || status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [submissions, search, activeFilter])

  const stats = [
    {
      label: 'Total Submissions',
      value: statistics?.total_submissions ?? '—',
      icon: FileCode2,
      color: '#B8F36B',
      detail: 'All recorded attempts',
    },
    {
      label: 'Accepted',
      value: statistics?.accepted_submissions ?? '—',
      icon: CheckCircle2,
      color: '#B8F36B',
      detail: 'Successful solutions',
    },
    {
      label: 'Wrong Submissions',
      value: statistics?.wrong_submissions ?? '—',
      icon: XCircle,
      color: '#FF8585',
      detail: 'Unsuccessful attempts',
    },
    {
      label: 'Acceptance Rate',
      value: formatAcceptanceRate(statistics?.acceptance_rate),
      icon: TrendingUp,
      color: '#9C9BFF',
      detail: 'Calculated by CodeArena',
    },
  ]

  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshKey((current) => current + 1)
  }

  const handleFilter = (filter) => {
    setActiveFilter(filter)
  }

  const handleSearch = (value) => {
    setSearch(value)
  }

  const changePage = (nextPage) => {
    setPage(nextPage)
    setSearch('')
    setActiveFilter('All')
  }

  const currentPageLabel = totalPages > 0
    ? `Page ${page} of ${totalPages}`
    : `Page ${page}`

  return (
    <div className="submissions-page">
      <style>{`
        .submissions-page {
          min-height: 100vh;
          background: #090B10;
          color: #F2F3F5;
          padding: 36px clamp(20px, 5vw, 64px) 60px;
          font-family: Inter, system-ui, sans-serif;
        }

        .submissions-container {
          max-width: 1250px;
          margin: 0 auto;
        }

        .submissions-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #B8F36B;
          background: rgba(184,243,107,.07);
          border: 1px solid rgba(184,243,107,.25);
          border-radius: 9px;
          padding: 10px 15px;
          font-size: 14px;
          font-weight: 650;
          margin-bottom: 32px;
          cursor: pointer;
          transition: all .2s ease;
        }

        .submissions-back:hover {
          color: #10170B;
          background: #B8F36B;
          border-color: #B8F36B;
          transform: translateX(-2px);
        }

        .submissions-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 30px;
        }

        .submissions-eyebrow {
          color: #B8F36B;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .submissions-heading h1 {
          font-size: clamp(29px, 4vw, 39px);
          letter-spacing: -1.5px;
          margin: 0;
          font-weight: 800;
        }

        .submissions-heading p {
          color: #9297A3;
          font-size: 15px;
          margin: 10px 0 0;
        }

        .submissions-practice {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 12px 17px;
          border-radius: 11px;
          background: #A7D957;
          color: #11150B;
          font-weight: 800;
          font-size: 14px;
          border: none;
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
        }

        .submissions-practice:hover {
          background: #B8E875;
          transform: translateY(-2px);
        }

        .submissions-practice * {
          color: #11150B;
        }

        .submissions-refresh {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #292E39;
          border-radius: 10px;
          padding: 11px 14px;
          background: #11141C;
          color: #C5C9D1;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .submissions-refresh:hover {
          border-color: #B8F36B;
          color: #B8F36B;
        }

        .submissions-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 30px;
        }

        .submission-stat {
          background: #11141C;
          border: 1px solid #222631;
          border-radius: 15px;
          padding: 20px;
          min-width: 0;
        }

        .submission-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .submission-stat-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          background: rgba(255,255,255,.045);
        }

        .submission-stat-value {
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1px;
          margin-top: 17px;
          overflow-wrap: anywhere;
        }

        .submission-stat-label {
          color: #B7BBC5;
          font-size: 14px;
          font-weight: 650;
          margin-top: 5px;
        }

        .submission-stat-detail {
          color: #747B89;
          font-size: 12px;
          margin-top: 7px;
        }

        .submissions-panel {
          background: #11141C;
          border: 1px solid #222631;
          border-radius: 17px;
          overflow: hidden;
        }

        .submissions-panel-header {
          padding: 23px 24px;
          border-bottom: 1px solid #242833;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .submissions-panel-header h2 {
          font-size: 19px;
          margin: 0;
          font-weight: 750;
        }

        .submissions-panel-header p {
          color: #858B98;
          font-size: 13px;
          margin: 6px 0 0;
        }

        .submissions-search {
          position: relative;
          width: min(100%, 290px);
        }

        .submissions-search svg {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #747B89;
        }

        .submissions-search input {
          width: 100%;
          box-sizing: border-box;
          background: #0B0E14;
          border: 1px solid #292E39;
          border-radius: 10px;
          padding: 12px 13px 12px 39px;
          color: #F2F3F5;
          outline: none;
          font-size: 14px;
        }

        .submissions-search input:focus {
          border-color: #B8F36B;
        }

        .submissions-filters {
          padding: 17px 24px;
          display: flex;
          gap: 9px;
          flex-wrap: wrap;
          border-bottom: 1px solid #242833;
        }

        .submissions-filter {
          border: 1px solid #292E39;
          border-radius: 9px;
          padding: 8px 12px;
          color: #9CA2AF;
          background: #0D1017;
          cursor: pointer;
          font-size: 12px;
          font-weight: 650;
          transition: all .2s ease;
        }

        .submissions-filter:hover {
          border-color: #66734D;
          color: #E5EBD9;
        }

        .submissions-filter.active {
          color: #B8F36B;
          background: rgba(184,243,107,.09);
          border-color: rgba(184,243,107,.4);
        }

        .submissions-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .submissions-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 760px;
        }

        .submissions-table th {
          text-align: left;
          padding: 15px 21px;
          color: #737B89;
          font-size: 11px;
          letter-spacing: .8px;
          text-transform: uppercase;
          font-weight: 750;
          background: rgba(255,255,255,.015);
        }

        .submissions-table td {
          padding: 18px 21px;
          border-top: 1px solid #202530;
          font-size: 13px;
          color: #C5C9D1;
        }

        .submissions-table tbody tr:hover {
          background: rgba(255,255,255,.025);
        }

        .submission-problem {
          color: #F0F1F4;
          font-weight: 700;
          font-size: 14px;
        }

        .submission-id {
          color: #727A88;
          font-size: 11px;
          margin-top: 5px;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .submission-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 9px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }

        .submission-language {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #D0D3DB;
          font-weight: 600;
        }

        .submission-date {
          color: #A1A7B2;
          white-space: nowrap;
        }

        .submission-time {
          color: #747B89;
          font-size: 11px;
          margin-top: 5px;
        }

        .submission-empty {
          padding: 55px 20px;
          text-align: center;
          color: #9297A3;
        }

        .submission-empty svg {
          color: #626A78;
          margin-bottom: 12px;
        }

        .submission-empty h3 {
          color: #E5E7EB;
          margin: 0 0 8px;
          font-size: 17px;
        }

        .submission-empty p {
          font-size: 13px;
          margin: 0;
          line-height: 1.7;
        }

        .submission-error {
          padding: 55px 20px;
          text-align: center;
          color: #FF8585;
        }

        .submission-error h3 {
          color: #F0F1F4;
          margin: 12px 0 8px;
        }

        .submission-error p {
          color: #9297A3;
          font-size: 13px;
        }

        .submission-retry {
          margin-top: 12px;
          padding: 10px 16px;
          border-radius: 8px;
          border: 1px solid rgba(184,243,107,.3);
          background: rgba(184,243,107,.08);
          color: #B8F36B;
          font-weight: 700;
          cursor: pointer;
        }

        .submissions-footer {
          padding: 16px 24px;
          border-top: 1px solid #242833;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          color: #747B89;
          font-size: 12px;
        }

        .submission-pagination {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .submission-page-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #292E39;
          border-radius: 8px;
          background: #0D1017;
          color: #C5C9D1;
          padding: 8px 10px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .submission-page-btn:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .submission-page-btn:not(:disabled):hover {
          border-color: #B8F36B;
          color: #B8F36B;
        }

        .submissions-loading {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          padding: 55px 20px;
          color: #9297A3;
          font-size: 13px;
        }

        .submission-spin {
          animation: submission-spin 1s linear infinite;
        }

        @keyframes submission-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 900px) {
          .submissions-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .submissions-page {
            padding: 25px 15px 40px;
          }

          .submissions-stats {
            gap: 10px;
          }

          .submission-stat {
            padding: 15px;
          }

          .submission-stat-value {
            font-size: 25px;
          }

          .submissions-panel-header {
            padding: 19px 16px;
          }

          .submissions-filters {
            padding: 14px 16px;
          }

          .submissions-search {
            width: 100%;
          }
        }
      `}</style>

      <div className="submissions-container">
        <button
          type="button"
          className="submissions-back"
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <motion.div
          className="submissions-heading"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="submissions-eyebrow">Your coding activity</div>
            <h1>My Submissions</h1>
            <p>Track your attempts, review results, and keep improving.</p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="submissions-refresh"
              onClick={handleRefresh}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={15}
                className={refreshing ? 'submission-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              className="submissions-practice"
              onClick={() => navigate('/problems')}
            >
              <Code2 size={17} />
              Practice Problems
            </button>
          </div>
        </motion.div>

        <div className="submissions-stats">
          {stats.map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                className="submission-stat"
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07 }}
              >
                <div className="submission-stat-top">
                  <span className="submission-stat-label">{stat.label}</span>
                  <div
                    className="submission-stat-icon"
                    style={{ color: stat.color }}
                  >
                    {statsLoading ? (
                      <Loader2 size={18} className="submission-spin" />
                    ) : (
                      <Icon size={19} />
                    )}
                  </div>
                </div>

                <div className="submission-stat-value">
                  {statsLoading ? '—' : statsError ? '—' : stat.value}
                </div>

                <div className="submission-stat-detail">
                  {statsError ? 'Statistics unavailable' : stat.detail}
                </div>
              </motion.div>
            )
          })}
        </div>

        <motion.section
          className="submissions-panel"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="submissions-panel-header">
            <div>
              <h2>Submission Records</h2>
              <p>Browse and filter your coding attempts.</p>
            </div>

            <div className="submissions-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search problems or language..."
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="submissions-filters">
            <Filter
              size={15}
              color="#777F8D"
              style={{ alignSelf: 'center' }}
            />

            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`submissions-filter ${
                  activeFilter === filter ? 'active' : ''
                }`}
                onClick={() => handleFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="submissions-table-wrap">
            {loading ? (
              <div className="submissions-loading">
                <Loader2 size={19} className="submission-spin" />
                Loading your submissions...
              </div>
            ) : error ? (
              <div className="submission-error">
                <AlertCircle size={30} />
                <h3>Couldn't load submissions</h3>
                <p>{error}</p>
                <button
                  type="button"
                  className="submission-retry"
                  onClick={handleRefresh}
                >
                  Try again
                </button>
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="submission-empty">
                <FileCode2 size={30} />
                <h3>
                  {total === 0
                    ? 'No submissions yet'
                    : 'No matching submissions'}
                </h3>
                <p>
                  {total === 0
                    ? 'Your coding attempts will appear here after you submit solutions to problems.'
                    : 'Try changing your search or selecting another status filter.'}
                </p>
              </div>
            ) : (
              <table className="submissions-table">
                <thead>
                  <tr>
                    <th>Problem</th>
                    <th>Status</th>
                    <th>Language</th>
                    <th>Runtime</th>
                    <th>Memory</th>
                    <th>Submitted</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSubmissions.map((submission, index) => {
                    const normalizedStatus = normalizeStatus(submission.status)
                    const status = STATUS_CONFIG[normalizedStatus]
                    const StatusIcon = status.icon
                    const submittedAt = getSubmissionDate(submission)
                    const id = getSubmissionId(submission)

                    return (
                      <tr key={id === '—' ? index : id}>
                        <td>
                          <div className="submission-problem">
                            {getProblemTitle(submission)}
                          </div>
                          <div className="submission-id">
                            ID: {String(id)}
                          </div>
                        </td>

                        <td>
                          <span
                            className="submission-status"
                            style={{
                              color: status.color,
                              background: status.background,
                            }}
                          >
                            <StatusIcon size={13} />
                            {normalizedStatus}
                          </span>
                        </td>

                        <td>
                          <span className="submission-language">
                            <Code2 size={15} color="#B8F36B" />
                            {getLanguage(submission)}
                          </span>
                        </td>

                        <td>{formatRuntime(submission)}</td>
                        <td>{formatMemory(submission)}</td>

                        <td>
                          <div className="submission-date">
                            <CalendarDays
                              size={12}
                              style={{
                                display: 'inline',
                                marginRight: 6,
                                verticalAlign: 'middle',
                              }}
                            />
                            {formatDate(submittedAt)}
                          </div>
                          <div className="submission-time">
                            {formatTime(submittedAt)}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="submissions-footer">
            <span>
              Showing {filteredSubmissions.length} of {total} submissions
            </span>

            <div className="submission-pagination">
              <span>{currentPageLabel}</span>

              <button
                type="button"
                className="submission-page-btn"
                disabled={!hasPrevious || loading}
                onClick={() => changePage(Math.max(1, page - 1))}
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <button
                type="button"
                className="submission-page-btn"
                disabled={!hasNext || loading}
                onClick={() => changePage(page + 1)}
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

export default Submissions
