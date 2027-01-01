
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../services/api'
import {
  ArrowLeft,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Code2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Cpu,
  HardDrive,
  Trophy,
  FileCode2,
  Eye,
  X,
  RefreshCw,
  Loader2,
} from 'lucide-react'

const PAGE_SIZE = 20

const STATUS_CONFIG = {
  accepted: {
    label: 'Accepted',
    color: '#B8F36B',
    background: 'rgba(184,243,107,0.10)',
    icon: CheckCircle2,
  },
  wrong_answer: {
    label: 'Wrong Answer',
    color: '#FF7777',
    background: 'rgba(255,119,119,0.10)',
    icon: XCircle,
  },
  time_limit_exceeded: {
    label: 'Time Limit Exceeded',
    color: '#F5BD67',
    background: 'rgba(245,189,103,0.10)',
    icon: Clock,
  },
  memory_limit_exceeded: {
    label: 'Memory Limit Exceeded',
    color: '#F5BD67',
    background: 'rgba(245,189,103,0.10)',
    icon: HardDrive,
  },
  runtime_error: {
    label: 'Runtime Error',
    color: '#C39BFF',
    background: 'rgba(195,155,255,0.10)',
    icon: AlertTriangle,
  },
  compilation_error: {
    label: 'Compilation Error',
    color: '#FF9C76',
    background: 'rgba(255,156,118,0.10)',
    icon: AlertTriangle,
  },
  pending: {
    label: 'Pending',
    color: '#A8B3C1',
    background: 'rgba(168,179,193,0.10)',
    icon: Clock,
  },
  running: {
    label: 'Running',
    color: '#A8B3C1',
    background: 'rgba(168,179,193,0.10)',
    icon: Loader2,
  },
}

function normalizeKey(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

function getStatus(value) {
  const key = normalizeKey(value)
  return STATUS_CONFIG[key] || {
    label: value
      ? String(value).replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      : 'Unknown',
    color: '#A8B3C1',
    background: 'rgba(168,179,193,0.10)',
    icon: AlertTriangle,
  }
}

function getResponseItems(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.submissions)) return data.submissions
  if (Array.isArray(data?.results)) return data.results
  if (Array.isArray(data?.data?.items)) return data.data.items
  if (Array.isArray(data?.data?.submissions)) return data.data.submissions
  if (Array.isArray(data?.data)) return data.data
  return []
}

function getSubmissionId(item) {
  return item?.id ?? item?.submission_id ?? item?.uuid ?? null
}

function getProblemName(item) {
  const problem = item?.problem

  if (typeof problem === 'string') return problem

  return (
    problem?.title ||
    problem?.name ||
    item?.problem_title ||
    item?.title ||
    'Problem'
  )
}

function getLanguage(item) {
  const language = item?.language ?? item?.programming_language

  if (typeof language === 'string') return language

  return (
    language?.name ||
    language?.display_name ||
    language?.slug ||
    item?.language_name ||
    '—'
  )
}

function getDifficulty(item) {
  const value =
    item?.problem?.difficulty ??
    item?.difficulty ??
    item?.problem_difficulty

  if (!value) return null

  return String(value).replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase())
}

function getDateValue(item) {
  return (
    item?.submitted_at ||
    item?.created_at ||
    item?.submission_time ||
    item?.timestamp ||
    item?.created ||
    null
  )
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatMetric(value, unit = '') {
  if (value === null || value === undefined || value === '') return '—'

  const numeric = Number(value)

  if (!Number.isNaN(numeric)) {
    return `${numeric}${unit}`
  }

  return `${value}${unit}`
}

function getRuntime(item) {
  return formatMetric(
    item?.runtime_ms ??
    item?.execution_time_ms ??
    item?.runtime ??
    item?.execution_time,
    ' ms'
  )
}

function getMemory(item) {
  const value =
    item?.memory_mb ??
    item?.memory_used_mb ??
    item?.memory ??
    item?.memory_usage

  if (value === null || value === undefined || value === '') return '—'

  const numeric = Number(value)

  if (!Number.isNaN(numeric)) {
    return `${numeric} MB`
  }

  return String(value)
}

function getSubmittedCode(item) {
  return (
    item?.source_code ||
    item?.code ||
    item?.submitted_code ||
    item?.source ||
    null
  )
}

function normalizeSubmission(item) {
  const rawStatus =
    item?.status ||
    item?.verdict ||
    item?.result ||
    item?.execution_status

  const dateValue = getDateValue(item)

  return {
    id: getSubmissionId(item),
    problem: getProblemName(item),
    difficulty: getDifficulty(item),
    language: getLanguage(item),
    status: rawStatus || 'Unknown',
    runtime: getRuntime(item),
    memory: getMemory(item),
    date: formatDate(dateValue),
    time: formatTime(dateValue),
    code: getSubmittedCode(item),
    raw: item,
  }
}

function getStatisticsValue(data, keys, fallback = 0) {
  for (const key of keys) {
    if (data?.[key] !== undefined && data?.[key] !== null) {
      return data[key]
    }
  }

  return fallback
}

function SubmissionHistory() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [languageFilter, setLanguageFilter] = useState('All')
  const [difficultyFilter, setDifficultyFilter] = useState('All')

  const [submissions, setSubmissions] = useState([])
  const [statistics, setStatistics] = useState(null)

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [statsError, setStatsError] = useState(false)

  const [selectedSubmission, setSelectedSubmission] = useState(null)

  const fetchStatistics = useCallback(async () => {
    try {
      const response = await api.get('/statistics/me')
      setStatistics(response.data?.data ?? response.data)
      setStatsError(false)
    } catch (err) {
      console.error('Failed to load submission statistics:', err)
      setStatsError(true)
    }
  }, [])

  const fetchSubmissions = useCallback(async (requestedPage = 1, append = false) => {
    if (append) {
      setLoadingMore(true)
    } else {
      setLoading(true)
      setError('')
    }

    try {
      const response = await api.get('/submissions', {
        params: {
          page: requestedPage,
          page_size: PAGE_SIZE,
        },
      })

      const data = response.data?.data ?? response.data
      const items = getResponseItems(data)
      const normalized = items.map(normalizeSubmission)

      setSubmissions(previous =>
        append ? [...previous, ...normalized] : normalized
      )

      setPage(Number(data?.page ?? requestedPage))
      setTotal(Number(data?.total ?? normalized.length))
      setTotalPages(Number(data?.total_pages ?? 0))
    } catch (err) {
      console.error('Failed to load submissions:', err)

      if (!append) {
        setSubmissions([])
        setTotal(0)
        setTotalPages(0)
        setError(
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Unable to load your submissions. Please try again.'
        )
      }
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchSubmissions(1)
    fetchStatistics()
  }, [fetchSubmissions, fetchStatistics])

  const languages = useMemo(() => {
    return [...new Set(
      submissions
        .map(item => item.language)
        .filter(language => language && language !== '—')
    )].sort()
  }, [submissions])

  const difficulties = useMemo(() => {
    return [...new Set(
      submissions
        .map(item => item.difficulty)
        .filter(Boolean)
    )].sort()
  }, [submissions])

  const statusOptions = useMemo(() => {
    return [...new Set(
      submissions.map(item => normalizeKey(item.status))
    )].filter(Boolean)
  }, [submissions])

  const filtered = useMemo(() => {
    return submissions.filter(item => {
      const searchValue = search.trim().toLowerCase()

      const matchesSearch =
        !searchValue ||
        item.problem.toLowerCase().includes(searchValue) ||
        String(item.id ?? '').toLowerCase().includes(searchValue) ||
        item.language.toLowerCase().includes(searchValue)

      const matchesStatus =
        statusFilter === 'All' ||
        normalizeKey(item.status) === statusFilter

      const matchesLanguage =
        languageFilter === 'All' ||
        item.language === languageFilter

      const matchesDifficulty =
        difficultyFilter === 'All' ||
        item.difficulty === difficultyFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLanguage &&
        matchesDifficulty
      )
    })
  }, [submissions, search, statusFilter, languageFilter, difficultyFilter])

  const stats = useMemo(() => {
    const totalSubmissions = getStatisticsValue(
      statistics,
      ['total_submissions'],
      total
    )

    const accepted = getStatisticsValue(
      statistics,
      ['accepted_submissions'],
      0
    )

    const unsuccessful = getStatisticsValue(
      statistics,
      ['wrong_submissions'],
      Math.max(0, Number(totalSubmissions) - Number(accepted))
    )

    const acceptanceRate = getStatisticsValue(
      statistics,
      ['acceptance_rate'],
      null
    )

    let rate = '—'

    if (acceptanceRate !== null && acceptanceRate !== '') {
      const numericRate = Number(acceptanceRate)
      rate = Number.isNaN(numericRate)
        ? String(acceptanceRate)
        : `${numericRate.toFixed(2)}%`
    } else if (Number(totalSubmissions) > 0) {
      rate = `${(
        (Number(accepted) / Number(totalSubmissions)) * 100
      ).toFixed(2)}%`
    }

    return {
      total: totalSubmissions,
      accepted,
      failed: unsuccessful,
      rate,
    }
  }, [statistics, total])

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setLanguageFilter('All')
    setDifficultyFilter('All')
  }

  const loadMore = () => {
    if (!loadingMore && page < totalPages) {
      fetchSubmissions(page + 1, true)
    }
  }

  const retry = () => {
    fetchSubmissions(1)
    fetchStatistics()
  }

  const getStatusOptionLabel = value => {
    return getStatus(value).label
  }

  return (
    <div className="sh-page">
      <div className="sh-background">
        <div className="sh-glow sh-glow-one" />
        <div className="sh-glow sh-glow-two" />
        <div className="sh-grid" />
      </div>

      <div className="sh-container">
        <motion.header
          className="sh-header"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link to="/dashboard" className="sh-back">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <Link to="/problems" className="sh-practice-link">
            <Code2 size={17} />
            Practice Problems
            <ChevronRight size={16} />
          </Link>
        </motion.header>

        <motion.section
          className="sh-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="sh-eyebrow">
            <span className="sh-eyebrow-dot" />
            YOUR CODING ACTIVITY
          </div>

          <h1>Submission <span>History</span></h1>

          <p>
            Track every attempt, review your results, and keep improving
            your problem-solving journey.
          </p>
        </motion.section>

        <motion.section
          className="sh-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="sh-stat-card">
            <div className="sh-stat-icon"><FileCode2 size={21} /></div>
            <div>
              <span>Total Submissions</span>
              <strong>{statsError ? '—' : stats.total}</strong>
              <small>All attempts</small>
            </div>
          </div>

          <div className="sh-stat-card">
            <div className="sh-stat-icon accepted"><CheckCircle2 size={21} /></div>
            <div>
              <span>Accepted</span>
              <strong>{statsError ? '—' : stats.accepted}</strong>
              <small>Successful solutions</small>
            </div>
          </div>

          <div className="sh-stat-card">
            <div className="sh-stat-icon failed"><XCircle size={21} /></div>
            <div>
              <span>Other Verdicts</span>
              <strong>{statsError ? '—' : stats.failed}</strong>
              <small>Attempts to improve</small>
            </div>
          </div>

          <div className="sh-stat-card">
            <div className="sh-stat-icon rate"><Trophy size={21} /></div>
            <div>
              <span>Acceptance Rate</span>
              <strong>{statsError ? '—' : stats.rate}</strong>
              <small>Overall success rate</small>
            </div>
          </div>
        </motion.section>

        <section className="sh-content">
          <div className="sh-section-heading">
            <div>
              <h2>All Submissions</h2>
              <p>Review and explore your coding attempts.</p>
            </div>
            <span className="sh-count">
              {loading ? 'LOADING...' : `${filtered.length} SHOWN`}
            </span>
          </div>

          <div className="sh-filters">
            <div className="sh-search">
              <Search size={18} />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search problems or submission ID..."
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="sh-select-wrap">
              <Filter size={16} />
              <select
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
              >
                <option value="All">All Verdicts</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {getStatusOptionLabel(status)}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>

            <div className="sh-select-wrap">
              <Code2 size={16} />
              <select
                value={languageFilter}
                onChange={event => setLanguageFilter(event.target.value)}
              >
                <option value="All">All Languages</option>
                {languages.map(language => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>

            <div className="sh-select-wrap">
              <select
                value={difficultyFilter}
                onChange={event => setDifficultyFilter(event.target.value)}
              >
                <option value="All">All Difficulties</option>
                {difficulties.map(difficulty => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>

            <button className="sh-reset" type="button" onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="sh-table-wrap">
            <div className="sh-table-scroll">
              <table className="sh-table">
                <thead>
                  <tr>
                    <th>PROBLEM</th>
                    <th>VERDICT</th>
                    <th>LANGUAGE</th>
                    <th>RUNTIME</th>
                    <th>MEMORY</th>
                    <th>SUBMITTED</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {!loading && !error && filtered.map((item, index) => {
                    const config = getStatus(item.status)
                    const StatusIcon = config.icon

                    return (
                      <motion.tr
                        key={item.id ?? `${item.problem}-${index}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(index * 0.025, 0.25) }}
                      >
                        <td>
                          <div className="sh-problem-cell">
                            <span className="sh-problem-name">
                              {item.problem}
                            </span>

                            {item.difficulty && (
                              <span className={`sh-difficulty ${item.difficulty.toLowerCase()}`}>
                                {item.difficulty}
                              </span>
                            )}

                            <small>
                              {item.id ? `#${item.id}` : 'Submission ID unavailable'}
                            </small>
                          </div>
                        </td>

                        <td>
                          <span
                            className="sh-verdict"
                            style={{
                              color: config.color,
                              background: config.background,
                            }}
                          >
                            <StatusIcon size={14} />
                            {config.label}
                          </span>
                        </td>

                        <td>
                          <span className="sh-language">
                            <Code2 size={15} />
                            {item.language}
                          </span>
                        </td>

                        <td>
                          <span className="sh-metric">
                            <Clock size={14} />
                            {item.runtime}
                          </span>
                        </td>

                        <td>
                          <span className="sh-metric">
                            <HardDrive size={14} />
                            {item.memory}
                          </span>
                        </td>

                        <td>
                          <span className="sh-date">
                            <CalendarDays size={14} />
                            <span>
                              {item.date}
                              {item.time && <small>{item.time}</small>}
                            </span>
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="sh-view-btn"
                            onClick={() => setSelectedSubmission(item)}
                            title="View submission details"
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>

              {loading && (
                <div className="sh-empty">
                  <Loader2 size={30} className="sh-loading-icon" />
                  <h3>Loading submissions</h3>
                  <p>Fetching your real submission history...</p>
                </div>
              )}

              {!loading && error && (
                <div className="sh-empty">
                  <AlertTriangle size={30} />
                  <h3>Unable to load submissions</h3>
                  <p>{error}</p>
                  <button type="button" onClick={retry}>
                    <RefreshCw size={14} />
                    Try Again
                  </button>
                </div>
              )}

              {!loading && !error && filtered.length === 0 && (
                <div className="sh-empty">
                  <Search size={30} />
                  <h3>
                    {submissions.length === 0
                      ? 'No submissions yet'
                      : 'No submissions found'}
                  </h3>
                  <p>
                    {submissions.length === 0
                      ? 'Your coding attempts will appear here after you submit a solution.'
                      : 'Try changing your search or filters.'}
                  </p>
                  {submissions.length > 0 && (
                    <button type="button" onClick={resetFilters}>
                      Clear all filters
                    </button>
                  )}
                  {submissions.length === 0 && (
                    <Link to="/problems" className="sh-empty-practice">
                      <Code2 size={15} />
                      Start Practicing
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {!loading && !error && filtered.length > 0 && (
            <div className="sh-table-footer">
              <span>
                Showing <strong>{filtered.length}</strong> loaded submissions
                {total > 0 && (
                  <> of <strong>{total}</strong> total</>
                )}
              </span>

              {page < totalPages && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={15} className="sh-loading-icon" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Load More Submissions
                      <ChevronDown size={16} />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </section>

        <div className="sh-tip">
          <div className="sh-tip-icon"><Cpu size={19} /></div>
          <div>
            <strong>Keep learning from every attempt.</strong>
            <p>
              Every submission is an opportunity to understand, improve,
              and write better code.
            </p>
          </div>
        </div>
      </div>

      {selectedSubmission && (
        <div
          className="sh-modal-overlay"
          onClick={() => setSelectedSubmission(null)}
        >
          <motion.div
            className="sh-code-modal"
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={event => event.stopPropagation()}
          >
            <div className="sh-modal-header">
              <div>
                <span>SUBMISSION DETAILS</span>
                <h2>{selectedSubmission.problem}</h2>
                <p>
                  {selectedSubmission.id
                    ? `#${selectedSubmission.id}`
                    : 'Submission'}{' '}
                  · {selectedSubmission.language}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                aria-label="Close submission details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="sh-modal-meta">
              {(() => {
                const config = getStatus(selectedSubmission.status)
                return (
                  <span
                    className="sh-verdict"
                    style={{
                      color: config.color,
                      background: config.background,
                    }}
                  >
                    {config.label}
                  </span>
                )
              })()}

              <span><Clock size={14} /> {selectedSubmission.runtime}</span>
              <span><HardDrive size={14} /> {selectedSubmission.memory}</span>
            </div>

            <div className="sh-code-title">
              <FileCode2 size={16} />
              Submitted Code
            </div>

            {selectedSubmission.code ? (
              <pre className="sh-code-block">
                <code>{selectedSubmission.code}</code>
              </pre>
            ) : (
              <div className="sh-no-code">
                Submitted source code is not available in the submission
                list response.
              </div>
            )}

            <div className="sh-modal-footer">
              <span>
                {selectedSubmission.date}
                {selectedSubmission.time && ` · ${selectedSubmission.time}`}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <style>{`
        .sh-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background: #05090D;
          color: #F0F3ED;
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          padding: 0 24px 70px;
        }

        .sh-background {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .sh-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px);
          background-size: 54px 54px;
          mask-image: linear-gradient(to bottom, black, transparent 80%);
        }

        .sh-glow {
          position: absolute;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: .10;
        }

        .sh-glow-one {
          background: #B8F36B;
          top: -280px;
          left: 10%;
        }

        .sh-glow-two {
          background: #5368D8;
          top: 500px;
          right: -350px;
          opacity: .09;
        }

        .sh-container {
          position: relative;
          z-index: 1;
          max-width: 1240px;
          margin: 0 auto;
        }

        .sh-header {
          height: 85px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255,255,255,.07);
        }

        .sh-back, .sh-practice-link {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #9BA49A;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: .2s;
        }

        .sh-back:hover, .sh-practice-link:hover {
          color: #B8F36B;
        }

        .sh-practice-link {
          color: #B8F36B;
        }

        .sh-hero {
          padding: 65px 0 36px;
        }

        .sh-eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #B8F36B;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 17px;
        }

        .sh-eyebrow-dot {
          width: 7px;
          height: 7px;
          background: #B8F36B;
          border-radius: 50%;
          box-shadow: 0 0 12px #B8F36B;
        }

        .sh-hero h1 {
          margin: 0;
          font-size: clamp(36px, 5vw, 55px);
          letter-spacing: -2.5px;
          font-weight: 800;
          line-height: 1.1;
        }

        .sh-hero h1 span {
          color: #B8F36B;
        }

        .sh-hero p {
          color: #929D96;
          font-size: 16px;
          line-height: 1.7;
          max-width: 570px;
          margin: 17px 0 0;
        }

        .sh-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 65px;
        }

        .sh-stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 21px;
          border: 1px solid rgba(255,255,255,.075);
          background: rgba(255,255,255,.025);
          border-radius: 15px;
          transition: .25s;
          min-width: 0;
        }

        .sh-stat-card:hover {
          border-color: rgba(184,243,107,.3);
          transform: translateY(-3px);
          background: rgba(184,243,107,.035);
        }

        .sh-stat-icon {
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: rgba(184,243,107,.10);
          color: #B8F36B;
        }

        .sh-stat-icon.accepted {
          color: #B8F36B;
        }

        .sh-stat-icon.failed {
          color: #FF8585;
          background: rgba(255,120,120,.10);
        }

        .sh-stat-icon.rate {
          color: #EAC778;
          background: rgba(234,199,120,.10);
        }

        .sh-stat-card span {
          display: block;
          color: #A3ADA4;
          font-size: 13px;
          font-weight: 600;
        }

        .sh-stat-card strong {
          display: block;
          margin-top: 5px;
          font-size: 27px;
          letter-spacing: -.7px;
        }

        .sh-stat-card small {
          display: block;
          margin-top: 3px;
          color: #69766F;
          font-size: 12px;
        }

        .sh-content {
          border: 1px solid rgba(255,255,255,.08);
          background: rgba(12,18,22,.86);
          border-radius: 19px;
          overflow: hidden;
        }

        .sh-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 27px 28px 22px;
          gap: 15px;
        }

        .sh-section-heading h2 {
          font-size: 22px;
          margin: 0;
          letter-spacing: -.5px;
        }

        .sh-section-heading p {
          color: #89958D;
          font-size: 14px;
          margin: 7px 0 0;
        }

        .sh-count {
          font-size: 11px;
          letter-spacing: 1px;
          font-weight: 800;
          color: #B8F36B;
          background: rgba(184,243,107,.09);
          padding: 8px 11px;
          border-radius: 7px;
          white-space: nowrap;
        }

        .sh-filters {
          display: flex;
          gap: 10px;
          padding: 0 28px 23px;
          flex-wrap: wrap;
        }

        .sh-search {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1 1 260px;
          min-width: 180px;
          height: 43px;
          padding: 0 13px;
          border: 1px solid rgba(255,255,255,.09);
          background: rgba(255,255,255,.025);
          border-radius: 9px;
          color: #78857D;
        }

        .sh-search input {
          width: 100%;
          min-width: 0;
          background: transparent;
          border: 0;
          outline: 0;
          color: #E9EEE7;
          font: inherit;
          font-size: 13px;
        }

        .sh-search input::placeholder {
          color: #657169;
        }

        .sh-search button {
          background: none;
          border: 0;
          color: #8E9990;
          cursor: pointer;
          display: grid;
          place-items: center;
        }

        .sh-select-wrap {
          position: relative;
          display: flex;
          align-items: center;
          gap: 7px;
          height: 43px;
          padding: 0 10px;
          border: 1px solid rgba(255,255,255,.09);
          background: rgba(255,255,255,.025);
          border-radius: 9px;
          color: #87938A;
        }

        .sh-select-wrap select {
          appearance: none;
          background: transparent;
          border: 0;
          outline: 0;
          color: #D3DAD2;
          font: inherit;
          font-size: 12px;
          cursor: pointer;
          padding-right: 2px;
          max-width: 145px;
        }

        .sh-select-wrap select option {
          background: #10171B;
          color: white;
        }

        .sh-select-wrap > svg:last-child {
          pointer-events: none;
        }

        .sh-reset {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 43px;
          padding: 0 13px;
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 9px;
          color: #A3ADA4;
          background: transparent;
          cursor: pointer;
          font: inherit;
          font-size: 12px;
          transition: .2s;
        }

        .sh-reset:hover {
          color: #B8F36B;
          border-color: rgba(184,243,107,.4);
        }

        .sh-table-wrap {
          border-top: 1px solid rgba(255,255,255,.07);
        }

        .sh-table-scroll {
          overflow-x: auto;
        }

        .sh-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 970px;
          text-align: left;
        }

        .sh-table thead {
          background: rgba(255,255,255,.018);
        }

        .sh-table th {
          color: #718078;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.1px;
          padding: 16px 17px;
          white-space: nowrap;
        }

        .sh-table th:first-child, .sh-table td:first-child {
          padding-left: 28px;
        }

        .sh-table td {
          padding: 17px;
          border-top: 1px solid rgba(255,255,255,.055);
          white-space: nowrap;
        }

        .sh-table tbody tr {
          transition: background .2s;
        }

        .sh-table tbody tr:hover {
          background: rgba(184,243,107,.025);
        }

        .sh-problem-cell {
          display: flex;
          align-items: center;
          gap: 9px;
          flex-wrap: wrap;
        }

        .sh-problem-name {
          font-size: 13px;
          font-weight: 700;
          color: #E6EBE4;
        }

        .sh-problem-cell small {
          width: 100%;
          color: #66736B;
          font-size: 10px;
          margin-top: -3px;
        }

        .sh-difficulty {
          font-size: 10px;
          font-weight: 700;
          padding: 4px 7px;
          border-radius: 5px;
        }

        .sh-difficulty.easy {
          color: #B8F36B;
          background: rgba(184,243,107,.09);
        }

        .sh-difficulty.medium {
          color: #F3BE70;
          background: rgba(243,190,112,.09);
        }

        .sh-difficulty.hard {
          color: #FF8282;
          background: rgba(255,130,130,.09);
        }

        .sh-verdict {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          padding: 7px 9px;
          border-radius: 6px;
          white-space: nowrap;
        }

        .sh-language, .sh-metric {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #ADB8AF;
          font-size: 12px;
        }

        .sh-language svg, .sh-metric svg {
          color: #78867D;
        }

        .sh-date {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #B4BDB5;
          font-size: 11px;
        }

        .sh-date > svg {
          color: #7B897F;
        }

        .sh-date small {
          display: block;
          color: #6E7A72;
          margin-top: 4px;
          font-size: 10px;
        }

        .sh-view-btn {
          width: 33px;
          height: 33px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.09);
          background: rgba(255,255,255,.025);
          color: #A5B0A6;
          border-radius: 8px;
          cursor: pointer;
          transition: .2s;
        }

        .sh-view-btn:hover {
          color: #B8F36B;
          border-color: rgba(184,243,107,.4);
          background: rgba(184,243,107,.08);
        }

        .sh-empty {
          text-align: center;
          padding: 65px 20px;
          color: #78857C;
        }

        .sh-empty > svg {
          color: #B8F36B;
          opacity: .7;
        }

        .sh-empty h3 {
          color: #E4EAE2;
          font-size: 18px;
          margin: 14px 0 7px;
        }

        .sh-empty p {
          font-size: 14px;
          margin-bottom: 18px;
          line-height: 1.6;
        }

        .sh-empty button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid rgba(184,243,107,.35);
          background: rgba(184,243,107,.08);
          color: #B8F36B;
          border-radius: 8px;
          padding: 10px 16px;
          cursor: pointer;
        }

        .sh-empty-practice {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          border: 1px solid rgba(184,243,107,.35);
          background: rgba(184,243,107,.08);
          color: #B8F36B;
          border-radius: 8px;
          padding: 10px 16px;
          font-size: 13px;
          font-weight: 700;
        }

        .sh-loading-icon {
          animation: sh-spin 1s linear infinite;
        }

        @keyframes sh-spin {
          to { transform: rotate(360deg); }
        }

        .sh-table-footer {
          padding: 18px 28px;
          border-top: 1px solid rgba(255,255,255,.06);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #829087;
          font-size: 12px;
        }

        .sh-table-footer strong {
          color: #DDE5DB;
        }

        .sh-table-footer button {
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid rgba(184,243,107,.28);
          background: rgba(184,243,107,.07);
          color: #B8F36B;
          padding: 10px 14px;
          border-radius: 8px;
          font: inherit;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .sh-table-footer button:hover {
          background: rgba(184,243,107,.14);
        }

        .sh-table-footer button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .sh-tip {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-top: 22px;
          padding: 20px 22px;
          border: 1px solid rgba(184,243,107,.12);
          background: rgba(184,243,107,.035);
          border-radius: 13px;
        }

        .sh-tip-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          color: #B8F36B;
          background: rgba(184,243,107,.10);
          flex-shrink: 0;
        }

        .sh-tip strong {
          color: #DCE6D9;
          font-size: 14px;
        }

        .sh-tip p {
          color: #89978D;
          font-size: 13px;
          margin: 5px 0 0;
          line-height: 1.5;
        }

        .sh-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          background: rgba(0,0,0,.78);
          backdrop-filter: blur(9px);
          display: grid;
          place-items: center;
          padding: 20px;
        }

        .sh-code-modal {
          width: min(720px, 100%);
          max-height: 85vh;
          overflow-y: auto;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 17px;
          background: #0C1317;
          box-shadow: 0 25px 100px rgba(0,0,0,.5);
          padding: 25px;
        }

        .sh-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .sh-modal-header > div > span {
          color: #B8F36B;
          font-size: 10px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .sh-modal-header h2 {
          margin: 9px 0 5px;
          font-size: 23px;
        }

        .sh-modal-header p {
          color: #849087;
          font-size: 12px;
          margin: 0;
        }

        .sh-modal-header > button {
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(255,255,255,.04);
          color: #AAB5AC;
          border-radius: 8px;
          width: 35px;
          height: 35px;
          cursor: pointer;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .sh-modal-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          padding: 19px 0;
          margin-top: 15px;
          border-bottom: 1px solid rgba(255,255,255,.07);
          color: #AAB5AC;
          font-size: 12px;
        }

        .sh-modal-meta > span:not(.sh-verdict) {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .sh-code-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #DCE5DB;
          font-size: 13px;
          font-weight: 700;
          margin: 22px 0 12px;
        }

        .sh-code-title svg {
          color: #B8F36B;
        }

        .sh-code-block {
          background: #070C0F;
          border: 1px solid rgba(255,255,255,.08);
          padding: 20px;
          border-radius: 10px;
          overflow-x: auto;
          color: #C8D6C4;
          font: 13px/1.8 'Consolas', monospace;
          white-space: pre;
        }

        .sh-no-code {
          background: #070C0F;
          border: 1px solid rgba(255,255,255,.08);
          padding: 20px;
          border-radius: 10px;
          color: #89978D;
          font-size: 13px;
          line-height: 1.7;
        }

        .sh-modal-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          color: #829087;
          font-size: 11px;
          margin-top: 18px;
        }

        .sh-modal-footer button {
          background: #B8F36B;
          color: #10160B;
          border: 0;
          border-radius: 8px;
          padding: 9px 18px;
          font-weight: 800;
          cursor: pointer;
        }

        @media (max-width: 1000px) {
          .sh-stats {
            grid-template-columns: repeat(2, 1fr);
            margin-bottom: 45px;
          }

          .sh-filters {
            padding-left: 20px;
            padding-right: 20px;
          }
        }

        @media (max-width: 650px) {
          .sh-page {
            padding: 0 15px 45px;
          }

          .sh-header {
            height: 68px;
          }

          .sh-back, .sh-practice-link {
            font-size: 12px;
            gap: 6px;
          }

          .sh-hero {
            padding: 47px 0 29px;
          }

          .sh-hero h1 {
            font-size: 37px;
            letter-spacing: -1.7px;
          }

          .sh-hero p {
            font-size: 14px;
          }

          .sh-stats {
            gap: 10px;
            margin-bottom: 40px;
          }

          .sh-stat-card {
            padding: 14px 11px;
            gap: 10px;
          }

          .sh-stat-icon {
            width: 37px;
            height: 37px;
          }

          .sh-stat-icon svg {
            width: 18px;
          }

          .sh-stat-card span {
            font-size: 11px;
          }

          .sh-stat-card strong {
            font-size: 23px;
          }

          .sh-stat-card small {
            font-size: 10px;
          }

          .sh-section-heading {
            padding: 22px 17px 18px;
          }

          .sh-section-heading h2 {
            font-size: 19px;
          }

          .sh-section-heading p {
            font-size: 12px;
          }

          .sh-count {
            font-size: 9px;
          }

          .sh-filters {
            padding: 0 15px 18px;
            gap: 8px;
          }

          .sh-search {
            flex-basis: 100%;
          }

          .sh-select-wrap {
            flex: 1 1 42%;
            justify-content: space-between;
          }

          .sh-select-wrap select {
            max-width: 120px;
            font-size: 11px;
          }

          .sh-reset {
            flex: 1;
          }

          .sh-table-footer {
            padding: 15px;
            flex-wrap: wrap;
          }

          .sh-tip {
            align-items: flex-start;
            padding: 16px;
          }

          .sh-tip p {
            font-size: 12px;
          }

          .sh-code-modal {
            padding: 18px;
          }
        }

        @media (max-width: 380px) {
          .sh-stat-card {
            flex-direction: column;
            align-items: flex-start;
          }

          .sh-stat-card strong {
            font-size: 21px;
          }

          .sh-hero h1 {
            font-size: 33px;
          }
        }
      `}</style>
    </div>
  )
}

export default SubmissionHistory
