
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Layout from '../components/Layout'
import api from '../services/api'
import {
  ArrowLeft,
  ArrowUpRight,
  Trophy,
  Clock3,
  CalendarDays,
  Users,
  Code2,
  Target,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Medal,
  Zap,
  Globe,
  Lock,
  RefreshCw,
} from 'lucide-react'

const getContest = (response) => {
  const data = response?.data ?? response
  return data?.data ?? data
}

const formatDate = (value) => {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const formatDuration = (start, end) => {
  if (!start || !end) return 'Not specified'

  const difference = new Date(end).getTime() - new Date(start).getTime()

  if (!Number.isFinite(difference) || difference <= 0) {
    return 'Not specified'
  }

  const minutes = Math.round(difference / 60000)
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) return `${remainingMinutes} Minutes`
  if (remainingMinutes === 0) return `${hours} Hours`

  return `${hours}h ${remainingMinutes}m`
}

const formatStatus = (status) => {
  const value = String(status || '').toLowerCase()

  const labels = {
    ongoing: 'Live',
    live: 'Live',
    scheduled: 'Upcoming',
    completed: 'Completed',
    cancelled: 'Cancelled',
    draft: 'Draft',
  }

  return labels[value] || value || 'Unknown'
}

const formatType = (type) => {
  const value = String(type || '').toLowerCase()

  const labels = {
    admin_created: 'Admin Created',
    scheduled: 'Scheduled',
    auto_generated: 'Auto Generated',
    recurring: 'Recurring',
  }

  return labels[value] || value.replaceAll('_', ' ') || 'Contest'
}

export default function ContestDetails() {
  const { id } = useParams()

  const [contest, setContest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [registering, setRegistering] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [registrationMessage, setRegistrationMessage] = useState('')

  useEffect(() => {
    let active = true

    const fetchContest = async () => {
      setLoading(true)
      setError('')
      setContest(null)
      setRegistered(false)
      setRegistrationMessage('')

      try {
        const response = await api.get(`/contests/${encodeURIComponent(id)}`)
        const data = getContest(response)

        if (!data || !data.id) {
          throw new Error('Contest information could not be loaded.')
        }

        if (active) {
          setContest(data)
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
            err.message ||
            'Unable to load contest details.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    if (id) fetchContest()
    else {
      setError('Contest identifier is missing.')
      setLoading(false)
    }

    return () => {
      active = false
    }
  }, [id])

  const status = String(contest?.status || '').toLowerCase()
  const isLive = status === 'ongoing' || status === 'live'
  const isCompleted = status === 'completed'
  const isScheduled = status === 'scheduled'

  const duration = useMemo(
    () => formatDuration(contest?.start_at, contest?.end_at),
    [contest?.start_at, contest?.end_at]
  )

  const registrationState = useMemo(() => {
    if (!contest || !isScheduled) {
      return { allowed: false, message: '' }
    }

    const now = Date.now()
    const opensAt = contest.registration_opens_at
      ? new Date(contest.registration_opens_at).getTime()
      : null
    const closesAt = contest.registration_closes_at
      ? new Date(contest.registration_closes_at).getTime()
      : null

    if (opensAt && now < opensAt) {
      return {
        allowed: false,
        message: `Registration opens ${formatDate(contest.registration_opens_at)}.`,
      }
    }

    if (closesAt && now > closesAt) {
      return {
        allowed: false,
        message: 'Registration is closed.',
      }
    }

    return { allowed: true, message: '' }
  }, [contest, isScheduled])

  const handleRegister = async () => {
    if (!contest?.id || registering || registered) return

    setRegistering(true)
    setRegistrationMessage('')

    try {
      await api.post(`/contests/${contest.id}/register`)
      setRegistered(true)
      setRegistrationMessage('You are successfully registered for this contest.')
    } catch (err) {
      const detail =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Registration failed. Please try again.'

      setRegistrationMessage(
        typeof detail === 'string' ? detail : 'Registration failed. Please try again.'
      )
    } finally {
      setRegistering(false)
    }
  }

  const title = contest?.title || 'Contest Details'
  const description =
    contest?.description ||
    'Explore the contest information and get ready to test your problem-solving skills.'

  if (loading) {
    return (
      <Layout>
        <div className="cd-page">
          <style>{styles}</style>
          <div className="cd-state">
            <div className="cd-loader" />
            <h2>Loading contest...</h2>
            <p>Fetching the latest contest information.</p>
          </div>
        </div>
      </Layout>
    )
  }

  if (error || !contest) {
    return (
      <Layout>
        <div className="cd-page">
          <style>{styles}</style>
          <div className="cd-state">
            <div className="cd-state-icon">
              <Trophy size={38} />
            </div>
            <h1>Contest not found</h1>
            <p>{error || "The contest you're looking for doesn't exist."}</p>
            <Link to="/dashboard" className="cd-primary-btn">
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="cd-page">
        <style>{styles}</style>

        <div className="cd-container">
          <Link to="/dashboard" className="cd-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <motion.section
            className="cd-hero"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="cd-hero-content">
              <div className="cd-hero-label">
                <Trophy size={15} />
                {formatType(contest.contest_type).toUpperCase()} CONTEST
              </div>

              <div className="cd-hero-status">
                <span className={`cd-status cd-status-${status}`}>
                  {isLive && <span className="cd-live-dot" />}
                  {formatStatus(contest.status)}
                </span>
              </div>

              <h1>{title}</h1>
              <p>{description}</p>

              <div className="cd-hero-meta">
                <span>
                  <CalendarDays size={16} />
                  {formatDate(contest.start_at)}
                </span>

                <span>
                  <Clock3 size={16} />
                  {duration}
                </span>

                <span>
                  {contest.is_public ? <Globe size={16} /> : <Lock size={16} />}
                  {contest.is_public ? 'Public Contest' : 'Private Contest'}
                </span>
              </div>

              <div className="cd-hero-actions">
                {isScheduled && (
                  <button
                    type="button"
                    className="cd-primary-btn"
                    onClick={handleRegister}
                    disabled={
                      registering ||
                      registered ||
                      !registrationState.allowed
                    }
                  >
                    {registering ? (
                      <>
                        <RefreshCw size={17} className="cd-spin" />
                        Registering...
                      </>
                    ) : registered ? (
                      <>
                        <CheckCircle2 size={17} />
                        Registered Successfully
                      </>
                    ) : !registrationState.allowed ? (
                      <>Registration Unavailable</>
                    ) : (
                      <>
                        Register for Contest
                        <ArrowUpRight size={17} />
                      </>
                    )}
                  </button>
                )}

                {isLive && (
                  <div className="cd-live-message">
                    <span className="cd-live-dot" />
                    This contest is currently live.
                  </div>
                )}

                {isCompleted && (
                  <div className="cd-completed-message">
                    <CheckCircle2 size={17} />
                    This contest has ended.
                  </div>
                )}

                {status === 'cancelled' && (
                  <div className="cd-completed-message">
                    This contest has been cancelled.
                  </div>
                )}

                <div className="cd-prize">
                  <Sparkles size={17} />
                  <span>CodeArena</span>
                  <strong>Contest</strong>
                </div>
              </div>

              {registrationMessage && (
                <p className={`cd-registration-message ${registered ? 'success' : 'error'}`}>
                  {registered && <CheckCircle2 size={15} />}
                  {registrationMessage}
                </p>
              )}

              {!registrationMessage && registrationState.message && (
                <p className="cd-registration-note">
                  {registrationState.message}
                </p>
              )}
            </div>

            <div className="cd-hero-decoration">
              <div className="cd-orbit cd-orbit-one" />
              <div className="cd-orbit cd-orbit-two" />
              <div className="cd-orbit cd-orbit-three" />
              <div className="cd-trophy-icon">
                <Trophy size={66} strokeWidth={1.3} />
              </div>
              <div className="cd-floating-star star-one">
                <Sparkles size={20} />
              </div>
              <div className="cd-floating-star star-two">
                <Zap size={19} />
              </div>
            </div>
          </motion.section>

          <section className="cd-stat-grid">
            <div className="cd-stat">
              <div className="cd-stat-icon">
                <CalendarDays size={21} />
              </div>
              <div>
                <strong>{formatDate(contest.start_at)}</strong>
                <span>Start Date</span>
              </div>
            </div>

            <div className="cd-stat">
              <div className="cd-stat-icon">
                <Clock3 size={21} />
              </div>
              <div>
                <strong>{duration}</strong>
                <span>Contest Duration</span>
              </div>
            </div>

            <div className="cd-stat">
              <div className="cd-stat-icon">
                <Users size={21} />
              </div>
              <div>
                <strong>
                  {contest.max_participants
                    ? contest.max_participants.toLocaleString('en-IN')
                    : 'No limit'}
                </strong>
                <span>Participant Limit</span>
              </div>
            </div>

            <div className="cd-stat">
              <div className="cd-stat-icon">
                <Code2 size={21} />
              </div>
              <div>
                <strong>{formatType(contest.contest_type)}</strong>
                <span>Contest Type</span>
              </div>
            </div>
          </section>

          <div className="cd-content-layout">
            <main className="cd-main">
              <section className="cd-panel">
                <div className="cd-panel-heading">
                  <div>
                    <h2>Contest Overview</h2>
                    <p>Everything you need to know about this contest.</p>
                  </div>
                  <div className="cd-heading-icon">
                    <Target size={21} />
                  </div>
                </div>

                <div className="cd-overview-text">
                  <p>{description}</p>
                </div>

                <h3 className="cd-subheading">Contest Information</h3>

                <div className="cd-information-grid">
                  <div className="cd-information-item">
                    <span>Contest Name</span>
                    <strong>{contest.title}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Contest Type</span>
                    <strong>{formatType(contest.contest_type)}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Status</span>
                    <strong className={`cd-info-status cd-info-${status}`}>
                      {formatStatus(contest.status)}
                    </strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Start Date</span>
                    <strong>{formatDate(contest.start_at)}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>End Date</span>
                    <strong>{formatDate(contest.end_at)}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Duration</span>
                    <strong>{duration}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Registration Opens</span>
                    <strong>{formatDate(contest.registration_opens_at)}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Registration Closes</span>
                    <strong>{formatDate(contest.registration_closes_at)}</strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Maximum Participants</span>
                    <strong>
                      {contest.max_participants
                        ? contest.max_participants.toLocaleString('en-IN')
                        : 'No limit specified'}
                    </strong>
                  </div>

                  <div className="cd-information-item">
                    <span>Visibility</span>
                    <strong>{contest.is_public ? 'Public' : 'Private'}</strong>
                  </div>
                </div>

                <div className="cd-info-callout">
                  <ShieldCheck size={19} />
                  <div>
                    <strong>Fair competition</strong>
                    <p>
                      Follow the contest guidelines and submit your own solutions.
                      Your submissions will be evaluated by the CodeArena platform.
                    </p>
                  </div>
                </div>
              </section>
            </main>

            <aside className="cd-sidebar">
              <div className="cd-sidebar-card">
                <div className="cd-sidebar-title">
                  <Trophy size={18} />
                  <h3>Contest Summary</h3>
                </div>

                <div className="cd-summary-row">
                  <span>Status</span>
                  <strong className={`cd-summary-status cd-summary-${status}`}>
                    {formatStatus(contest.status)}
                  </strong>
                </div>

                <div className="cd-summary-row">
                  <span>Contest Type</span>
                  <strong>{formatType(contest.contest_type)}</strong>
                </div>

                <div className="cd-summary-row">
                  <span>Start</span>
                  <strong>{formatDate(contest.start_at)}</strong>
                </div>

                <div className="cd-summary-row">
                  <span>End</span>
                  <strong>{formatDate(contest.end_at)}</strong>
                </div>

                <div className="cd-summary-row">
                  <span>Duration</span>
                  <strong>{duration}</strong>
                </div>

                <div className="cd-summary-row">
                  <span>Participant Limit</span>
                  <strong>
                    {contest.max_participants
                      ? contest.max_participants.toLocaleString('en-IN')
                      : 'No limit'}
                  </strong>
                </div>

                <div className="cd-summary-row">
                  <span>Visibility</span>
                  <strong>{contest.is_public ? 'Public' : 'Private'}</strong>
                </div>

                <div className="cd-sidebar-divider" />

                {isScheduled && (
                  <button
                    type="button"
                    className="cd-primary-btn cd-sidebar-btn"
                    onClick={handleRegister}
                    disabled={
                      registering ||
                      registered ||
                      !registrationState.allowed
                    }
                  >
                    {registering ? (
                      <>
                        <RefreshCw size={16} className="cd-spin" />
                        Registering...
                      </>
                    ) : registered ? (
                      <>
                        <CheckCircle2 size={16} />
                        Registered
                      </>
                    ) : (
                      <>
                        Register Now
                        <ArrowUpRight size={16} />
                      </>
                    )}
                  </button>
                )}

                {registered && (
                  <p className="cd-joined-message">
                    <CheckCircle2 size={14} />
                    You are registered for this contest.
                  </p>
                )}

                {isLive && (
                  <p className="cd-sidebar-note">
                    <span className="cd-live-dot" />
                    Contest is currently live.
                  </p>
                )}

                {isCompleted && (
                  <p className="cd-sidebar-note">
                    This contest has been completed.
                  </p>
                )}
              </div>

              <div className="cd-sidebar-card cd-help-card">
                <div className="cd-help-icon">
                  <Zap size={22} />
                </div>
                <h3>Ready to compete?</h3>
                <p>
                  Practice consistently, improve your logic, and keep building
                  your problem-solving skills.
                </p>
                <Link to="/problems" className="cd-help-link">
                  Practice Problems
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </aside>
          </div>

          <Link to="/dashboard" className="cd-bottom-back">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </Layout>
  )
}

const styles = `
  .cd-page {
    min-height: 100vh;
    padding: 30px clamp(16px, 5vw, 76px) 70px;
    background:
      radial-gradient(ellipse at 10% 0%, rgba(184,243,107,.075), transparent 33%),
      radial-gradient(ellipse at 90% 30%, rgba(184,243,107,.035), transparent 35%),
      #05090d;
    color: #f0f4ef;
    overflow: hidden;
  }

  .cd-container {
    max-width: 1440px;
    margin: 0 auto;
  }

  .cd-back-link,
  .cd-bottom-back {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: #a6b1a8;
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    transition: color .2s;
  }

  .cd-back-link {
    margin-bottom: 22px;
  }

  .cd-bottom-back {
    margin-top: 24px;
  }

  .cd-back-link:hover,
  .cd-bottom-back:hover {
    color: #b8f36b;
  }

  .cd-hero {
    position: relative;
    isolation: isolate;
    min-height: 340px;
    padding: clamp(28px, 5vw, 50px);
    border: 1px solid rgba(184,243,107,.17);
    border-radius: 26px;
    background:
      radial-gradient(ellipse at 85% 50%, rgba(184,243,107,.13), transparent 38%),
      linear-gradient(125deg, #131f1a, #0b1115 75%);
    overflow: hidden;
    margin-bottom: 23px;
  }

  .cd-hero-content {
    position: relative;
    z-index: 2;
    max-width: 760px;
  }

  .cd-hero-label {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #b8f36b;
    font-size: 12px;
    font-weight: 850;
    letter-spacing: 1.8px;
    margin-bottom: 18px;
  }

  .cd-hero-status {
    margin-bottom: 15px;
  }

  .cd-status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border-radius: 30px;
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 750;
  }

  .cd-status-ongoing,
  .cd-status-live {
    color: #b8f36b;
    background: rgba(184,243,107,.1);
    border: 1px solid rgba(184,243,107,.2);
  }

  .cd-status-scheduled {
    color: #c1d5b0;
    background: rgba(184,243,107,.08);
    border: 1px solid rgba(184,243,107,.18);
  }

  .cd-status-completed,
  .cd-status-cancelled,
  .cd-status-draft {
    color: #a8b2aa;
    background: rgba(255,255,255,.07);
    border: 1px solid rgba(255,255,255,.1);
  }

  .cd-live-dot {
    width: 7px;
    height: 7px;
    display: inline-block;
    flex-shrink: 0;
    background: #b8f36b;
    border-radius: 50%;
    box-shadow: 0 0 9px rgba(184,243,107,.8);
  }

  .cd-hero h1 {
    color: #f2f6f0;
    font-size: clamp(31px, 4.4vw, 49px);
    font-weight: 850;
    letter-spacing: -1.8px;
    line-height: 1.15;
    margin: 0 0 14px;
  }

  .cd-hero-content > p {
    color: #a0ada3;
    font-size: 15px;
    line-height: 1.8;
    max-width: 650px;
    margin: 0;
  }

  .cd-hero-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 17px 23px;
    margin-top: 22px;
  }

  .cd-hero-meta span {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #aab5ab;
    font-size: 13px;
  }

  .cd-hero-meta svg {
    flex-shrink: 0;
    color: #b8f36b;
  }

  .cd-hero-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 17px;
    margin-top: 27px;
  }

  .cd-primary-btn {
    min-height: 45px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 0 19px;
    border-radius: 11px;
    border: 1px solid #b8f36b;
    background: #b8f36b;
    color: #0b1108;
    font-size: 13px;
    font-weight: 800;
    text-decoration: none;
    cursor: pointer;
    transition: all .2s;
  }

  .cd-primary-btn:hover:not(:disabled) {
    background: #ccff8b;
    border-color: #ccff8b;
    box-shadow: 0 0 23px rgba(184,243,107,.2);
    transform: translateY(-1px);
  }

  .cd-primary-btn:disabled {
    opacity: .65;
    cursor: not-allowed;
  }

  .cd-prize {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #a9b5aa;
    font-size: 13px;
  }

  .cd-prize svg {
    color: #b8f36b;
  }

  .cd-prize strong {
    color: #dff5c6;
    font-size: 14px;
  }

  .cd-live-message,
  .cd-completed-message {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: #b8f36b;
    font-size: 13px;
    font-weight: 700;
  }

  .cd-completed-message {
    color: #a8b2aa;
  }

  .cd-registration-message,
  .cd-registration-note {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 14px 0 0;
    font-size: 12px;
    line-height: 1.6;
  }

  .cd-registration-message.success {
    color: #b8f36b;
  }

  .cd-registration-message.error {
    color: #ff9999;
  }

  .cd-registration-note {
    color: #aebaa9;
  }

  .cd-hero-decoration {
    position: absolute;
    z-index: 1;
    width: 360px;
    height: 360px;
    right: 30px;
    top: 50%;
    transform: translateY(-50%);
    display: grid;
    place-items: center;
    pointer-events: none;
  }

  .cd-orbit {
    position: absolute;
    border: 1px solid rgba(184,243,107,.15);
    border-radius: 50%;
  }

  .cd-orbit-one {
    width: 180px;
    height: 180px;
  }

  .cd-orbit-two {
    width: 260px;
    height: 260px;
    border-color: rgba(184,243,107,.1);
  }

  .cd-orbit-three {
    width: 340px;
    height: 340px;
    border-color: rgba(184,243,107,.06);
  }

  .cd-trophy-icon {
    width: 115px;
    height: 115px;
    display: grid;
    place-items: center;
    color: #b8f36b;
    border: 1px solid rgba(184,243,107,.24);
    border-radius: 35px;
    background: rgba(184,243,107,.07);
    box-shadow: 0 0 70px rgba(184,243,107,.1);
    transform: rotate(-8deg);
  }

  .cd-floating-star {
    position: absolute;
    color: #b8f36b;
    animation: cd-float 3.5s ease-in-out infinite;
  }

  .star-one {
    top: 60px;
    right: 80px;
  }

  .star-two {
    bottom: 70px;
    left: 55px;
    animation-delay: .8s;
  }

  @keyframes cd-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-13px); }
  }

  .cd-stat-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 13px;
    margin-bottom: 27px;
  }

  .cd-stat {
    display: flex;
    align-items: center;
    gap: 13px;
    min-width: 0;
    padding: 18px;
    border: 1px solid rgba(255,255,255,.075);
    border-radius: 16px;
    background: rgba(14,21,24,.8);
  }

  .cd-stat-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 13px;
    color: #b8f36b;
    background: rgba(184,243,107,.09);
  }

  .cd-stat strong {
    display: block;
    font-size: 14px;
    font-weight: 800;
    line-height: 1.5;
    overflow-wrap: anywhere;
    color: #edf3eb;
    margin-bottom: 4px;
  }

  .cd-stat span {
    color: #849087;
    font-size: 12px;
  }

  .cd-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 305px;
    align-items: start;
    gap: 20px;
  }

  .cd-main {
    min-width: 0;
  }

  .cd-panel {
    padding: 26px;
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 19px;
    background: rgba(13,19,22,.88);
  }

  .cd-panel-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 25px;
  }

  .cd-panel-heading h2 {
    color: #eff4ed;
    font-size: 21px;
    font-weight: 800;
    margin: 0 0 7px;
  }

  .cd-panel-heading p {
    color: #89958c;
    font-size: 13px;
    margin: 0;
  }

  .cd-heading-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 13px;
    color: #b8f36b;
    background: rgba(184,243,107,.09);
  }

  .cd-overview-text p {
    color: #a0aca2;
    font-size: 14px;
    line-height: 1.85;
    margin: 0 0 13px;
  }

  .cd-subheading {
    color: #edf3eb;
    font-size: 16px;
    font-weight: 800;
    margin: 27px 0 15px;
  }

  .cd-information-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .cd-information-item {
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-width: 0;
    padding: 15px;
    border: 1px solid rgba(255,255,255,.065);
    border-radius: 12px;
    background: rgba(255,255,255,.025);
  }

  .cd-information-item span {
    color: #819087;
    font-size: 12px;
  }

  .cd-information-item strong {
    color: #e7eee5;
    font-size: 13px;
    line-height: 1.6;
    font-weight: 750;
    overflow-wrap: anywhere;
  }

  .cd-info-ongoing,
  .cd-info-live,
  .cd-info-scheduled {
    color: #b8f36b !important;
  }

  .cd-info-completed,
  .cd-info-cancelled {
    color: #a8b2aa !important;
  }

  .cd-info-callout {
    display: flex;
    align-items: flex-start;
    gap: 13px;
    margin-top: 23px;
    padding: 16px;
    border: 1px solid rgba(184,243,107,.14);
    border-radius: 13px;
    background: rgba(184,243,107,.045);
  }

  .cd-info-callout > svg {
    flex-shrink: 0;
    color: #b8f36b;
    margin-top: 2px;
  }

  .cd-info-callout strong {
    display: block;
    color: #dff1d2;
    font-size: 13px;
    margin-bottom: 5px;
  }

  .cd-info-callout p {
    color: #91a08f;
    font-size: 12px;
    line-height: 1.7;
    margin: 0;
  }

  .cd-sidebar {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .cd-sidebar-card {
    padding: 21px;
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 17px;
    background: rgba(13,19,22,.9);
  }

  .cd-sidebar-title {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 17px;
    border-bottom: 1px solid rgba(255,255,255,.075);
    margin-bottom: 8px;
  }

  .cd-sidebar-title svg {
    color: #b8f36b;
  }

  .cd-sidebar-title h3 {
    color: #edf3eb;
    font-size: 15px;
    font-weight: 800;
    margin: 0;
  }

  .cd-summary-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255,255,255,.045);
  }

  .cd-summary-row span {
    color: #86938a;
    font-size: 12px;
  }

  .cd-summary-row strong {
    max-width: 65%;
    color: #e5ece3;
    font-size: 12px;
    line-height: 1.5;
    font-weight: 750;
    text-align: right;
    overflow-wrap: anywhere;
  }

  .cd-summary-row .cd-summary-ongoing,
  .cd-summary-row .cd-summary-live,
  .cd-summary-row .cd-summary-scheduled {
    color: #b8f36b;
  }

  .cd-summary-row .cd-summary-completed,
  .cd-summary-row .cd-summary-cancelled {
    color: #a8b2aa;
  }

  .cd-sidebar-divider {
    height: 1px;
    background: rgba(255,255,255,.075);
    margin: 17px 0;
  }

  .cd-sidebar-btn {
    width: 100%;
  }

  .cd-joined-message,
  .cd-sidebar-note {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #b8f36b;
    font-size: 11px;
    line-height: 1.6;
    margin: 12px 0 0;
  }

  .cd-sidebar-note {
    color: #a8b2aa;
  }

  .cd-help-card {
    background:
      radial-gradient(ellipse at 90% 0%, rgba(184,243,107,.1), transparent 50%),
      rgba(13,19,22,.9);
  }

  .cd-help-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    color: #b8f36b;
    border-radius: 13px;
    background: rgba(184,243,107,.1);
    margin-bottom: 15px;
  }

  .cd-help-card h3 {
    color: #eaf0e8;
    font-size: 16px;
    font-weight: 800;
    margin: 0 0 9px;
  }

  .cd-help-card p {
    color: #89968d;
    font-size: 13px;
    line-height: 1.7;
    margin: 0 0 17px;
  }

  .cd-help-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #b8f36b;
    font-size: 13px;
    font-weight: 750;
    text-decoration: none;
  }

  .cd-help-link:hover {
    color: #d0ff99;
  }

  .cd-state {
    min-height: 75vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 13px;
  }

  .cd-state h1,
  .cd-state h2 {
    color: #edf3eb;
    font-size: 27px;
    margin: 0;
  }

  .cd-state p {
    max-width: 480px;
    color: #89958c;
    font-size: 14px;
    line-height: 1.7;
    margin: 0 0 12px;
  }

  .cd-state-icon {
    color: #b8f36b;
    margin-bottom: 5px;
  }

  .cd-loader {
    width: 38px;
    height: 38px;
    border: 3px solid rgba(184,243,107,.15);
    border-top-color: #b8f36b;
    border-radius: 50%;
    animation: cd-spin 0.8s linear infinite;
  }

  .cd-spin {
    animation: cd-spin 0.8s linear infinite;
  }

  @keyframes cd-spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1050px) {
    .cd-content-layout {
      grid-template-columns: minmax(0, 1fr) 270px;
    }

    .cd-hero-decoration {
      right: -70px;
      opacity: .6;
    }

    .cd-hero-content {
      max-width: 75%;
    }

    .cd-stat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 760px) {
    .cd-content-layout {
      grid-template-columns: 1fr;
    }

    .cd-hero-decoration {
      opacity: .2;
      right: -130px;
    }

    .cd-hero-content {
      max-width: 100%;
    }
  }

  @media (max-width: 540px) {
    .cd-page {
      padding: 23px 14px 45px;
    }

    .cd-hero {
      padding: 25px 20px;
      border-radius: 19px;
    }

    .cd-hero h1 {
      font-size: 32px;
      letter-spacing: -1px;
    }

    .cd-hero-content > p {
      font-size: 14px;
    }

    .cd-hero-meta {
      flex-direction: column;
      gap: 11px;
    }

    .cd-hero-actions {
      align-items: flex-start;
      flex-direction: column;
    }

    .cd-stat-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }

    .cd-stat {
      padding: 13px 10px;
      gap: 9px;
    }

    .cd-stat-icon {
      width: 36px;
      height: 36px;
    }

    .cd-stat strong {
      font-size: 12px;
    }

    .cd-stat span {
      font-size: 11px;
    }

    .cd-panel {
      padding: 18px 14px;
    }

    .cd-panel-heading h2 {
      font-size: 18px;
    }

    .cd-information-grid {
      grid-template-columns: 1fr;
    }

    .cd-hero-decoration {
      display: none;
    }
  }
`
