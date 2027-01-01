import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Trophy,
  Medal,
  Crown,
  Search,
  Code2,
  TrendingUp,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Users,
} from 'lucide-react'
import Layout from '../components/Layout'
import api from '../services/api'

const API_ORIGIN = (api.defaults.baseURL || 'http://localhost:8000/api/v1')
  .replace(/\/api\/v1\/?$/, '')

const getAvatarUrl = (url) => {
  if (!url) return null

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
}

const getInitials = (name = '') => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || '?'
}

const formatRating = (rating) => {
  const value = Number(rating)
  return Number.isFinite(value) ? value.toLocaleString() : '0'
}

const Leaderboard = () => {
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState('All Time')

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/leaderboards/global')

      const responseData = response.data || {}
      const leaderboardItems = Array.isArray(responseData.items)
        ? responseData.items
        : []

      setUsers(
        leaderboardItems.map(user => ({
          ...user,
          rank: Number(user.rank) || 0,
          rating: Number(user.rating) || 0,
          highest_rating: Number(user.highest_rating) || 0,
          rated_contests_count: Number(user.rated_contests_count) || 0,
          display_name: user.display_name || user.username || 'Unknown User',
          username: user.username || 'unknown',
        }))
      )

      setTotal(Number(responseData.total) || leaderboardItems.length)
    } catch (err) {
      console.error('Leaderboard fetch error:', err)

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to load the leaderboard. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return [...users]
      .filter(user => {
        if (!query) return true

        return `${user.display_name} ${user.username}`
          .toLowerCase()
          .includes(query)
      })
      .sort((a, b) => a.rank - b.rank)
  }, [users, search])

  const podium = useMemo(() => {
    const topThree = [...users]
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 3)

    return [topThree[1], topThree[0], topThree[2]].filter(Boolean)
  }, [users])

  const highestRating = users.length
    ? Math.max(...users.map(user => user.rating))
    : 0

  const totalRatedContestEntries = users.reduce(
    (sum, user) => sum + user.rated_contests_count,
    0
  )

  const periods = ['Weekly', 'Monthly', 'All Time']

  return (
    <Layout showNavbar={false} showFooter={false}>
      <main className="lb-page">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');

          .lb-page {
            min-height: 100vh;
            background:
              radial-gradient(ellipse at 50% 0%, rgba(184,243,107,.09), transparent 38%),
              radial-gradient(ellipse at 90% 45%, rgba(69,107,142,.09), transparent 35%),
              #05090D;
            color: #edf2ed;
            font-family: 'DM Sans', sans-serif;
            padding: 35px 5.5% 90px;
            overflow: hidden;
          }

          .lb-container {
            max-width: 1250px;
            margin: auto;
          }

          .lb-back-button {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            padding: 11px 18px;
            margin-bottom: 35px;
            border: 1px solid rgba(184,243,107,.35);
            border-radius: 10px;
            background: rgba(184,243,107,.08);
            color: #B8F36B;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            transition: all .25s ease;
          }

          .lb-back-button:hover {
            background: #B8F36B;
            color: #11180c;
            border-color: #B8F36B;
            transform: translateX(-3px);
          }

          .lb-heading {
            text-align: center;
            margin-bottom: 48px;
          }

          .lb-eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: #B8F36B;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-bottom: 17px;
          }

          .lb-heading h1 {
            font-family: 'Space Grotesk', sans-serif;
            font-size: clamp(38px, 6vw, 65px);
            letter-spacing: -2.8px;
            line-height: 1.08;
            margin: 0 0 16px;
            font-weight: 700;
          }

          .lb-heading h1 span {
            color: #B8F36B;
          }

          .lb-heading p {
            color: #89958d;
            font-size: 16px;
            margin: 0;
          }

          .lb-stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
            margin-bottom: 48px;
          }

          .lb-stat {
            border: 1px solid rgba(255,255,255,.085);
            background: rgba(255,255,255,.025);
            border-radius: 17px;
            padding: 21px 23px;
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .lb-stat-icon {
            width: 43px;
            height: 43px;
            border-radius: 13px;
            display: grid;
            place-items: center;
            background: rgba(184,243,107,.10);
            color: #B8F36B;
            flex-shrink: 0;
          }

          .lb-stat-label {
            color: #89958d;
            font-size: 13px;
            margin-bottom: 5px;
          }

          .lb-stat-value {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: -.7px;
          }

          .lb-section-title {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 25px;
            gap: 15px;
          }

          .lb-section-title h2 {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 23px;
            margin: 0;
            letter-spacing: -.7px;
          }

          .lb-section-title p {
            color: #77847b;
            font-size: 13px;
            margin: 6px 0 0;
          }

          .lb-podium {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 17px;
            align-items: end;
            margin-bottom: 65px;
          }

          .lb-podium-card {
            position: relative;
            text-align: center;
            border: 1px solid rgba(255,255,255,.09);
            background: linear-gradient(155deg,rgba(255,255,255,.055),rgba(255,255,255,.015));
            border-radius: 20px;
            padding: 28px 15px 25px;
            overflow: hidden;
            transition: .3s;
          }

          .lb-podium-card:hover {
            transform: translateY(-5px);
            border-color: rgba(184,243,107,.35);
          }

          .lb-podium-card.first {
            padding-top: 38px;
            padding-bottom: 38px;
            border-color: rgba(184,243,107,.34);
            background: linear-gradient(155deg,rgba(184,243,107,.105),rgba(255,255,255,.018));
          }

          .lb-crown {
            color: #B8F36B;
            margin-bottom: 15px;
            filter: drop-shadow(0 0 12px rgba(184,243,107,.3));
          }

          .lb-avatar {
            width: 65px;
            height: 65px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            margin: 0 auto 14px;
            background: linear-gradient(145deg,#253a2a,#111d17);
            border: 2px solid rgba(184,243,107,.48);
            color: #B8F36B;
            font-family: 'Space Grotesk', sans-serif;
            font-size: 23px;
            font-weight: 700;
            overflow: hidden;
            position: relative;
          }

          .lb-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            position: absolute;
            inset: 0;
          }

          .first .lb-avatar {
            width: 78px;
            height: 78px;
            font-size: 28px;
          }

          .lb-rank {
            display: inline-flex;
            padding: 5px 11px;
            border-radius: 30px;
            background: rgba(184,243,107,.10);
            color: #B8F36B;
            font-size: 11px;
            font-weight: 700;
            margin-bottom: 13px;
          }

          .lb-user-name {
            font-family: 'Space Grotesk', sans-serif;
            font-size: 17px;
            font-weight: 700;
            margin-bottom: 5px;
          }

          .lb-username {
            color: #839087;
            font-size: 12px;
            margin-bottom: 18px;
          }

          .lb-points {
            color: #B8F36B;
            font-family: 'Space Grotesk', sans-serif;
            font-size: 25px;
            font-weight: 700;
          }

          .lb-points-label {
            color: #859087;
            font-size: 12px;
            margin-top: 3px;
          }

          .lb-podium-info {
            display: flex;
            justify-content: center;
            gap: 18px;
            border-top: 1px solid rgba(255,255,255,.08);
            padding-top: 16px;
            margin-top: 18px;
            color: #9aa69d;
            font-size: 12px;
          }

          .lb-podium-info span {
            display: flex;
            align-items: center;
            gap: 5px;
          }

          .lb-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            margin-bottom: 19px;
            flex-wrap: wrap;
          }

          .lb-tabs {
            display: flex;
            gap: 5px;
            padding: 5px;
            border: 1px solid rgba(255,255,255,.09);
            background: rgba(255,255,255,.025);
            border-radius: 12px;
          }

          .lb-tab {
            padding: 9px 17px;
            border: 0;
            border-radius: 8px;
            background: transparent;
            color: #8e9b91;
            font-family: inherit;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: .2s;
          }

          .lb-tab.active {
            background: #B8F36B;
            color: #11180c;
          }

          .lb-tab:disabled {
            opacity: .35;
            cursor: not-allowed;
          }

          .lb-search {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 0 14px;
            min-width: 235px;
            height: 42px;
            border: 1px solid rgba(255,255,255,.10);
            background: rgba(255,255,255,.035);
            border-radius: 11px;
            color: #839087;
          }

          .lb-search input {
            width: 100%;
            background: transparent;
            border: 0;
            outline: 0;
            color: #f1f5ef;
            font-family: inherit;
            font-size: 14px;
          }

          .lb-search input::placeholder {
            color: #68756c;
          }

          .lb-table-wrap {
            border: 1px solid rgba(255,255,255,.09);
            background: rgba(255,255,255,.022);
            border-radius: 17px;
            overflow: hidden;
          }

          .lb-table {
            width: 100%;
            border-collapse: collapse;
            text-align: left;
          }

          .lb-table th {
            color: #7f8c82;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 700;
            padding: 17px 21px;
            background: rgba(255,255,255,.025);
          }

          .lb-table td {
            padding: 17px 21px;
            border-top: 1px solid rgba(255,255,255,.055);
            font-size: 14px;
            color: #dce4dc;
          }

          .lb-table tbody tr {
            transition: .2s;
          }

          .lb-table tbody tr:hover {
            background: rgba(184,243,107,.035);
          }

          .lb-rank-number {
            color: #8c998f;
            font-family: 'Space Grotesk', sans-serif;
            font-weight: 700;
            font-size: 15px;
          }

          .lb-player {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 175px;
          }

          .lb-mini-avatar {
            width: 37px;
            height: 37px;
            border-radius: 12px;
            background: rgba(184,243,107,.09);
            color: #B8F36B;
            display: grid;
            place-items: center;
            font-weight: 700;
            overflow: hidden;
            position: relative;
            flex-shrink: 0;
          }

          .lb-mini-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            position: absolute;
            inset: 0;
          }

          .lb-player-name {
            font-weight: 700;
            font-size: 14px;
            margin-bottom: 4px;
          }

          .lb-player-handle {
            color: #78867d;
            font-size: 12px;
          }

          .lb-score {
            color: #B8F36B !important;
            font-family: 'Space Grotesk', sans-serif;
            font-weight: 700;
          }

          .lb-level {
            display: inline-flex;
            padding: 6px 10px;
            border-radius: 7px;
            background: rgba(255,255,255,.055);
            color: #aab6ab;
            font-size: 11px;
          }

          .lb-empty {
            text-align: center;
            padding: 45px 20px;
            color: #859087;
          }

          .lb-state {
            border: 1px solid rgba(255,255,255,.09);
            background: rgba(255,255,255,.025);
            border-radius: 17px;
            padding: 35px 20px;
            text-align: center;
            color: #89958d;
            margin-bottom: 40px;
          }

          .lb-state svg {
            margin-bottom: 12px;
            color: #B8F36B;
          }

          .lb-state p {
            margin: 0 0 15px;
            font-size: 14px;
          }

          .lb-retry {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 17px;
            background: rgba(184,243,107,.10);
            border: 1px solid rgba(184,243,107,.3);
            border-radius: 9px;
            color: #B8F36B;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
          }

          .lb-retry:hover {
            background: #B8F36B;
            color: #11180c;
          }

          .lb-note {
            color: #77847b;
            font-size: 12px;
            margin-top: 10px;
          }

          @media(max-width:760px) {
            .lb-page {
              padding: 25px 4% 60px;
            }

            .lb-stats {
              gap: 10px;
            }

            .lb-stat {
              padding: 15px 12px;
              gap: 9px;
            }

            .lb-stat-value {
              font-size: 19px;
            }

            .lb-stat-label {
              font-size: 12px;
            }

            .lb-stat-icon {
              width: 35px;
              height: 35px;
            }

            .lb-podium {
              gap: 9px;
            }

            .lb-podium-card {
              padding: 22px 8px;
            }

            .lb-podium-card.first {
              padding: 28px 8px;
            }

            .lb-user-name {
              font-size: 13px;
            }

            .lb-username {
              font-size: 11px;
            }

            .lb-podium-info {
              gap: 8px;
              font-size: 11px;
            }

            .lb-toolbar {
              align-items: stretch;
            }

            .lb-search {
              flex: 1;
              min-width: 100%;
            }

            .lb-table-wrap {
              overflow-x: auto;
            }

            .lb-table {
              min-width: 650px;
            }
          }

          @media(max-width:430px) {
            .lb-heading h1 {
              letter-spacing: -1.8px;
            }

            .lb-stats {
              grid-template-columns: 1fr;
            }

            .lb-stat {
              padding: 13px 16px;
            }

            .lb-podium {
              grid-template-columns: 1fr;
              align-items: stretch;
            }

            .lb-podium-card.first {
              order: -1;
            }

            .lb-podium-card {
              padding: 24px 12px;
            }

            .lb-section-title h2 {
              font-size: 20px;
            }

            .lb-tabs {
              width: 100%;
              justify-content: space-between;
            }

            .lb-tab {
              flex: 1;
              padding: 9px 5px;
              font-size: 12px;
            }
          }
        `}</style>

        <div className="lb-container">
          <button
            type="button"
            className="lb-back-button"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <section className="lb-heading">
            <div className="lb-eyebrow">
              <Sparkles size={15} /> THE COMPETITIVE EDGE
            </div>

            <h1>
              Global <span>Leaderboard</span>
            </h1>

            <p>
              Great coders aren't born. They're built one problem at a time.
            </p>
          </section>

          {error && (
            <div className="lb-state">
              <AlertCircle size={30} />
              <p>{error}</p>

              <button
                type="button"
                className="lb-retry"
                onClick={fetchLeaderboard}
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          )}

          {!error && (
            <>
              <section className="lb-stats">
                <div className="lb-stat">
                  <div className="lb-stat-icon">
                    <Users size={21} />
                  </div>

                  <div>
                    <div className="lb-stat-label">
                      Total Competitors
                    </div>

                    <div className="lb-stat-value">
                      {loading ? '—' : total.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="lb-stat">
                  <div className="lb-stat-icon">
                    <Trophy size={21} />
                  </div>

                  <div>
                    <div className="lb-stat-label">
                      Rated Contest Entries
                    </div>

                    <div className="lb-stat-value">
                      {loading ? '—' : totalRatedContestEntries.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="lb-stat">
                  <div className="lb-stat-icon">
                    <TrendingUp size={21} />
                  </div>

                  <div>
                    <div className="lb-stat-label">
                      Highest Rating
                    </div>

                    <div className="lb-stat-value">
                      {loading ? '—' : formatRating(highestRating)}
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <div className="lb-section-title">
                  <div>
                    <h2>Hall of Fame</h2>
                    <p>The top performers leading the arena.</p>
                  </div>

                  <Crown color="#B8F36B" size={25} />
                </div>

                {loading ? (
                  <div className="lb-state">
                    <RefreshCw size={28} />
                    <p>Loading leaderboard...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="lb-state">
                    <Trophy size={28} />
                    <p>No leaderboard participants found yet.</p>
                  </div>
                ) : (
                  <div className="lb-podium">
                    {podium.map((user, index) => {
                      const isFirst = user.rank === 1

                      return (
                        <motion.div
                          key={user.user_id}
                          className={`lb-podium-card ${isFirst ? 'first' : ''}`}
                          initial={{ opacity: 0, y: 25 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: index * 0.12,
                            duration: 0.5,
                          }}
                        >
                          {isFirst && (
                            <Crown className="lb-crown" size={31} />
                          )}

                          <div className="lb-rank">
                            {isFirst ? '♛ CHAMPION' : `#${user.rank} RANK`}
                          </div>

                          <div className="lb-avatar">
                            {getInitials(user.display_name)}

                            {user.avatar_url && (
                              <img
                                src={getAvatarUrl(user.avatar_url)}
                                alt={user.display_name}
                                onError={e => e.currentTarget.remove()}
                              />
                            )}
                          </div>

                          <div className="lb-user-name">
                            {user.display_name}
                          </div>

                          <div className="lb-username">
                            @{user.username.replace(/^@/, '')}
                          </div>

                          <div className="lb-points">
                            {formatRating(user.rating)}
                          </div>

                          <div className="lb-points-label">
                            Current Rating
                          </div>

                          <div className="lb-podium-info">
                            <span>
                              <TrendingUp size={13} />
                              Best: {formatRating(user.highest_rating)}
                            </span>

                            <span>
                              <Code2 size={13} />
                              {user.rated_contests_count} contests
                            </span>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section>
                <div className="lb-section-title">
                  <div>
                    <h2>Rankings</h2>
                    <p>Discover who's making moves in the arena.</p>
                  </div>

                  <Medal color="#B8F36B" size={25} />
                </div>

                <div className="lb-toolbar">
                  <div className="lb-tabs">
                    {periods.map(item => (
                      <button
                        key={item}
                        type="button"
                        title={
                          item === 'All Time'
                            ? 'Global leaderboard'
                            : `${item} rankings are not available yet`
                        }
                        disabled={item !== 'All Time'}
                        className={`lb-tab ${period === item ? 'active' : ''}`}
                        onClick={() => setPeriod(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="lb-search">
                    <Search size={17} />

                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search competitors..."
                    />
                  </div>
                </div>

                <div className="lb-table-wrap">
                  <table className="lb-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Competitor</th>
                        <th>Rating</th>
                        <th>Highest Rating</th>
                        <th>Rated Contests</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5">
                            <div className="lb-empty">
                              <RefreshCw size={25} />
                              <p>Loading rankings...</p>
                            </div>
                          </td>
                        </tr>
                      ) : filteredUsers.length > 0 ? (
                        filteredUsers.map((user, index) => (
                          <motion.tr
                            key={user.user_id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: index * 0.025 }}
                          >
                            <td>
                              <span className="lb-rank-number">
                                #{user.rank}
                              </span>
                            </td>

                            <td>
                              <div className="lb-player">
                                <div className="lb-mini-avatar">
                                  {getInitials(user.display_name)}

                                  {user.avatar_url && (
                                    <img
                                      src={getAvatarUrl(user.avatar_url)}
                                      alt={user.display_name}
                                      onError={e => e.currentTarget.remove()}
                                    />
                                  )}
                                </div>

                                <div>
                                  <div className="lb-player-name">
                                    {user.display_name}
                                  </div>

                                  <div className="lb-player-handle">
                                    @{user.username.replace(/^@/, '')}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="lb-score">
                              {formatRating(user.rating)}
                            </td>

                            <td>
                              {formatRating(user.highest_rating)}
                            </td>

                            <td>
                              <span className="lb-level">
                                {user.rated_contests_count}
                              </span>
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5">
                            <div className="lb-empty">
                              <Search size={27} />
                              <p>
                                No competitors found. Try another search.
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <p className="lb-note">
                  Showing global rankings based on current contest ratings.
                  Weekly and monthly rankings are not available yet.
                </p>
              </section>
            </>
          )}
        </div>
      </main>
    </Layout>
  )
}

export default Leaderboard