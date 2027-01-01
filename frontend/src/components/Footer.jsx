
import { Link } from 'react-router-dom'
import {
  Code2,
  Users,
  Camera,
  ArrowUpRight,
  Mail,
  Heart,
  Trophy,
  Terminal,
  Medal,
  CircleHelp,
} from 'lucide-react'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="ca-footer">
      <style>{`
        .ca-footer {
          position: relative;
          overflow: hidden;
          background: #05090d;
          border-top: 1px solid rgba(255,255,255,.09);
          color: #eaf0e7;
          font-family: 'DM Sans', sans-serif;
        }
        .ca-footer * { box-sizing: border-box; }
        .ca-footer-glow {
          position: absolute;
          width: 450px;
          height: 250px;
          top: -190px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(184,243,107,.09);
          filter: blur(90px);
          pointer-events: none;
        }
        .ca-footer-container {
          position: relative;
          width: min(1180px, calc(100% - 44px));
          margin: auto;
        }
        .ca-footer-main {
          padding: 65px 0 48px;
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 45px;
        }
        .ca-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          color: #f2f5ef;
          text-decoration: none;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 25px;
          font-weight: 700;
        }
        .ca-footer-logo {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          background: #b8f36b;
          color: #10170a;
          border-radius: 12px;
        }
        .ca-footer-description {
          max-width: 310px;
          margin: 19px 0 22px;
          color: #899588;
          font-size: 15px;
          line-height: 1.8;
        }
        .ca-footer-socials { display: flex; gap: 10px; }
        .ca-footer-socials a {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 11px;
          color: #9aa596;
          text-decoration: none;
          transition: .2s;
        }
        .ca-footer-socials a:hover {
          color: #b8f36b;
          border-color: rgba(184,243,107,.4);
          background: rgba(184,243,107,.06);
          transform: translateY(-3px);
        }
        .ca-footer-social-text {
          font-size: 15px;
          font-weight: 800;
          font-family: Arial, sans-serif;
        }
        .ca-footer-column h3 {
          margin: 5px 0 23px;
          color: #eef3e9;
          font-size: 16px;
          font-weight: 700;
        }
        .ca-footer-links { display: grid; gap: 15px; }
        .ca-footer-links a {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          color: #899588;
          font-size: 14px;
          text-decoration: none;
          transition: .2s;
        }
        .ca-footer-links a:hover {
          color: #b8f36b;
          transform: translateX(3px);
        }
        .ca-footer-links a svg { color: #b8f36b; opacity: .8; }
        .ca-footer-bottom {
          min-height: 75px;
          border-top: 1px solid rgba(255,255,255,.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #758173;
          font-size: 13px;
        }
        .ca-footer-credit {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ca-footer-credit svg { color: #b8f36b; }
        .ca-footer-top {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #b8f36b;
          text-decoration: none;
          font-weight: 600;
          transition: .2s;
        }
        .ca-footer-top:hover { gap: 11px; }
        @media(max-width: 850px) {
          .ca-footer-main {
            grid-template-columns: repeat(2, 1fr);
            gap: 38px;
          }
        }
        @media(max-width: 520px) {
          .ca-footer-container { width: calc(100% - 30px); }
          .ca-footer-main {
            grid-template-columns: 1fr 1fr;
            gap: 32px 20px;
            padding: 45px 0 35px;
          }
          .ca-footer-brand-column { grid-column: 1 / -1; }
          .ca-footer-bottom {
            align-items: flex-start;
            flex-direction: column;
            justify-content: center;
            padding: 20px 0;
          }
        }
      `}</style>

      <div className="ca-footer-glow" />

      <div className="ca-footer-container">
        <div className="ca-footer-main">
          <div className="ca-footer-brand-column">
            <Link to="/" className="ca-footer-brand">
              <span className="ca-footer-logo">
                <Code2 size={24} />
              </span>
              CodeArena
            </Link>

            <p className="ca-footer-description">
              A platform built for developers to practice coding,
              challenge themselves, compete with others, and grow
              their programming skills.
            </p>

            <div className="ca-footer-socials">
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
                <Code2 size={19} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <span className="ca-footer-social-text">in</span>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Camera size={19} />
              </a>
              <a href="mailto:support@codearena.com" aria-label="Email">
                <Mail size={19} />
              </a>
            </div>
          </div>

          <div className="ca-footer-column">
            <h3>Platform</h3>
            <div className="ca-footer-links">
              <Link to="/problems"><Terminal size={15} /> Problems</Link>
              <Link to="/contests"><Trophy size={15} /> Contests</Link>
              <Link to="/leaderboard"><Medal size={15} /> Leaderboard</Link>
              <Link to="/submissions"><Code2 size={15} /> Submissions</Link>
            </div>
          </div>

          <div className="ca-footer-column">
            <h3>Account</h3>
            <div className="ca-footer-links">
              <Link to="/login">Login</Link>
              <Link to="/register">Create Account</Link>
              <Link to="/profile">My Profile</Link>
              <Link to="/settings">Settings</Link>
              <Link to="/notifications">Notifications</Link>
            </div>
          </div>

          <div className="ca-footer-column">
            <h3>Support</h3>
            <div className="ca-footer-links">
              <Link to="/help-support"><CircleHelp size={15} /> Help & Support</Link>
              <a href="mailto:support@codearena.com"><Mail size={15} /> Contact Us</a>
              <Link to="/"><ArrowUpRight size={15} /> About CodeArena</Link>
            </div>
          </div>
        </div>

        <div className="ca-footer-bottom">
          <span>© {currentYear} CodeArena. All rights reserved.</span>
          <span className="ca-footer-credit">
            Built with <Heart size={14} fill="currentColor" /> for developers.
          </span>
          <a href="#top" className="ca-footer-top">
            Back to top <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
