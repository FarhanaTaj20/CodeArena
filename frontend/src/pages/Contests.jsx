
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Trophy,
  Search,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  ArrowLeft,
  Sparkles,
  Code2,
  Flame,
  CheckCircle2,
  CircleDot,
  Filter,
  ChevronRight,
  RefreshCw,
  Loader2,
  Users,
  AlertTriangle,
  X,
} from 'lucide-react'
import Layout from '../components/Layout'
import api from '../services/api'

const PAGE_SIZE = 20

const categories = [
  { label: 'All Contests', value: 'All' },
  { label: 'Admin Created', value: 'admin_created' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Auto Generated', value: 'auto_generated' },
  { label: 'Recurring', value: 'recurring' },
]

const statusFilters = [
  { label: 'All', value: 'All' },
  { label: 'Live', value: 'ongoing' },
  { label: 'Upcoming', value: 'scheduled' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

function getStatusInfo(status) {
  const value = String(status || '').toLowerCase()

  const configs = {
    ongoing: {
      label: 'Live',
      className: 'live',
      icon: CircleDot,
    },
    scheduled: {
      label: 'Upcoming',
      className: 'upcoming',
      icon: CalendarDays,
    },
    completed: {
      label: 'Completed',
      className: 'completed',
      icon: CheckCircle2,
    },
    cancelled: {
      label: 'Cancelled',
      className: 'cancelled',
      icon: X,
    },
    draft: {
      label: 'Draft',
      className: 'draft',
      icon: Clock3,
    },
  }

  return configs[value] || {
    label: value
      ? value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
      : 'Unknown',
    className: 'unknown',
    icon: CircleDot,
  }
}

function getContestTypeLabel(type) {
  const labels = {
    admin_created: 'Admin Created',
    scheduled: 'Scheduled',
    auto_generated: 'Auto Generated',
    recurring: 'Recurring',
  }

  return labels[String(type || '').toLowerCase()] || (
    type
      ? String(type).replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
      : 'Contest'
  )
}

function getDate(value) {
  if (!value) return null

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

function formatDate(value) {
  const date = getDate(value)

  if (!date) return 'Date not announced'

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value) {
  const date = getDate(value)

  if (!date) return ''

  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDateTime(value) {
  const date = getDate(value)

  if (!date) return 'Not announced'

  return `${formatDate(value)} · ${formatTime(value)}`
}

function getDuration(startAt, endAt) {
  const start = getDate(startAt)
  const end = getDate(endAt)

  if (!start || !end || end <= start) return null

  const minutes = Math.round((end - start) / 60000)

  if (minutes < 60) return `${minutes} Minutes`

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (!remainingMinutes) {
    return `${hours} ${hours === 1 ? 'Hour' : 'Hours'}`
  }

  return `${hours}h ${remainingMinutes}m`
}

function getRegistrationLabel(contest) {
  const now = Date.now()
  const opens = getDate(contest.registration_opens_at)
  const closes = getDate(contest.registration_closes_at)
  const start = getDate(contest.start_at)

  if (contest.status === 'ongoing') return 'Contest is live'
  if (contest.status === 'completed') return 'Contest completed'
  if (contest.status === 'cancelled') return 'Contest cancelled'

  if (opens && now < opens.getTime()) {
    return `Registration opens ${formatDate(contest.registration_opens_at)}`
  }

  if (closes && now > closes.getTime()) {
    return 'Registration closed'
  }

  if (start && now >= start.getTime()) {
    return 'Contest started'
  }

  return 'Registration information available'
}

function getContestIcon(type, status) {
  if (status === 'ongoing') return Flame
  if (type === 'recurring') return Sparkles
  if (type === 'auto_generated') return Code2
  return Trophy
}

function extractList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.contests)) return data.contests
  if (Array.isArray(data?.results)) return data.results
  return []
}

function extractData(response) {
  return response?.data?.data ?? response?.data ?? {}
}

function ContestCard({ contest, index }) {
  const statusInfo = getStatusInfo(contest.status)
  const StatusIcon = statusInfo.icon
  const Icon = getContestIcon(contest.contest_type, contest.status)

  const duration = getDuration(contest.start_at, contest.end_at)
  const registrationLabel = getRegistrationLabel(contest)

  const isLive = contest.status === 'ongoing'
  const isCompleted = contest.status === 'completed'

  const actionLabel = isLive
    ? 'Enter Contest'
    : isCompleted
      ? 'View Results'
      : 'View Details'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.04, 0.2),
      }}
      whileHover={{ y: -4 }}
      className={`contest-card contest-${statusInfo.className}`}
    >
      <div className="contest-card-top">
        <div className="contest-icon">
          <Icon size={23} />
        </div>

        <span className={`contest-status status-${statusInfo.className}`}>
          {isLive && <span className="live-dot" />}
          {!isLive && <StatusIcon size={13} />}
          {statusInfo.label}
        </span>
      </div>

      <div className="contest-card-content">
        <div className="contest-type">
          {getContestTypeLabel(contest.contest_type)}
        </div>

        <h3>{contest.title || 'Untitled Contest'}</h3>

        <p>
          {contest.description || 'Explore this contest and test your coding skills.'}
        </p>
      </div>

      <div className="contest-divider" />

      <div className="contest-info-grid">
        <div>
          <CalendarDays size={16} />
          <span>{formatDateTime(contest.start_at)}</span>
        </div>

        <div>
          <Clock3 size={16} />
          <span>{duration || 'Duration not specified'}</span>
        </div>

        <div>
          <Users size={16} />
          <span>
            {contest.max_participants
              ? `Limit: ${Number(contest.max_participants).toLocaleString()} participants`
              : 'No participant limit specified'}
          </span>
        </div>

        <div>
          <Sparkles size={16} />
          <span>{registrationLabel}</span>
        </div>
      </div>

      <div className="contest-card-footer">
        <span className={`contest-visibility ${contest.is_public ? 'public' : 'private'}`}>
          <span />
          {contest.is_public ? 'Public Contest' : 'Private Contest'}
        </span>

        <Link
          to={`/contests/${contest.slug}`}
          className={`contest-action ${isLive ? 'primary-action' : ''}`}
        >
          {actionLabel}
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </motion.article>
  )
}

export default function Contests() {
  const [contests, setContests] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const [summary, setSummary] = useState({
    total: 0,
    live: 0,
    upcoming: 0,
  })

  const [summaryLoading, setSummaryLoading] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 350)

    return () => clearTimeout(timeout)
  }, [search])

  const fetchContests = useCallback(async (requestedPage = 1, append = false) => {
    if (append) {
      setLoadingMore(true)
    } else {
      setLoading(true)
      setError('')
    }

    try {
      const params = {
        page: requestedPage,
        page_size: PAGE_SIZE,
      }

      if (debouncedSearch) {
        params.search = debouncedSearch
      }

      if (status !== 'All') {
        params.contest_status = status
      }

      if (category !== 'All') {
        params.contest_type = category
      }

      const response = await api.get('/contests', { params })
      const data = extractData(response)
      const items = extractList(data)

      setContests(previous =>
        append ? [...previous, ...items] : items
      )

      const currentPage = Number(data.page ?? requestedPage)
      const pageSize = Number(data.page_size ?? PAGE_SIZE)
      const totalItems = Number(data.total ?? items.length)
      const calculatedPages = Math.ceil(totalItems / pageSize)

      setPage(currentPage)
      setTotal(totalItems)
      setHasMore(currentPage < calculatedPages)
    } catch (err) {
      console.error('Failed to load contests:', err)

      if (!append) {
        setContests([])
        setTotal(0)
        setHasMore(false)

        setError(
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Unable to load contests. Please try again.'
        )
      }
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [debouncedSearch, status, category])

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true)

    try {
      const [allResponse, liveResponse, upcomingResponse] = await Promise.all([
        api.get('/contests', {
          params: { page: 1, page_size: 1 },
        }),
        api.get('/contests', {
          params: {
            page: 1,
            page_size: 1,
            contest_status: 'ongoing',
          },
        }),
        api.get('/contests', {
          params: {
            page: 1,
            page_size: 1,
            contest_status: 'scheduled',
          },
        }),
      ])

      const allData = extractData(allResponse)
      const liveData = extractData(liveResponse)
      const upcomingData = extractData(upcomingResponse)

      setSummary({
        total: Number(allData.total ?? extractList(allData).length),
        live: Number(liveData.total ?? extractList(liveData).length),
        upcoming: Number(upcomingData.total ?? extractList(upcomingData).length),
      })
    } catch (err) {
      console.error('Failed to load contest summary:', err)
    } finally {
      setSummaryLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchContests(1)
  }, [fetchContests])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      fetchContests(page + 1, true)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setCategory('All')
    setStatus('All')
  }

  const filteredCountLabel = useMemo(() => {
    if (loading) return 'LOADING...'
    return `${contests.length} OF ${total} CONTESTS`
  }, [loading, contests.length, total])

  const retry = () => {
    fetchContests(1)
    fetchSummary()
  }

  return (
    <Layout showNavbar={false} showFooter={false}>
      <div className="contests-page">
        <style>{`
          .contests-page {
            min-height: 100vh;
            width: 100%;
            padding: 38px clamp(18px, 5vw, 76px) 70px;
            background:
              radial-gradient(ellipse at 12% 0%, rgba(184,243,107,.09), transparent 32%),
              radial-gradient(ellipse at 90% 35%, rgba(184,243,107,.035), transparent 32%),
              #05090d;
            color: #f2f5f0;
            font-family: inherit;
            overflow: hidden;
          }

          .contests-container {
            width: 100%;
            max-width: 1440px;
            margin: 0 auto;
          }

          .contest-back-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            padding: 11px 16px;
            margin-bottom: 25px;
            border: 1px solid rgba(184,243,107,.2);
            border-radius: 11px;
            background: rgba(184,243,107,.07);
            color: #b8f36b;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: all .2s ease;
            text-decoration: none;
          }

          .contest-back-button:hover {
            background: rgba(184,243,107,.14);
            border-color: rgba(184,243,107,.5);
            transform: translateX(-3px);
          }

          .contest-hero {
            position: relative;
            padding: clamp(27px, 5vw, 52px);
            border: 1px solid rgba(184,243,107,.17);
            border-radius: 27px;
            background:
              radial-gradient(ellipse at 85% 40%, rgba(184,243,107,.12), transparent 35%),
              linear-gradient(120deg, rgba(18,28,25,.95), rgba(10,16,19,.96));
            overflow: hidden;
            margin-bottom: 30px;
          }

          .contest-hero::after {
            content: '';
            position: absolute;
            width: 340px;
            height: 340px;
            right: -100px;
            top: -150px;
            border: 1px solid rgba(184,243,107,.13);
            border-radius: 50%;
            box-shadow: 0 0 0 35px rgba(184,243,107,.025), 0 0 0 70px rgba(184,243,107,.02);
            pointer-events: none;
          }

          .contest-hero-content {
            position: relative;
            z-index: 1;
            max-width: 720px;
          }

          .contest-eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            color: #b8f36b;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-bottom: 20px;
          }

          .contest-eyebrow svg {
            filter: drop-shadow(0 0 8px rgba(184,243,107,.5));
          }

          .contest-hero h1 {
            font-size: clamp(34px, 5vw, 57px);
            line-height: 1.12;
            letter-spacing: -2px;
            font-weight: 850;
            margin: 0 0 17px;
          }

          .contest-hero h1 span {
            color: #b8f36b;
          }

          .contest-hero p {
            color: #a1ada5;
            font-size: 16px;
            line-height: 1.8;
            max-width: 600px;
            margin: 0;
          }

          .contest-stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 15px;
            margin-bottom: 38px;
          }

          .contest-stat {
            padding: 22px;
            border: 1px solid rgba(255,255,255,.075);
            border-radius: 19px;
            background: rgba(14,21,24,.75);
            display: flex;
            align-items: center;
            gap: 17px;
            transition: border-color .25s, transform .25s;
          }

          .contest-stat:hover {
            border-color: rgba(184,243,107,.3);
            transform: translateY(-3px);
          }

          .contest-stat-icon {
            width: 49px;
            height: 49px;
            border-radius: 15px;
            display: grid;
            place-items: center;
            color: #b8f36b;
            background: rgba(184,243,107,.09);
            flex-shrink: 0;
          }

          .contest-stat strong {
            display: block;
            font-size: 25px;
            font-weight: 800;
            margin-bottom: 4px;
          }

          .contest-stat span {
            color: #87938b;
            font-size: 13px;
          }

          .contest-section-heading {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            gap: 20px;
            margin-bottom: 23px;
          }

          .contest-section-heading h2 {
            font-size: 25px;
            font-weight: 800;
            letter-spacing: -.6px;
            margin: 0 0 7px;
          }

          .contest-section-heading p {
            color: #849087;
            font-size: 14px;
            margin: 0;
          }

          .contest-live-label {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #b8f36b;
            font-size: 13px;
            font-weight: 700;
            white-space: nowrap;
          }

          .live-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #b8f36b;
            box-shadow: 0 0 10px rgba(184,243,107,.8);
            display: inline-block;
            animation: contest-pulse 1.8s infinite;
          }

          @keyframes contest-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: .4; }
          }

          .contest-toolbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 18px;
            flex-wrap: wrap;
          }

          .contest-search {
            display: flex;
            align-items: center;
            gap: 11px;
            height: 48px;
            width: min(100%, 350px);
            padding: 0 15px;
            border: 1px solid rgba(255,255,255,.09);
            border-radius: 13px;
            background: rgba(13,19,22,.85);
            color: #77847b;
            transition: border-color .2s;
          }

          .contest-search:focus-within {
            border-color: rgba(184,243,107,.5);
          }

          .contest-search input {
            width: 100%;
            outline: none;
            border: none;
            background: transparent;
            color: #eef3ed;
            font-size: 14px;
          }

          .contest-search input::placeholder {
            color: #68746c;
          }

          .contest-category-list {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
          }

          .contest-filter {
            border: 1px solid rgba(255,255,255,.08);
            background: rgba(13,19,22,.8);
            color: #929d94;
            padding: 11px 16px;
            border-radius: 11px;
            font-size: 13px;
            font-weight: 650;
            cursor: pointer;
            transition: all .2s;
          }

          .contest-filter:hover {
            color: #e9f0e7;
            border-color: rgba(184,243,107,.3);
          }

          .contest-filter.active {
            color: #b8f36b;
            background: rgba(184,243,107,.1);
            border-color: rgba(184,243,107,.35);
          }

          .contest-status-filters {
            display: flex;
            align-items: center;
            gap: 8px;
            margin: 21px 0 24px;
            overflow-x: auto;
            padding-bottom: 3px;
          }

          .contest-status-filters .contest-filter {
            padding: 9px 15px;
            white-space: nowrap;
          }

          .contest-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 19px;
          }

          .contest-card {
            position: relative;
            min-width: 0;
            padding: 23px;
            border-radius: 20px;
            border: 1px solid rgba(255,255,255,.085);
            background: linear-gradient(145deg, rgba(17,25,28,.96), rgba(10,16,19,.96));
            transition: border-color .25s, box-shadow .25s;
            overflow: hidden;
          }

          .contest-card:hover {
            border-color: rgba(184,243,107,.3);
            box-shadow: 0 15px 45px rgba(0,0,0,.2);
          }

          .contest-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 23px;
            right: 23px;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(184,243,107,.3), transparent);
            opacity: 0;
            transition: opacity .25s;
          }

          .contest-card:hover::before {
            opacity: 1;
          }

          .contest-card-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 21px;
          }

          .contest-icon {
            width: 48px;
            height: 48px;
            display: grid;
            place-items: center;
            border-radius: 15px;
            color: #b8f36b;
            background: rgba(184,243,107,.1);
          }

          .contest-status {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 7px 11px;
            border-radius: 30px;
            font-size: 12px;
            font-weight: 750;
            border: 1px solid transparent;
          }

          .status-live {
            color: #b8f36b;
            background: rgba(184,243,107,.09);
            border-color: rgba(184,243,107,.2);
          }

          .status-upcoming {
            color: #D6DCCF;
            background: rgba(184,243,107,.055);
            border-color: rgba(184,243,107,.14);
          }

          .status-completed {
            color: #a5aaa7;
            background: rgba(160,170,165,.08);
            border-color: rgba(160,170,165,.15);
          }

          .status-cancelled, .status-draft {
            color: #C3A89A;
            background: rgba(195,168,154,.08);
            border-color: rgba(195,168,154,.15);
          }

          .contest-type {
            color: #b8f36b;
            text-transform: uppercase;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1.5px;
            margin-bottom: 9px;
          }

          .contest-card-content h3 {
            color: #f1f5ef;
            font-size: 20px;
            line-height: 1.35;
            font-weight: 800;
            margin: 0 0 10px;
            overflow-wrap: anywhere;
          }

          .contest-card-content p {
            color: #8e9b92;
            font-size: 14px;
            line-height: 1.7;
            margin: 0;
            min-height: 48px;
            overflow-wrap: anywhere;
          }

          .contest-divider {
            height: 1px;
            background: rgba(255,255,255,.07);
            margin: 20px 0;
          }

          .contest-info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 14px 10px;
          }

          .contest-info-grid div {
            display: flex;
            align-items: flex-start;
            gap: 9px;
            color: #929e95;
            font-size: 12px;
            line-height: 1.5;
            min-width: 0;
          }

          .contest-info-grid svg {
            color: #a8b5aa;
            flex-shrink: 0;
            margin-top: 1px;
          }

          .contest-card-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            margin-top: 23px;
          }

          .contest-visibility {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            font-size: 11px;
            font-weight: 700;
          }

          .contest-visibility > span {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #87938b;
          }

          .contest-visibility.public {
            color: #B8F36B;
          }

          .contest-visibility.public > span {
            background: #B8F36B;
          }

          .contest-visibility.private {
            color: #A6ADA7;
          }

          .contest-action {
            display: inline-flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            color: #dce5db;
            font-size: 13px;
            font-weight: 750;
            padding: 10px 13px;
            border-radius: 10px;
            border: 1px solid rgba(255,255,255,.11);
            transition: all .2s;
            white-space: nowrap;
          }

          .contest-action:hover {
            color: #b8f36b;
            border-color: rgba(184,243,107,.4);
            background: rgba(184,243,107,.06);
          }

          .primary-action {
            color: #0b1108;
            background: #b8f36b;
            border-color: #b8f36b;
          }

          .primary-action:hover {
            color: #0b1108;
            background: #c9ff83;
            border-color: #c9ff83;
            box-shadow: 0 0 22px rgba(184,243,107,.2);
          }

          .contest-empty {
            grid-column: 1 / -1;
            min-height: 260px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            border: 1px dashed rgba(255,255,255,.13);
            border-radius: 20px;
            color: #89968d;
            padding: 30px;
          }

          .contest-empty > svg {
            color: #b8f36b;
            margin-bottom: 15px;
          }

          .contest-empty h3 {
            color: #eaf0e8;
            font-size: 19px;
            margin: 0 0 8px;
          }

          .contest-empty p {
            font-size: 14px;
            margin: 0;
            line-height: 1.6;
          }

          .contest-empty button {
            margin-top: 18px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 10px 15px;
            border: 1px solid rgba(184,243,107,.3);
            border-radius: 9px;
            background: rgba(184,243,107,.07);
            color: #b8f36b;
            font-weight: 700;
            cursor: pointer;
          }

          .contest-bottom-note {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            color: #7f8b82;
            font-size: 13px;
            margin-top: 34px;
            text-align: center;
          }

          .contest-bottom-note svg {
            color: #b8f36b;
            flex-shrink: 0;
          }

          .contest-load-more {
            display: flex;
            justify-content: center;
            margin-top: 25px;
          }

          .contest-load-more button {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 12px 20px;
            border: 1px solid rgba(184,243,107,.3);
            border-radius: 10px;
            background: rgba(184,243,107,.07);
            color: #b8f36b;
            font-size: 13px;
            font-weight: 750;
            cursor: pointer;
            transition: .2s;
          }

          .contest-load-more button:hover {
            background: rgba(184,243,107,.14);
          }

          .contest-load-more button:disabled {
            opacity: .6;
            cursor: not-allowed;
          }

          .contest-loading {
            grid-column: 1 / -1;
            min-height: 260px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            color: #89968d;
          }

          .contest-loading svg {
            color: #b8f36b;
          }

          .contest-loading strong {
            color: #eaf0e8;
            font-size: 16px;
          }

          .contest-loading span {
            font-size: 13px;
          }

          .contest-spin {
            animation: contest-spin 1s linear infinite;
          }

          @keyframes contest-spin {
            to { transform: rotate(360deg); }
          }

          @media (max-width: 850px) {
            .contest-grid {
              grid-template-columns: 1fr;
            }

            .contest-toolbar {
              align-items: stretch;
            }

            .contest-search {
              width: 100%;
            }
          }

          @media (max-width: 600px) {
            .contests-page {
              padding: 25px 15px 50px;
            }

            .contest-hero {
              border-radius: 20px;
            }

            .contest-hero h1 {
              letter-spacing: -1.2px;
            }

            .contest-stats {
              grid-template-columns: 1fr;
              gap: 10px;
            }

            .contest-stat {
              padding: 16px;
            }

            .contest-section-heading {
              align-items: flex-start;
              flex-direction: column;
            }

            .contest-category-list {
              width: 100%;
            }

            .contest-filter {
              padding: 10px 12px;
            }

            .contest-card {
              padding: 18px;
            }

            .contest-card-footer {
              align-items: flex-start;
              flex-direction: column;
            }

            .contest-action {
              width: 100%;
            }

            .contest-info-grid {
              gap: 13px 5px;
            }

            .contest-info-grid div {
              font-size: 11px;
            }

            .contest-back-button {
              margin-bottom: 20px;
            }
          }
        `}</style>

        <div className="contests-container">
          <Link to="/dashboard" className="contest-back-button">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <motion.section
            className="contest-hero"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="contest-hero-content">
              <div className="contest-eyebrow">
                <Trophy size={16} />
                COMPETE. IMPROVE. WIN.
              </div>

              <h1>
                Prove your skills.
                <br />
                <span>Own the leaderboard.</span>
              </h1>

              <p>
                Step into the arena, solve challenging problems, compete with
                developers, and push your coding skills to the next level.
              </p>
            </div>
          </motion.section>

          <section className="contest-stats">
            <div className="contest-stat">
              <div className="contest-stat-icon">
                <CircleDot size={23} />
              </div>
              <div>
                <strong>
                  {summaryLoading ? '—' : summary.live}
                </strong>
                <span>Live contests</span>
              </div>
            </div>

            <div className="contest-stat">
              <div className="contest-stat-icon">
                <CalendarDays size={23} />
              </div>
              <div>
                <strong>
                  {summaryLoading ? '—' : summary.upcoming}
                </strong>
                <span>Upcoming contests</span>
              </div>
            </div>

            <div className="contest-stat">
              <div className="contest-stat-icon">
                <Trophy size={23} />
              </div>
              <div>
                <strong>
                  {summaryLoading ? '—' : summary.total}
                </strong>
                <span>Available public contests</span>
              </div>
            </div>
          </section>

          <section>
            <div className="contest-section-heading">
              <div>
                <h2>Explore Contests</h2>
                <p>
                  Find your next challenge and compete with the community.
                </p>
              </div>

              <div className="contest-live-label">
                <span className="live-dot" />
                Arena is active
              </div>
            </div>

            <div className="contest-toolbar">
              <label className="contest-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search contests..."
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: '#89968d',
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </label>

              <div className="contest-category-list">
                {categories.map(item => (
                  <button
                    type="button"
                    key={item.value}
                    className={`contest-filter ${category === item.value ? 'active' : ''}`}
                    onClick={() => setCategory(item.value)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="contest-status-filters">
              <Filter size={16} color="#87938b" />

              {statusFilters.map(item => (
                <button
                  type="button"
                  key={item.value}
                  className={`contest-filter ${status === item.value ? 'active' : ''}`}
                  onClick={() => setStatus(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="contest-section-heading" style={{ marginTop: 8 }}>
              <div>
                <p>{filteredCountLabel}</p>
              </div>
            </div>

            <div className="contest-grid">
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <motion.div
                    className="contest-loading"
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Loader2 size={32} className="contest-spin" />
                    <strong>Loading contests</strong>
                    <span>Fetching available contests from CodeArena...</span>
                  </motion.div>
                ) : error ? (
                  <motion.div
                    className="contest-empty"
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <AlertTriangle size={32} />
                    <h3>Unable to load contests</h3>
                    <p>{error}</p>
                    <button type="button" onClick={retry}>
                      <RefreshCw size={15} />
                      Try Again
                    </button>
                  </motion.div>
                ) : contests.length > 0 ? (
                  contests.map((contest, index) => (
                    <ContestCard
                      key={contest.id}
                      contest={contest}
                      index={index}
                    />
                  ))
                ) : (
                  <motion.div
                    className="contest-empty"
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Search size={32} />
                    <h3>No contests found</h3>
                    <p>
                      There are no contests matching your current search
                      and filters.
                    </p>
                    <button type="button" onClick={resetFilters}>
                      <RefreshCw size={14} />
                      Clear Filters
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!loading && !error && hasMore && (
              <div className="contest-load-more">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={16} className="contest-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Load More Contests
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          <div className="contest-bottom-note">
            <CheckCircle2 size={16} />
            Keep practicing. Every contest is an opportunity to improve.
          </div>
        </div>
      </div>
    </Layout>
  )
}
