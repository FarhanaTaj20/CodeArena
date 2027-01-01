
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Code2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!email.trim() || !password) {
      toast.error('Please enter your username/email and password.')
      return
    }

    if (loading) return

    setLoading(true)

    try {
      const user = await login(email.trim(), password)

      const role = String(user?.role || '').toUpperCase()

      if (role === 'ADMIN') {
        toast.success('Welcome back, Administrator!')
        navigate('/admin', { replace: true })
      } else if (role === 'STUDENT') {
        toast.success('Welcome back to CodeArena!')
        navigate('/dashboard', { replace: true })
      } else {
        toast.error('Your account role could not be verified.')
        navigate('/login', { replace: true })
      }
    } catch (error) {
      const detail = error?.response?.data?.detail

      let message = 'Login failed. Please check your credentials.'

      if (typeof detail === 'string') {
        message = detail
      } else if (Array.isArray(detail)) {
        message = detail
          .map((item) => item?.msg || item?.message || 'Invalid input')
          .join(', ')
      } else if (error?.message) {
        message = error.message
      }

      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    if (loading) return

    window.location.assign(`${api.defaults.baseURL}/auth/google`)
  }

  return (
    <div className="ca-login">
      <div className="ca-background-glow" />

      <div className="ca-login-shell">

        {/* LEFT SIDE - BRAND AND ANIMATED TEXT */}

        <section className="ca-login-visual">
          <Link to="/" className="ca-brand">
            <span className="ca-brand-icon">
              <Code2 size={29} strokeWidth={2.5} />
            </span>

            <span>
              Code<span className="ca-brand-highlight">Arena</span>
            </span>
          </Link>

          <div className="ca-visual-content">
            <div className="ca-text-animation">
              <div className="ca-eyebrow">
                CODE. COMPETE. GROW.
              </div>

              <h1>
                Think.
                <br />
                Build.
                <br />
                <span>Outperform.</span>
              </h1>

              <div className="ca-heading-line" />

              <p>
                A platform for coders, builders and dreamers.
                <br />
                Challenge yourself. Improve your skills.
                <br />
                Become a better problem solver.
              </p>

              <div className="ca-moving-words">
                <span>LEARN</span>
                <span className="ca-word-dot">•</span>
                <span>CODE</span>
                <span className="ca-word-dot">•</span>
                <span>COMPETE</span>
                <span className="ca-word-dot">•</span>
                <span>GROW</span>
              </div>
            </div>
          </div>

          <div className="ca-visual-bottom">
            <span>BUILT FOR DEVELOPERS</span>
            <span>© {new Date().getFullYear()} CODEARENA</span>
          </div>
        </section>

        {/* RIGHT SIDE - LOGIN FORM */}

        <section className="ca-login-side">
          <div className="ca-auth-card">

            <div className="ca-home-link-wrap">
              <Link to="/" className="ca-home-link">
                <ArrowRight className="ca-home-arrow" size={15} />
                Back to home
              </Link>
            </div>

            <div className="ca-auth-heading">
              <div className="ca-heading-eyebrow">
                YOUR CODING JOURNEY STARTS HERE
              </div>

              <h2>Welcome back</h2>

              <p>Sign in to continue to your CodeArena account.</p>
            </div>

            {/* LOGIN / REGISTER TABS */}

            <div className="ca-auth-tabs">
              <Link
                to="/login"
                className="ca-auth-tab active"
                aria-current="page"
              >
                Login
              </Link>

              <Link to="/register" className="ca-auth-tab">
                Register
              </Link>
            </div>

            {/* LOGIN FORM */}

            <form className="ca-login-form" onSubmit={handleSubmit}>
              <label className="ca-field-label" htmlFor="login-email">
                Username or Email
              </label>

              <div className="ca-login-input">
                <Mail size={18} />

                <input
                  id="login-email"
                  type="text"
                  name="username"
                  placeholder="Enter your username or email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  autoFocus
                  required
                  disabled={loading}
                />
              </div>

              <label className="ca-field-label" htmlFor="login-password">
                Password
              </label>

              <div className="ca-login-input">
                <LockKeyhole size={18} />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="ca-eye-button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="ca-login-options">
                <label className="ca-remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                    disabled={loading}
                  />

                  <span className="ca-checkmark" />
                  <span>Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                className="ca-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="ca-loading-icon" size={18} />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to CodeArena
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* GOOGLE LOGIN */}

            <div className="ca-divider">
              <span />
              OR CONTINUE WITH
              <span />
            </div>

            <button
              type="button"
              className="ca-google-button"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <span className="ca-google-mark">G</span>
              <span>Continue with Google</span>
            </button>

            <div className="ca-register-prompt">
              <span>New to CodeArena?</span>

              <Link to="/register">
                Create an account
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="ca-secure-note">
              <ShieldCheck size={14} />
              SECURE AUTHENTICATION
            </div>
          </div>

          <div className="ca-login-footer">
            <span>CODE. COMPETE. GROW.</span>
            <span>MADE FOR DEVELOPERS</span>
          </div>
        </section>
      </div>

      <style>{`
        .ca-login {
          --login-lime: #B8F36B;
          width: 100%;
          min-height: 100vh;
          min-height: 100svh;
          position: relative;
          overflow-x: hidden;
          color: #F3F5F0;
          background: #080D0E;
          font-family: inherit;
        }

        .ca-background-glow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 15% 45%, rgba(184,243,107,.09), transparent 48%),
            radial-gradient(ellipse at 85% 15%, rgba(184,243,107,.045), transparent 45%);
        }

        .ca-login-shell {
          position: relative;
          display: grid;
          grid-template-columns: 1fr 1fr;
          width: 100%;
          min-height: 100vh;
          min-height: 100svh;
        }

        .ca-login-visual {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          min-height: 100vh;
          min-height: 100svh;
          padding: 28px clamp(25px, 4vw, 65px);
          border-right: 1px solid rgba(255,255,255,.08);
        }

        .ca-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          width: fit-content;
          color: #F3F5F0;
          font-size: 27px;
          font-weight: 850;
          letter-spacing: -1.2px;
          text-decoration: none;
        }

        .ca-brand-icon {
          display: grid;
          place-items: center;
          color: var(--login-lime);
        }

        .ca-brand-highlight {
          color: var(--login-lime);
        }

        .ca-visual-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: center;
          padding: 25px 0;
        }

        .ca-text-animation {
          max-width: 650px;
        }

        .ca-eyebrow,
        .ca-heading-eyebrow {
          color: var(--login-lime);
          font-family: monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .ca-text-animation h1 {
          margin: 19px 0 0;
          font-size: clamp(54px, 6.4vw, 88px);
          font-weight: 850;
          line-height: .98;
          letter-spacing: -4px;
        }

        .ca-text-animation h1 span {
          display: inline-block;
          color: var(--login-lime);
          animation: ca-text-appear .8s ease both;
        }

        @keyframes ca-text-appear {
          from {
            opacity: .3;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ca-heading-line {
          width: 90px;
          height: 3px;
          margin-top: 24px;
          border-radius: 10px;
          background: var(--login-lime);
          box-shadow: 0 0 18px rgba(184,243,107,.3);
          animation: ca-line-grow 1s ease both;
        }

        @keyframes ca-line-grow {
          from { width: 0; }
          to { width: 90px; }
        }

        .ca-text-animation p {
          margin-top: 19px;
          color: #AEBBB4;
          font-size: 14px;
          line-height: 1.8;
        }

        .ca-moving-words {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 11px;
          margin-top: 27px;
          color: #C3D0C4;
          font-family: monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          animation: ca-words-in 1.1s ease both;
        }

        .ca-word-dot {
          color: var(--login-lime);
        }

        @keyframes ca-words-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ca-visual-bottom {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 10px;
          color: #718078;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: .8px;
        }

        .ca-login-side {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-width: 0;
          min-height: 100vh;
          min-height: 100svh;
          padding: 16px clamp(20px, 4vw, 65px);
        }

        .ca-auth-card {
          width: 100%;
          max-width: 510px;
          padding: 23px 32px 20px;
          border: 1px solid rgba(161,184,190,.17);
          border-radius: 18px;
          background: linear-gradient(145deg, rgba(20,27,30,.92), rgba(8,13,17,.94));
          box-shadow: 0 20px 65px rgba(0,0,0,.28);
        }

        .ca-home-link-wrap {
          margin-bottom: 14px;
        }

        .ca-home-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #AAB8B0;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          transition: color .2s ease;
        }

        .ca-home-link:hover {
          color: var(--login-lime);
        }

        .ca-home-arrow {
          transform: rotate(180deg);
        }

        .ca-auth-heading h2 {
          margin: 7px 0 0;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: -1.2px;
        }

        .ca-auth-heading p {
          margin: 5px 0 0;
          color: #A1AAA9;
          font-size: 13px;
          line-height: 1.5;
        }

        .ca-auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          margin: 16px 0;
          border-bottom: 1px solid rgba(255,255,255,.1);
        }

        .ca-auth-tab {
          position: relative;
          padding: 9px 8px;
          color: #A0A9AE;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: color .2s ease;
        }

        .ca-auth-tab:hover,
        .ca-auth-tab.active {
          color: #C9FF7B;
        }

        .ca-auth-tab.active::after {
          position: absolute;
          right: 0;
          bottom: -1px;
          left: 0;
          height: 3px;
          content: "";
          background: var(--login-lime);
          box-shadow: 0 0 14px rgba(184,243,107,.4);
        }

        .ca-login-form {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .ca-field-label {
          margin-top: 2px;
          color: #D6DEDA;
          font-size: 12px;
          font-weight: 600;
        }

        .ca-login-input {
          display: flex;
          align-items: center;
          height: 45px;
          gap: 11px;
          padding: 0 13px;
          border: 1px solid rgba(169,190,194,.2);
          border-radius: 10px;
          color: #D6DEDA;
          background: rgba(5,10,13,.5);
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .ca-login-input:focus-within {
          border-color: rgba(184,243,107,.75);
          box-shadow: 0 0 0 3px rgba(184,243,107,.06);
        }

        .ca-login-input > svg {
          flex-shrink: 0;
          color: #A9B5AD;
        }

        .ca-login-input input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          color: #F3F5F0;
          background: transparent;
          font-size: 13px;
        }

        .ca-login-input input::placeholder {
          color: #929D9F;
        }

        .ca-login-input input:disabled {
          opacity: .65;
        }

        .ca-eye-button {
          display: grid;
          place-items: center;
          padding: 4px;
          border: 0;
          color: #B6C0BD;
          background: transparent;
          cursor: pointer;
        }

        .ca-eye-button:hover {
          color: var(--login-lime);
        }

        .ca-login-options {
          display: flex;
          align-items: center;
          margin: 3px 0 5px;
          font-size: 12px;
        }

        .ca-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #C1CAC6;
          cursor: pointer;
        }

        .ca-remember input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .ca-checkmark {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
          border: 1px solid #81908D;
          border-radius: 4px;
          background: rgba(255,255,255,.025);
        }

        .ca-remember input:checked + .ca-checkmark {
          border-color: var(--login-lime);
          background: var(--login-lime);
          box-shadow: inset 0 0 0 4px #152016;
        }

        .ca-remember input:focus-visible + .ca-checkmark {
          outline: 2px solid var(--login-lime);
          outline-offset: 3px;
        }

        .ca-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          min-height: 45px;
          border: 0;
          border-radius: 28px;
          color: #10170C;
          background: linear-gradient(105deg,#B8F36B,#A4E957);
          box-shadow: 0 7px 25px rgba(184,243,107,.14);
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .ca-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 9px 28px rgba(184,243,107,.23);
        }

        .ca-submit:disabled,
        .ca-google-button:disabled {
          cursor: not-allowed;
          opacity: .65;
        }

        .ca-loading-icon {
          animation: ca-login-spin .8s linear infinite;
        }

        @keyframes ca-login-spin {
          to { transform: rotate(360deg); }
        }

        .ca-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 14px 0 11px;
          color: #AAB3B0;
          font-size: 10px;
          white-space: nowrap;
        }

        .ca-divider span {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,.1);
        }

        .ca-google-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          min-height: 44px;
          padding: 0 16px;
          border: 1px solid rgba(184,243,107,.4);
          border-radius: 28px;
          color: #10170C;
          background: linear-gradient(105deg,#B8F36B,#A4E957);
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .ca-google-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 7px 20px rgba(184,243,107,.16);
        }

        .ca-google-mark {
          display: grid;
          place-items: center;
          width: 23px;
          height: 23px;
          flex-shrink: 0;
          border-radius: 50%;
          color: #4285F4;
          background: #FFFFFF;
          font-family: Arial, sans-serif;
          font-size: 17px;
          font-weight: 800;
        }

        .ca-google-button > span:nth-child(2) {
          flex: 1;
        }

        .ca-register-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 15px;
          color: #B2BCB8;
          font-size: 12px;
        }

        .ca-register-prompt a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--login-lime);
          font-weight: 700;
          text-decoration: none;
        }

        .ca-secure-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin-top: 13px;
          color: #89958F;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .ca-secure-note svg {
          color: var(--login-lime);
        }

        .ca-login-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          max-width: 510px;
          margin-top: 12px;
          color: #71807A;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: .8px;
        }

        /* SHORT DESKTOP SCREENS */

        @media (max-height: 760px) and (min-width: 681px) {
          .ca-login-visual {
            padding-top: 17px;
            padding-bottom: 17px;
          }

          .ca-text-animation h1 {
            font-size: clamp(45px, 5vw, 65px);
          }

          .ca-visual-content {
            padding: 15px 0;
          }

          .ca-auth-card {
            padding: 15px 28px 13px;
          }

          .ca-home-link-wrap {
            margin-bottom: 9px;
          }

          .ca-auth-heading h2 {
            font-size: 28px;
          }

          .ca-auth-tabs {
            margin: 10px 0;
          }

          .ca-login-form {
            gap: 6px;
          }

          .ca-login-input {
            height: 39px;
          }

          .ca-submit {
            min-height: 40px;
          }

          .ca-divider {
            margin: 9px 0 7px;
          }

          .ca-google-button {
            min-height: 39px;
          }

          .ca-register-prompt {
            margin-top: 9px;
          }

          .ca-secure-note {
            margin-top: 8px;
          }

          .ca-login-footer {
            margin-top: 7px;
          }
        }

        /* TABLET */

        @media (max-width: 900px) {
          .ca-login-visual {
            padding-left: 25px;
            padding-right: 25px;
          }

          .ca-text-animation h1 {
            font-size: clamp(47px, 6vw, 65px);
            letter-spacing: -3px;
          }

          .ca-login-side {
            padding-left: 17px;
            padding-right: 17px;
          }

          .ca-auth-card {
            padding: 21px 20px;
          }
        }

        /* MOBILE */

        @media (max-width: 680px) {
          .ca-login {
            overflow-y: auto;
          }

          .ca-login-shell {
            display: flex;
            flex-direction: column;
          }

          .ca-login-visual {
            min-height: auto;
            padding: 21px 21px 10px;
            border-right: 0;
            border-bottom: 1px solid rgba(255,255,255,.07);
          }

          .ca-brand {
            font-size: 22px;
          }

          .ca-visual-content {
            padding: 26px 0 19px;
          }

          .ca-text-animation h1 {
            margin-top: 13px;
            font-size: clamp(43px, 12vw, 59px);
            letter-spacing: -3px;
          }

          .ca-heading-line {
            margin-top: 17px;
          }

          .ca-text-animation p {
            margin-top: 13px;
            font-size: 13px;
          }

          .ca-moving-words {
            margin-top: 18px;
            font-size: 9px;
          }

          .ca-visual-bottom {
            display: none;
          }

          .ca-login-side {
            min-height: auto;
            padding: 20px 16px 22px;
          }

          .ca-auth-card {
            max-width: 480px;
            padding: 22px 19px;
          }

          .ca-login-footer {
            max-width: 480px;
          }
        }

        @media (max-width: 380px) {
          .ca-auth-card {
            padding: 20px 15px;
          }

          .ca-text-animation h1 {
            font-size: 43px;
          }

          .ca-google-button {
            font-size: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ca-login *,
          .ca-login *::before,
          .ca-login *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
  )
}

export default Login
