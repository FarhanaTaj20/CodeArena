
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Trophy,
  Code2,
  Award,
  Megaphone,
  CalendarDays,
  Search,
  Settings,
  X,
  ChevronRight,
  Clock,
  Filter,
  Inbox,
} from 'lucide-react'

const initialNotifications = [
  {
    id: 1,
    type: 'submission',
    title: 'Submission Accepted!',
    message: 'Your solution for Two Sum has been accepted. Great job!',
    date: '2026-12-30',
    time: '10:42 AM',
    read: false,
  },
  {
    id: 2,
    type: 'contest',
    title: 'Contest Starting Soon',
    message: 'Weekly Coding Challenge starts soon. Get ready to compete!',
    date: '2026-12-30',
    time: '09:30 AM',
    read: false,
  },
  {
    id: 3,
    type: 'achievement',
    title: 'Achievement Unlocked',
    message: 'You earned the Problem Solver badge. Keep up the momentum!',
    date: '2026-12-29',
    time: '06:15 PM',
    read: false,
  },
  {
    id: 4,
    type: 'announcement',
    title: 'Platform Update',
    message: 'We have improved the code editor experience and added new practice problems.',
    date: '2026-12-29',
    time: '11:00 AM',
    read: true,
  },
  {
    id: 5,
    type: 'submission',
    title: 'Wrong Answer',
    message: 'Your submission for Valid Parentheses did not pass all test cases. Review your approach.',
    date: '2026-12-28',
    time: '04:22 PM',
    read: true,
  },
  {
    id: 6,
    type: 'contest',
    title: 'Contest Results Published',
    message: 'The results for December Challenge are now available. Check your ranking!',
    date: '2026-12-27',
    time: '08:30 PM',
    read: true,
  },
  {
    id: 7,
    type: 'achievement',
    title: 'Coding Streak: 7 Days',
    message: 'You have maintained a 7-day coding streak. Consistency pays off!',
    date: '2026-12-26',
    time: '12:00 PM',
    read: true,
  },
  {
    id: 8,
    type: 'announcement',
    title: 'New Problems Added',
    message: 'Fresh algorithm and data structure challenges have been added to the practice library.',
    date: '2026-12-25',
    time: '10:00 AM',
    read: true,
  },
]

const notificationTypes = {
  submission: {
    label: 'Submissions',
    icon: Code2,
    color: '#B8F36B',
    background: 'rgba(184,243,107,.10)',
  },
  contest: {
    label: 'Contests',
    icon: Trophy,
    color: '#F3C46D',
    background: 'rgba(243,196,109,.10)',
  },
  achievement: {
    label: 'Achievements',
    icon: Award,
    color: '#C39BFF',
    background: 'rgba(195,155,255,.10)',
  },
  announcement: {
    label: 'Announcements',
    icon: Megaphone,
    color: '#75C7FF',
    background: 'rgba(117,199,255,.10)',
  },
}

function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [activeFilter, setActiveFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const unreadCount = notifications.filter(item => !item.read).length
  const readCount = notifications.length - unreadCount

  const filteredNotifications = useMemo(() => {
    return notifications.filter(item => {
      const matchesFilter =
        activeFilter === 'all' || item.type === activeFilter

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase())

      const matchesUnread = !showUnreadOnly || !item.read

      return matchesFilter && matchesSearch && matchesUnread
    })
  }, [notifications, activeFilter, search, showUnreadOnly])

  const markAsRead = id => {
    setNotifications(prev =>
      prev.map(item => item.id === id ? { ...item, read: true } : item)
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })))
  }

  const deleteNotification = id => {
    setNotifications(prev => prev.filter(item => item.id !== id))
    setConfirmDelete(null)
  }

  const clearAll = () => {
    setNotifications([])
    setConfirmDelete(null)
  }

  const filters = [
    { id: 'all', label: 'All Notifications' },
    { id: 'submission', label: 'Submissions' },
    { id: 'contest', label: 'Contests' },
    { id: 'achievement', label: 'Achievements' },
    { id: 'announcement', label: 'Announcements' },
  ]

  return (
    <div className="nt-page">
      <div className="nt-background">
        <div className="nt-glow nt-glow-one" />
        <div className="nt-glow nt-glow-two" />
        <div className="nt-grid" />
      </div>

      <div className="nt-container">
        <motion.header
          className="nt-header"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link to="/profile" className="nt-back">
            <ArrowLeft size={17} />
            Back to Profile
          </Link>

          <Link to="/settings" className="nt-settings-link">
            <Settings size={17} />
            Settings
          </Link>
        </motion.header>

        <motion.section
          className="nt-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="nt-eyebrow">
            <span />
            YOUR ACTIVITY CENTER
          </div>

          <h1>Notifications<span>.</span></h1>

          <p>
            Stay updated with your submissions, contests, achievements,
            and everything happening on CodeArena.
          </p>
        </motion.section>

        <motion.section
          className="nt-stats"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="nt-stat-card">
            <div className="nt-stat-icon"><Bell size={21} /></div>
            <div>
              <span>Total Notifications</span>
              <strong>{notifications.length}</strong>
              <small>All activity updates</small>
            </div>
          </div>

          <div className="nt-stat-card">
            <div className="nt-stat-icon unread"><Inbox size={21} /></div>
            <div>
              <span>Unread</span>
              <strong>{unreadCount}</strong>
              <small>Waiting for you</small>
            </div>
          </div>

          <div className="nt-stat-card">
            <div className="nt-stat-icon read"><CheckCheck size={21} /></div>
            <div>
              <span>Read</span>
              <strong>{readCount}</strong>
              <small>Already viewed</small>
            </div>
          </div>
        </motion.section>

        <section className="nt-content">
          <div className="nt-content-heading">
            <div>
              <h2>Your Notifications</h2>
              <p>Manage your latest platform updates.</p>
            </div>

            <div className="nt-heading-actions">
              <button
                className="nt-mark-all"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                <CheckCheck size={16} />
                Mark all as read
              </button>

              <button
                className="nt-clear-all"
                onClick={() => setConfirmDelete('all')}
                disabled={notifications.length === 0}
              >
                <Trash2 size={16} />
                Clear all
              </button>
            </div>
          </div>

          <div className="nt-toolbar">
            <div className="nt-search">
              <Search size={17} />
              <input
                placeholder="Search notifications..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              className={`nt-unread-toggle ${showUnreadOnly ? 'active' : ''}`}
              onClick={() => setShowUnreadOnly(prev => !prev)}
            >
              <Filter size={15} />
              Unread only
              <span>{unreadCount}</span>
            </button>
          </div>

          <div className="nt-tabs">
            {filters.map(filter => {
              const count = filter.id === 'all'
                ? notifications.length
                : notifications.filter(item => item.type === filter.id).length

              return (
                <button
                  key={filter.id}
                  className={activeFilter === filter.id ? 'active' : ''}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                  <span>{count}</span>
                </button>
              )
            })}
          </div>

          <div className="nt-list">
            <AnimatePresence mode="popLayout">
              {filteredNotifications.map((item, index) => {
                const config = notificationTypes[item.type]
                const TypeIcon = config.icon

                return (
                  <motion.article
                    key={item.id}
                    className={`nt-item ${!item.read ? 'unread' : ''}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -25, height: 0, marginBottom: 0 }}
                    transition={{ delay: index * 0.035, duration: 0.25 }}
                    layout
                  >
                    <div
                      className="nt-item-icon"
                      style={{ color: config.color, background: config.background }}
                    >
                      <TypeIcon size={21} />
                    </div>

                    <div className="nt-item-main">
                      <div className="nt-item-top">
                        <div className="nt-title-line">
                          <h3>{item.title}</h3>
                          {!item.read && <span className="nt-unread-dot" />}
                        </div>

                        <span className="nt-item-time">
                          <Clock size={13} />
                          {item.date} · {item.time}
                        </span>
                      </div>

                      <p>{item.message}</p>

                      <div className="nt-item-bottom">
                        <span
                          className="nt-type-label"
                          style={{ color: config.color }}
                        >
                          {config.label}
                        </span>

                        <div className="nt-item-actions">
                          {!item.read && (
                            <button onClick={() => markAsRead(item.id)}>
                              <Check size={14} />
                              Mark as read
                            </button>
                          )}

                          <button
                            className="nt-delete"
                            onClick={() => setConfirmDelete(item.id)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </AnimatePresence>

            {filteredNotifications.length === 0 && (
              <div className="nt-empty">
                <div className="nt-empty-icon"><Bell size={29} /></div>
                <h3>No notifications found</h3>
                <p>
                  {notifications.length === 0
                    ? 'You are all caught up. New updates will appear here.'
                    : 'Try another category or change your search filters.'}
                </p>

                {(search || showUnreadOnly || activeFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setSearch('')
                      setShowUnreadOnly(false)
                      setActiveFilter('all')
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="nt-list-footer">
            <span>
              Showing <strong>{filteredNotifications.length}</strong> of{' '}
              <strong>{notifications.length}</strong> notifications
            </span>
            <span className="nt-live-indicator">
              <span />
              All caught up
            </span>
          </div>
        </section>

        <div className="nt-tip">
          <div className="nt-tip-icon"><Bell size={19} /></div>
          <div>
            <strong>Never miss an important update.</strong>
            <p>
              Your CodeArena activity, contest announcements, and
              achievements are collected here.
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {confirmDelete !== null && (
          <motion.div
            className="nt-confirm-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              className="nt-confirm-box"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="nt-confirm-icon"><Trash2 size={23} /></div>
              <h3>
                {confirmDelete === 'all'
                  ? 'Clear all notifications?'
                  : 'Delete this notification?'}
              </h3>
              <p>
                {confirmDelete === 'all'
                  ? 'This will remove all notifications from this page. This action cannot be undone.'
                  : 'This notification will be permanently removed from this page.'}
              </p>

              <div className="nt-confirm-actions">
                <button
                  className="nt-cancel"
                  onClick={() => setConfirmDelete(null)}
                >
                  Cancel
                </button>
                <button
                  className="nt-confirm-delete"
                  onClick={() => confirmDelete === 'all'
                    ? clearAll()
                    : deleteNotification(confirmDelete)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nt-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
          background: #05090D;
          color: #F0F3ED;
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          padding: 0 24px 70px;
        }

        .nt-background { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
        .nt-grid {
          position: absolute; inset: 0;
          background-image: linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px);
          background-size: 54px 54px;
          mask-image: linear-gradient(to bottom, black, transparent 80%);
        }
        .nt-glow { position: absolute; width: 500px; height: 500px; border-radius: 50%; filter: blur(120px); opacity: .10; }
        .nt-glow-one { background: #B8F36B; top: -280px; left: 10%; }
        .nt-glow-two { background: #5368D8; top: 500px; right: -350px; opacity: .09; }

        .nt-container { position: relative; z-index: 1; max-width: 1150px; margin: 0 auto; }
        .nt-header { height: 85px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,.07); }
        .nt-back, .nt-settings-link { display: inline-flex; align-items: center; gap: 9px; color: #9BA49A; text-decoration: none; font-size: 14px; font-weight: 600; transition: .2s; }
        .nt-back:hover, .nt-settings-link:hover { color: #B8F36B; }
        .nt-settings-link { color: #B8F36B; }

        .nt-hero { padding: 65px 0 36px; }
        .nt-eyebrow { display: flex; align-items: center; gap: 9px; color: #B8F36B; font-size: 12px; font-weight: 800; letter-spacing: 2px; margin-bottom: 17px; }
        .nt-eyebrow span { width: 7px; height: 7px; background: #B8F36B; border-radius: 50%; box-shadow: 0 0 12px #B8F36B; }
        .nt-hero h1 { margin: 0; font-size: clamp(38px, 5vw, 55px); letter-spacing: -2.5px; font-weight: 800; line-height: 1.1; }
        .nt-hero h1 span { color: #B8F36B; }
        .nt-hero p { color: #929D96; font-size: 16px; line-height: 1.7; max-width: 610px; margin: 17px 0 0; }

        .nt-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 60px; }
        .nt-stat-card { display: flex; align-items: center; gap: 16px; padding: 21px; border: 1px solid rgba(255,255,255,.075); background: rgba(255,255,255,.025); border-radius: 15px; transition: .25s; }
        .nt-stat-card:hover { border-color: rgba(184,243,107,.3); transform: translateY(-3px); background: rgba(184,243,107,.035); }
        .nt-stat-icon { width: 45px; height: 45px; flex-shrink: 0; display: grid; place-items: center; border-radius: 12px; background: rgba(184,243,107,.10); color: #B8F36B; }
        .nt-stat-icon.unread { color: #F3C46D; background: rgba(243,196,109,.10); }
        .nt-stat-icon.read { color: #75C7FF; background: rgba(117,199,255,.10); }
        .nt-stat-card span { display: block; color: #A3ADA4; font-size: 13px; font-weight: 600; }
        .nt-stat-card strong { display: block; margin-top: 5px; font-size: 27px; letter-spacing: -.7px; }
        .nt-stat-card small { display: block; margin-top: 3px; color: #69766F; font-size: 12px; }

        .nt-content { border: 1px solid rgba(255,255,255,.08); background: rgba(12,18,22,.88); border-radius: 19px; overflow: hidden; }
        .nt-content-heading { display: flex; justify-content: space-between; align-items: center; gap: 18px; padding: 27px 28px 22px; }
        .nt-content-heading h2 { font-size: 22px; margin: 0; letter-spacing: -.5px; }
        .nt-content-heading p { color: #89958D; font-size: 14px; margin: 7px 0 0; }
        .nt-heading-actions { display: flex; gap: 9px; }
        .nt-mark-all, .nt-clear-all { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 1px solid rgba(184,243,107,.25); background: rgba(184,243,107,.07); color: #B8F36B; border-radius: 8px; padding: 10px 12px; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; transition: .2s; white-space: nowrap; }
        .nt-mark-all:hover, .nt-clear-all:hover { background: rgba(184,243,107,.14); }
        .nt-clear-all { border-color: rgba(255,120,120,.2); color: #FF8989; background: rgba(255,120,120,.05); }
        .nt-clear-all:hover { background: rgba(255,120,120,.12); }
        .nt-mark-all:disabled, .nt-clear-all:disabled { opacity: .35; cursor: not-allowed; }

        .nt-toolbar { display: flex; gap: 12px; padding: 0 28px 20px; }
        .nt-search { display: flex; align-items: center; gap: 10px; flex: 1; height: 43px; padding: 0 13px; border: 1px solid rgba(255,255,255,.09); background: rgba(255,255,255,.025); border-radius: 9px; color: #78857D; }
        .nt-search input { width: 100%; background: transparent; border: 0; outline: 0; color: #E9EEE7; font: inherit; font-size: 13px; }
        .nt-search input::placeholder { color: #657169; }
        .nt-search button { background: none; border: 0; color: #8E9990; cursor: pointer; display: grid; place-items: center; }
        .nt-unread-toggle { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 43px; padding: 0 13px; border: 1px solid rgba(255,255,255,.09); border-radius: 9px; color: #A3ADA4; background: transparent; font: inherit; font-size: 12px; cursor: pointer; transition: .2s; white-space: nowrap; }
        .nt-unread-toggle.active { color: #B8F36B; border-color: rgba(184,243,107,.4); background: rgba(184,243,107,.07); }
        .nt-unread-toggle span { background: rgba(255,255,255,.09); border-radius: 5px; padding: 3px 6px; font-size: 10px; }

        .nt-tabs { display: flex; align-items: center; gap: 5px; padding: 0 28px; border-bottom: 1px solid rgba(255,255,255,.07); overflow-x: auto; }
        .nt-tabs button { position: relative; display: flex; align-items: center; gap: 7px; padding: 13px 12px 15px; background: transparent; border: 0; color: #859188; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: .2s; }
        .nt-tabs button:hover { color: #D9E2D8; }
        .nt-tabs button.active { color: #B8F36B; }
        .nt-tabs button.active::after { content: ''; position: absolute; bottom: -1px; left: 10px; right: 10px; height: 2px; background: #B8F36B; border-radius: 5px; }
        .nt-tabs button span { color: #758179; background: rgba(255,255,255,.06); border-radius: 5px; padding: 3px 6px; font-size: 10px; }

        .nt-list { padding: 8px 28px 0; }
        .nt-item { display: flex; align-items: flex-start; gap: 16px; padding: 21px 17px; border-bottom: 1px solid rgba(255,255,255,.055); border-radius: 10px; transition: background .2s; }
        .nt-item:hover { background: rgba(255,255,255,.025); }
        .nt-item.unread { background: rgba(184,243,107,.025); }
        .nt-item.unread:hover { background: rgba(184,243,107,.045); }
        .nt-item-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 12px; flex-shrink: 0; }
        .nt-item-main { flex: 1; min-width: 0; }
        .nt-item-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
        .nt-title-line { display: flex; align-items: center; gap: 9px; min-width: 0; }
        .nt-title-line h3 { margin: 0; font-size: 14px; font-weight: 750; color: #E6EBE4; }
        .nt-unread-dot { width: 7px; height: 7px; flex-shrink: 0; background: #B8F36B; border-radius: 50%; box-shadow: 0 0 9px rgba(184,243,107,.6); }
        .nt-item-time { display: inline-flex; align-items: center; gap: 6px; color: #728078; font-size: 10px; white-space: nowrap; }
        .nt-item-main > p { margin: 9px 0 13px; color: #9AA69C; font-size: 13px; line-height: 1.65; }
        .nt-item-bottom { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .nt-type-label { font-size: 10px; font-weight: 800; letter-spacing: .3px; }
        .nt-item-actions { display: flex; gap: 14px; align-items: center; }
        .nt-item-actions button { display: inline-flex; align-items: center; gap: 5px; background: transparent; border: 0; color: #A1ADA3; font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; transition: .2s; }
        .nt-item-actions button:hover { color: #B8F36B; }
        .nt-item-actions button.nt-delete:hover { color: #FF8989; }

        .nt-empty { text-align: center; padding: 65px 20px; }
        .nt-empty-icon { width: 57px; height: 57px; margin: 0 auto 16px; display: grid; place-items: center; color: #B8F36B; background: rgba(184,243,107,.09); border-radius: 16px; }
        .nt-empty h3 { color: #E5ECE3; font-size: 18px; margin: 0 0 8px; }
        .nt-empty p { color: #859187; font-size: 13px; margin: 0 0 17px; }
        .nt-empty button { color: #B8F36B; background: rgba(184,243,107,.08); border: 1px solid rgba(184,243,107,.25); border-radius: 8px; padding: 9px 14px; cursor: pointer; }
        .nt-list-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 28px; border-top: 1px solid rgba(255,255,255,.06); color: #829087; font-size: 12px; }
        .nt-list-footer strong { color: #DDE5DB; }
        .nt-live-indicator { display: inline-flex; align-items: center; gap: 7px; color: #91A092; font-size: 11px; }
        .nt-live-indicator span { width: 6px; height: 6px; border-radius: 50%; background: #B8F36B; box-shadow: 0 0 8px #B8F36B; }

        .nt-tip { display: flex; align-items: center; gap: 15px; margin-top: 22px; padding: 20px 22px; border: 1px solid rgba(184,243,107,.12); background: rgba(184,243,107,.035); border-radius: 13px; }
        .nt-tip-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 11px; color: #B8F36B; background: rgba(184,243,107,.10); flex-shrink: 0; }
        .nt-tip strong { color: #DCE6D9; font-size: 14px; }
        .nt-tip p { color: #89978D; font-size: 13px; margin: 5px 0 0; line-height: 1.5; }

        .nt-confirm-overlay { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 20px; background: rgba(0,0,0,.76); backdrop-filter: blur(9px); }
        .nt-confirm-box { width: min(420px, 100%); padding: 28px; border: 1px solid rgba(255,255,255,.12); background: #10171B; border-radius: 17px; box-shadow: 0 25px 100px rgba(0,0,0,.5); }
        .nt-confirm-icon { width: 48px; height: 48px; display: grid; place-items: center; color: #FF8989; background: rgba(255,120,120,.10); border-radius: 13px; }
        .nt-confirm-box h3 { color: #F0F3ED; font-size: 19px; margin: 17px 0 8px; }
        .nt-confirm-box p { color: #99A49B; font-size: 13px; line-height: 1.7; margin: 0; }
        .nt-confirm-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
        .nt-confirm-actions button { display: inline-flex; align-items: center; gap: 7px; padding: 10px 15px; border-radius: 8px; font: inherit; font-size: 12px; font-weight: 750; cursor: pointer; }
        .nt-cancel { color: #B0BAB1; background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.1); }
        .nt-confirm-delete { color: white; background: #C64E4E; border: 1px solid #C64E4E; }

        @media (max-width: 850px) {
          .nt-content-heading { align-items: flex-start; flex-direction: column; }
          .nt-stats { margin-bottom: 45px; }
          .nt-item-top { flex-direction: column; gap: 8px; }
        }
        @media (max-width: 600px) {
          .nt-page { padding: 0 15px 45px; }
          .nt-header { height: 68px; }
          .nt-back, .nt-settings-link { font-size: 12px; gap: 6px; }
          .nt-hero { padding: 47px 0 29px; }
          .nt-hero h1 { font-size: 38px; letter-spacing: -1.7px; }
          .nt-hero p { font-size: 14px; }
          .nt-stats { gap: 9px; margin-bottom: 38px; }
          .nt-stat-card { padding: 13px 10px; gap: 9px; }
          .nt-stat-icon { width: 36px; height: 36px; }
          .nt-stat-icon svg { width: 18px; }
          .nt-stat-card span { font-size: 10px; }
          .nt-stat-card strong { font-size: 23px; }
          .nt-stat-card small { font-size: 10px; }
          .nt-content-heading { padding: 21px 16px; }
          .nt-content-heading h2 { font-size: 19px; }
          .nt-content-heading p { font-size: 12px; }
          .nt-heading-actions { width: 100%; }
          .nt-heading-actions button { flex: 1; font-size: 11px; }
          .nt-toolbar { padding: 0 15px 16px; flex-wrap: wrap; }
          .nt-search { flex-basis: 100%; }
          .nt-unread-toggle { flex: 1; }
          .nt-tabs { padding: 0 12px; }
          .nt-tabs button { padding: 12px 9px 14px; font-size: 11px; }
          .nt-list { padding: 6px 10px 0; }
          .nt-item { gap: 11px; padding: 17px 9px; }
          .nt-item-icon { width: 37px; height: 37px; }
          .nt-item-icon svg { width: 18px; }
          .nt-title-line h3 { font-size: 13px; }
          .nt-item-main > p { font-size: 12px; }
          .nt-item-bottom { align-items: flex-start; flex-direction: column; }
          .nt-item-actions { gap: 13px; }
          .nt-list-footer { padding: 15px; font-size: 10px; }
          .nt-tip { align-items: flex-start; padding: 16px; }
          .nt-tip p { font-size: 12px; }
        }
        @media (max-width: 370px) {
          .nt-stat-card { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </div>
  )
}

export default Notifications
