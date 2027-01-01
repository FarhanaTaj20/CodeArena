import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Code2,
  AlertCircle,
  Loader2,
  X,
  BookOpen,
  Hash,
  ArrowLeft,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const PAGE_SIZE = 20

const normalizeDifficulty = (value) => {
  const difficulty = String(value || '').toLowerCase()
  if (difficulty === 'easy') return 'Easy'
  if (difficulty === 'medium') return 'Medium'
  if (difficulty === 'hard') return 'Hard'
  return 'Unknown'
}

const getProblemTopics = (problem) => {
  const tags =
    problem.tags ??
    problem.topics ??
    problem.categories ??
    problem.topic_tags ??
    []

  if (Array.isArray(tags)) {
    return tags
      .map((tag) =>
        typeof tag === 'string'
          ? tag
          : tag?.name || tag?.title || tag?.slug || '',
      )
      .filter(Boolean)
  }

  if (typeof tags === 'string') {
    return tags.split(',').map((tag) => tag.trim()).filter(Boolean)
  }

  return []
}

const normalizeProblem = (problem) => ({
  id: problem.id ?? problem.problem_id ?? null,
  slug: problem.slug ?? problem.url_slug ?? null,
  title: problem.title ?? problem.name ?? 'Untitled problem',
  difficulty: normalizeDifficulty(problem.difficulty),
  topics: getProblemTopics(problem),
  acceptance:
    problem.acceptance_rate ??
    problem.acceptance_percentage ??
    problem.acceptance ??
    null,
  description: problem.description ?? problem.short_description ?? '',
})

const acceptanceLabel = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  const number = Number(value)
  return Number.isFinite(number) ? `${number.toFixed(1)}%` : String(value)
}

export default function Problems() {
  const navigate = useNavigate()

  const [problems, setProblems] = useState([])
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('All')
  const [selectedTopic, setSelectedTopic] = useState('All')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadProblems = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/problems', {
          params: {
            page,
            page_size: PAGE_SIZE,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        })

        if (!active) return

        const payload = response?.data ?? {}
        const items = Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.problems)
            ? payload.problems
            : []

        setProblems(items.map(normalizeProblem))
        setTotal(Number(payload.total ?? items.length))
        setTotalPages(
          Number(
            payload.total_pages ??
              Math.ceil(Number(payload.total ?? items.length) / PAGE_SIZE),
          ),
        )
      } catch (err) {
        if (!active) return

        setProblems([])
        setTotal(0)
        setTotalPages(0)
        setError(
          err?.response?.data?.detail ||
            err?.response?.data?.message ||
            'Unable to load problems. Please try again.',
        )
      } finally {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    }

    loadProblems()

    return () => {
      active = false
    }
  }, [page, search, refreshKey])

  const topics = useMemo(() => {
    const allTopics = problems.flatMap((problem) => problem.topics)

    return [
      'All',
      ...new Set(allTopics.sort((a, b) => a.localeCompare(b))),
    ]
  }, [problems])

  const filteredProblems = useMemo(
    () =>
      problems.filter((problem) => {
        const matchesDifficulty =
          difficulty === 'All' || problem.difficulty === difficulty

        const matchesTopic =
          selectedTopic === 'All' ||
          problem.topics.includes(selectedTopic)

        return matchesDifficulty && matchesTopic
      }),
    [problems, difficulty, selectedTopic],
  )

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshKey((key) => key + 1)
  }

  const clearFilters = () => {
    setSearch('')
    setDifficulty('All')
    setSelectedTopic('All')
    setPage(1)
  }

  const hasActiveFilters =
    search.trim() !== '' ||
    difficulty !== 'All' ||
    selectedTopic !== 'All'

  // Public problem detail endpoint expects the slug, not UUID.
  const openProblem = (problem) => {
    if (problem.slug) {
      navigate(`/problems/${encodeURIComponent(problem.slug)}`)
    }
  }

  return (
    <main className="ca-problems-page">
      <style>{`
        .ca-problems-page {
          --ca-bg: #0b0f14;
          --ca-card: #12191d;
          --ca-card-hover: #17211e;
          --ca-lime: #b8f36b;
          --ca-text: #f3f5f0;
          --ca-muted: #899397;
          --ca-border: rgba(184,243,107,.12);
          min-height: 100vh;
          width: 100%;
          padding: 0 34px 55px;
          background: var(--ca-bg);
          color: var(--ca-text);
        }

        .ca-problems-container {
          max-width: 1250px;
          margin: 0 auto;
        }

        .ca-back-dashboard {
          display: flex;
          justify-content: flex-start;
          padding-top: 24px;
          margin-bottom: 30px;
        }

        .ca-back-dashboard button {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 10px 15px;
          border: 1px solid rgba(184,243,107,.22);
          border-radius: 9px;
          background: rgba(184,243,107,.07);
          color: var(--ca-lime);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .ca-back-dashboard button:hover {
          background: rgba(184,243,107,.13);
          border-color: var(--ca-lime);
          transform: translateX(-2px);
        }

        .ca-problems-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 30px;
        }

        .ca-problems-eyebrow {
          color: var(--ca-lime);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .ca-problems-title {
          font-size: clamp(28px,4vw,38px);
          line-height: 1.15;
          font-weight: 800;
          letter-spacing: -1.4px;
          margin: 0;
        }

        .ca-problems-subtitle {
          color: var(--ca-muted);
          font-size: 14px;
          margin-top: 10px;
          line-height: 1.7;
        }

        .ca-refresh-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--ca-border);
          background: var(--ca-card);
          color: var(--ca-text);
          padding: 11px 15px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .ca-refresh-btn:hover {
          border-color: var(--ca-lime);
          color: var(--ca-lime);
        }

        .ca-problem-stats {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 15px;
          margin-bottom: 25px;
        }

        .ca-stat-card {
          background: var(--ca-card);
          border: 1px solid var(--ca-border);
          border-radius: 14px;
          padding: 19px 20px;
          min-height: 105px;
        }

        .ca-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .ca-stat-label {
          color: var(--ca-muted);
          font-size: 12px;
          font-weight: 600;
        }

        .ca-stat-icon {
          width: 31px;
          height: 31px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          color: var(--ca-lime);
          background: rgba(184,243,107,.09);
        }

        .ca-stat-value {
          font-size: 25px;
          font-weight: 800;
        }

        .ca-stat-note {
          color: var(--ca-muted);
          font-size: 11px;
          margin-top: 3px;
        }

        .ca-problems-toolbar {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 16px;
          background: var(--ca-card);
          border: 1px solid var(--ca-border);
          border-radius: 14px;
          margin-bottom: 18px;
        }

        .ca-search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 220px;
          background: #0b1013;
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 9px;
          padding: 0 13px;
          height: 43px;
          color: var(--ca-muted);
        }

        .ca-search-box:focus-within {
          border-color: rgba(184,243,107,.55);
        }

        .ca-search-box input {
          width: 100%;
          outline: none;
          border: none;
          background: transparent;
          color: var(--ca-text);
          font-size: 13px;
        }

        .ca-search-box input::placeholder {
          color: #687477;
        }

        .ca-filter-select {
          height: 43px;
          min-width: 145px;
          padding: 0 12px;
          color: var(--ca-text);
          background: #0b1013;
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 9px;
          outline: none;
          font-size: 12px;
          cursor: pointer;
        }

        .ca-filter-select option {
          background: #12191d;
        }

        .ca-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: none;
          background: transparent;
          color: var(--ca-muted);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          padding: 9px;
        }

        .ca-clear-btn:hover {
          color: var(--ca-lime);
        }

        .ca-list-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 22px 2px 13px;
        }

        .ca-list-title {
          font-size: 15px;
          font-weight: 800;
        }

        .ca-list-count {
          color: var(--ca-muted);
          font-size: 12px;
        }

        .ca-problem-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .ca-problem-row {
          display: grid;
          grid-template-columns: minmax(0,1fr) 115px 105px 35px;
          align-items: center;
          gap: 18px;
          padding: 18px 20px;
          background: var(--ca-card);
          border: 1px solid rgba(255,255,255,.055);
          border-radius: 13px;
          cursor: pointer;
          transition: .2s ease;
        }

        .ca-problem-row:hover {
          background: var(--ca-card-hover);
          border-color: rgba(184,243,107,.35);
          transform: translateY(-1px);
        }

        .ca-problem-main {
          min-width: 0;
        }

        .ca-problem-name {
          font-size: 14px;
          font-weight: 750;
          color: var(--ca-text);
          margin-bottom: 8px;
          overflow-wrap: anywhere;
        }

        .ca-problem-description {
          color: var(--ca-muted);
          font-size: 12px;
          line-height: 1.5;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
        }

        .ca-problem-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 9px;
        }

        .ca-problem-tag {
          color: #aeb9a6;
          background: rgba(184,243,107,.07);
          border: 1px solid rgba(184,243,107,.10);
          padding: 4px 8px;
          border-radius: 5px;
          font-size: 10px;
          font-weight: 650;
        }

        .ca-difficulty {
          display: inline-flex;
          width: fit-content;
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 750;
        }

        .ca-difficulty.easy {
          color: #9ee6a8;
          background: rgba(91,190,112,.10);
        }

        .ca-difficulty.medium {
          color: #e8c66d;
          background: rgba(232,198,109,.10);
        }

        .ca-difficulty.hard {
          color: #ed8d8d;
          background: rgba(237,141,141,.10);
        }

        .ca-difficulty.unknown {
          color: var(--ca-muted);
          background: rgba(255,255,255,.06);
        }

        .ca-problem-meta-label {
          color: var(--ca-muted);
          font-size: 10px;
          margin-bottom: 6px;
        }

        .ca-problem-meta-value {
          color: var(--ca-text);
          font-size: 12px;
          font-weight: 700;
        }

        .ca-problem-arrow {
          color: #758078;
          display: grid;
          place-items: center;
        }

        .ca-problem-row:hover .ca-problem-arrow {
          color: var(--ca-lime);
        }

        .ca-state-panel {
          text-align: center;
          padding: 65px 20px;
          border: 1px dashed rgba(184,243,107,.2);
          border-radius: 14px;
          background: rgba(18,25,29,.65);
        }

        .ca-state-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 16px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          color: var(--ca-lime);
          background: rgba(184,243,107,.09);
        }

        .ca-state-title {
          font-size: 17px;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .ca-state-description {
          max-width: 430px;
          margin: 0 auto;
          color: var(--ca-muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .ca-state-action {
          margin-top: 18px;
          border: 1px solid var(--ca-border);
          background: rgba(184,243,107,.08);
          color: var(--ca-lime);
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
        }

        .ca-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 20px;
          padding: 14px 2px;
        }

        .ca-page-info {
          color: var(--ca-muted);
          font-size: 12px;
        }

        .ca-page-actions {
          display: flex;
          gap: 8px;
        }

        .ca-page-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border-radius: 8px;
          border: 1px solid var(--ca-border);
          background: var(--ca-card);
          color: var(--ca-text);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .ca-page-btn:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .ca-page-btn:not(:disabled):hover {
          border-color: var(--ca-lime);
          color: var(--ca-lime);
        }

        .ca-loading {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          color: var(--ca-muted);
          padding: 65px 20px;
          font-size: 13px;
        }

        .ca-spin {
          animation: ca-spin 1s linear infinite;
        }

        @keyframes ca-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media(max-width:760px) {
          .ca-problems-page {
            padding: 0 15px 40px;
          }

          .ca-problems-heading {
            align-items: flex-start;
          }

          .ca-problems-title {
            font-size: 29px;
          }

          .ca-problem-stats {
            gap: 9px;
          }

          .ca-stat-card {
            padding: 13px;
            min-height: 95px;
          }

          .ca-stat-value {
            font-size: 21px;
          }

          .ca-stat-label {
            font-size: 10px;
          }

          .ca-problem-row {
            grid-template-columns: minmax(0,1fr) auto;
            gap: 12px;
            padding: 15px;
          }

          .ca-problem-difficulty {
            grid-column: 2;
            grid-row: 1;
          }

          .ca-problem-acceptance,
          .ca-problem-arrow {
            display: none;
          }

          .ca-problem-main {
            grid-column: 1;
            grid-row: 1;
          }

          .ca-problems-toolbar {
            padding: 12px;
          }

          .ca-search-box {
            flex-basis: 100%;
          }

          .ca-filter-select {
            flex: 1;
            min-width: 0;
          }

          .ca-refresh-btn span {
            display: none;
          }
        }

        @media(max-width:420px) {
          .ca-problem-stats {
            grid-template-columns: 1fr;
          }

          .ca-stat-card {
            min-height: auto;
          }

          .ca-stat-top {
            margin-bottom: 7px;
          }

          .ca-pagination {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>

      <div className="ca-problems-container">
        <motion.div
          className="ca-back-dashboard"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={17} />
            <span>Back to Dashboard</span>
          </button>
        </motion.div>

        <motion.div
          className="ca-problems-heading"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div>
            <div className="ca-problems-eyebrow">
              CodeArena / Practice
            </div>

            <h1 className="ca-problems-title">
              Problem Library
            </h1>

            <p className="ca-problems-subtitle">
              Sharpen your skills. Solve real challenges. Grow as a developer.
            </p>
          </div>

          <button
            className="ca-refresh-btn"
            onClick={handleRefresh}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? 'ca-spin' : ''}
            />
            <span>Refresh</span>
          </button>
        </motion.div>

        <div className="ca-problem-stats">
          <div className="ca-stat-card">
            <div className="ca-stat-top">
              <span className="ca-stat-label">Total Problems</span>
              <span className="ca-stat-icon">
                <Code2 size={16} />
              </span>
            </div>

            <div className="ca-stat-value">
              {loading ? '—' : total}
            </div>

            <div className="ca-stat-note">
              Available in the database
            </div>
          </div>

          <div className="ca-stat-card">
            <div className="ca-stat-top">
              <span className="ca-stat-label">On This Page</span>
              <span className="ca-stat-icon">
                <BookOpen size={16} />
              </span>
            </div>

            <div className="ca-stat-value">
              {loading ? '—' : problems.length}
            </div>

            <div className="ca-stat-note">
              Problems returned by the API
            </div>
          </div>

          <div className="ca-stat-card">
            <div className="ca-stat-top">
              <span className="ca-stat-label">Available Topics</span>
              <span className="ca-stat-icon">
                <Hash size={16} />
              </span>
            </div>

            <div className="ca-stat-value">
              {loading ? '—' : Math.max(0, topics.length - 1)}
            </div>

            <div className="ca-stat-note">
              Based on returned problem data
            </div>
          </div>
        </div>

        <div className="ca-problems-toolbar">
          <div className="ca-search-box">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
            />

            {search && (
              <button
                className="ca-clear-btn"
                onClick={() => handleSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="ca-filter-select"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            aria-label="Filter by difficulty"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
            <option value="Unknown">Unknown</option>
          </select>

          <select
            className="ca-filter-select"
            value={selectedTopic}
            onChange={(event) => setSelectedTopic(event.target.value)}
            aria-label="Filter by topic"
          >
            {topics.map((topic) => (
              <option value={topic} key={topic}>
                {topic === 'All' ? 'All Topics' : topic}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              className="ca-clear-btn"
              onClick={clearFilters}
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>

        <div className="ca-list-header">
          <div className="ca-list-title">All Problems</div>

          <div className="ca-list-count">
            {loading
              ? 'Loading...'
              : `${filteredProblems.length} shown · ${total} total`}
          </div>
        </div>

        {loading ? (
          <div className="ca-loading">
            <Loader2 size={19} className="ca-spin" />
            Loading problems from CodeArena...
          </div>
        ) : error ? (
          <div className="ca-state-panel">
            <div className="ca-state-icon">
              <AlertCircle size={23} />
            </div>

            <div className="ca-state-title">
              Couldn't load problems
            </div>

            <p className="ca-state-description">
              {error}
            </p>

            <button
              className="ca-state-action"
              onClick={handleRefresh}
            >
              Try again
            </button>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="ca-state-panel">
            <div className="ca-state-icon">
              {total === 0 ? <BookOpen size={23} /> : <Search size={23} />}
            </div>

            <div className="ca-state-title">
              {total === 0
                ? 'No problems available yet'
                : 'No matching problems'}
            </div>

            <p className="ca-state-description">
              {total === 0
                ? 'There are currently no problems in the database. Once problems are created in the Admin Panel, they will appear here automatically.'
                : 'No problems match your current search or filters. Try changing your search or clearing the filters.'}
            </p>

            {hasActiveFilters && (
              <button
                className="ca-state-action"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <motion.div
            className="ca-problem-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {filteredProblems.map((problem, index) => (
              <motion.div
                className="ca-problem-row"
                key={problem.id ?? problem.slug ?? `${problem.title}-${index}`}
                onClick={() => openProblem(problem)}
                role="button"
                tabIndex={problem.slug ? 0 : -1}
                aria-disabled={!problem.slug}
                onKeyDown={(event) => {
                  if (
                    problem.slug &&
                    (event.key === 'Enter' || event.key === ' ')
                  ) {
                    event.preventDefault()
                    openProblem(problem)
                  }
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.025, 0.2) }}
              >
                <div className="ca-problem-main">
                  <div className="ca-problem-name">
                    {problem.title}
                  </div>

                  {problem.description && (
                    <div className="ca-problem-description">
                      {problem.description}
                    </div>
                  )}

                  {problem.topics.length > 0 && (
                    <div className="ca-problem-tags">
                      {problem.topics.slice(0, 4).map((topic) => (
                        <span
                          className="ca-problem-tag"
                          key={topic}
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ca-problem-difficulty">
                  <span
                    className={`ca-difficulty ${problem.difficulty.toLowerCase()}`}
                  >
                    {problem.difficulty === 'Unknown'
                      ? 'Not specified'
                      : problem.difficulty}
                  </span>
                </div>

                <div className="ca-problem-acceptance">
                  <div className="ca-problem-meta-label">
                    Acceptance
                  </div>

                  <div className="ca-problem-meta-value">
                    {acceptanceLabel(problem.acceptance)}
                  </div>
                </div>

                <div className="ca-problem-arrow">
                  {problem.slug ? (
                    <ChevronRight size={19} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {!loading && !error && total > 0 && (
          <div className="ca-pagination">
            <div className="ca-page-info">
              Page {page} of {Math.max(totalPages, 1)}
            </div>

            <div className="ca-page-actions">
              <button
                className="ca-page-btn"
                disabled={page <= 1}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <button
                className="ca-page-btn"
                disabled={page >= totalPages || totalPages === 0}
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1),
                  )
                }
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
