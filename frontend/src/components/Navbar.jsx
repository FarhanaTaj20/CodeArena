
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Code2,
  Menu,
  X,
  Home,
  Terminal,
  Trophy,
  Medal,
  User,
  Bell,
  CircleHelp,
  LogIn,
  UserPlus,
  ChevronDown,
} from 'lucide-react'

const mainLinks = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Problems', path: '/problems', icon: Terminal },
  { name: 'Contests', path: '/contests', icon: Trophy },
  { name: 'Leaderboard', path: '/leaderboard', icon: Medal },
]

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobile = () => setMobileOpen(false)

  const navClass = ({ isActive }) =>
    `ca-nav-link ${isActive ? 'active' : ''}`

  return (
    <header className="ca-navbar">
      <style>{`
        .ca-navbar {
          width: 100%;
          height: 76px;
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(5, 9, 13, .88);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(255,255,255,.08);
          font-family: 'DM Sans', sans-serif;
        }

        .ca-navbar * { box-sizing: border-box; }

        .ca-nav-inner {
          width: min(1240px, calc(100% - 48px));
          height: 100%;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .ca-nav-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          color: #f1f5ed;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 23px;
          font-weight: 700;
          white-space: nowrap;
        }

        .ca-nav-logo {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #b8f36b;
          color: #10170a;
        }

        .ca-nav-links {
          display: flex;
          align-items: center;
          gap: 7px;
          height: 100%;
        }

        .ca-nav-link {
          height: 42px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 10px;
          color: #a2ada0;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: .2s;
          white-space: nowrap;
        }

        .ca-nav-link:hover {
          color: #b8f36b;
          background: rgba(184,243,107,.06);
        }

        .ca-nav-link.active {
          color: #b8f36b;
          background: rgba(184,243,107,.09);
        }

        .ca-nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ca-nav-icon {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 11px;
          color: #a8b3a5;
          text-decoration: none;
          background: rgba(255,255,255,.035);
          transition: .2s;
        }

        .ca-nav-icon:hover {
          border-color: rgba(184,243,107,.4);
          color: #b8f36b;
        }

        .ca-nav-login, .ca-nav-register {
          height: 41px;
          padding: 0 16px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: .2s;
        }

        .ca-nav-login {
          color: #d7dfd2;
          border: 1px solid rgba(255,255,255,.12);
        }

        .ca-nav-login:hover {
          border-color: #b8f36b;
          color: #b8f36b;
        }

        .ca-nav-register {
          color: #10170a;
          background: #b8f36b;
        }

        .ca-nav-register:hover {
          background: #c9ff83;
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(184,243,107,.15);
        }

        .ca-nav-mobile-button {
          display: none;
          width: 42px;
          height: 42px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 11px;
          color: #b8f36b;
          background: rgba(255,255,255,.04);
          cursor: pointer;
        }

        .ca-mobile-menu {
          position: absolute;
          top: 76px;
          left: 0;
          right: 0;
          padding: 16px 22px 23px;
          background: rgba(5,9,13,.98);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,.09);
          display: grid;
          gap: 8px;
        }

        .ca-mobile-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          border-radius: 10px;
          color: #a8b3a5;
          text-decoration: none;
          font-size: 15px;
          font-weight: 600;
        }

        .ca-mobile-link.active {
          color: #b8f36b;
          background: rgba(184,243,107,.08);
        }

        .ca-mobile-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 8px;
        }

        @media(max-width: 1050px) {
          .ca-nav-link { padding: 0 10px; font-size: 13px; }
          .ca-nav-actions { gap: 7px; }
          .ca-nav-inner { width: calc(100% - 32px); }
        }

        @media(max-width: 820px) {
          .ca-nav-links, .ca-nav-actions { display: none; }
          .ca-nav-mobile-button {
            display: grid;
            place-items: center;
          }
        }

        @media(max-width: 480px) {
          .ca-nav-brand { font-size: 21px; }
          .ca-nav-inner { width: calc(100% - 26px); }
        }
      `}</style>

      <div className="ca-nav-inner">
        <Link to="/" className="ca-nav-brand" onClick={closeMobile}>
          <span className="ca-nav-logo">
            <Code2 size={23} />
          </span>
          CodeArena
        </Link>

        <nav className="ca-nav-links">
          {mainLinks.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={navClass}
                end={item.path === '/'}
              >
                <Icon size={16} />
                {item.name}
              </NavLink>
            )
          })}
        </nav>

        <div className="ca-nav-actions">
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              `ca-nav-icon ${isActive ? 'active' : ''}`
            }
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={19} />
          </NavLink>

          <NavLink to="/help-support" className="ca-nav-icon" title="Help & Support">
            <CircleHelp size={19} />
          </NavLink>

          <Link to="/login" className="ca-nav-login">
            <LogIn size={16} /> Login
          </Link>

          <Link to="/register" className="ca-nav-register">
            <UserPlus size={16} /> Get Started
          </Link>
        </div>

        <button
          className="ca-nav-mobile-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className="ca-mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {mainLinks.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `ca-mobile-link ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMobile}
                >
                  <Icon size={19} /> {item.name}
                </NavLink>
              )
            })}

            <NavLink to="/notifications" className="ca-mobile-link" onClick={closeMobile}>
              <Bell size={19} /> Notifications
            </NavLink>

            <NavLink to="/help-support" className="ca-mobile-link" onClick={closeMobile}>
              <CircleHelp size={19} /> Help & Support
            </NavLink>

            <div className="ca-mobile-actions">
              <Link to="/login" className="ca-nav-login" onClick={closeMobile}>
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="ca-nav-register" onClick={closeMobile}>
                <UserPlus size={16} /> Register
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
