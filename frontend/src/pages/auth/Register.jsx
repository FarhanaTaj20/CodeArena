
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Code2,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Check,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    setError('')
    setSuccess('')

    const username = name.trim()
    const normalizedEmail = email.trim()

    if (username.length < 1 || username.length > 30) {
      setError('Username must contain 1–30 characters.')
      return
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 6 || password.length > 128) {
      setError('Password must contain 6–128 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions.')
      return
    }

    setLoading(true)

    try {
      await register(username, normalizedEmail, password)

      setSuccess('Account created successfully! Redirecting...')

      navigate('/dashboard', { replace: true })
    } catch (err) {
      const detail = err?.response?.data?.detail

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item?.msg || item?.message || 'Invalid input')
            .join(', ')
        )
      } else {
        setError(
          typeof detail === 'string'
            ? detail
            : 'Registration failed. Please check your details and try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleRegister = () => {
    if (loading) return

    window.location.assign(`${api.defaults.baseURL}/auth/google`)
  }

  const clearMessages = () => {
    setError('')
    setSuccess('')
  }

  return (
    <main className="ca-register">
      <div className="ca-register-background" />

      <div className="ca-register-shell">

        {/* LEFT BRAND AND TEXT SECTION */}

        <section className="ca-register-visual">
          <Link to="/" className="ca-register-brand">
            <span className="ca-register-brand-icon">
              <Code2 size={29} strokeWidth={2.5} />
            </span>

            <span>
              Code<span>Arena</span>
            </span>
          </Link>

          <div className="ca-register-visual-content">
            <div className="ca-register-eyebrow">
              CODE. COMPETE. GROW.
            </div>

            <h1>
              Think.
              <br />
              Build.
              <br />
              <span>Outperform.</span>
            </h1>

            <div className="ca-register-heading-line" />

            <p>
              A platform for coders, builders and dreamers.
              <br />
              Challenge yourself. Improve your skills.
              <br />
              Become a better problem solver.
            </p>

            <div className="ca-register-moving-words">
              <span>LEARN</span>
              <span>•</span>
              <span>CODE</span>
              <span>•</span>
              <span>COMPETE</span>
              <span>•</span>
              <span>GROW</span>
            </div>
          </div>

          <div className="ca-register-visual-footer">
            <span>BUILT FOR DEVELOPERS</span>
            <span>© {new Date().getFullYear()} CODEARENA</span>
          </div>
        </section>

        {/* RIGHT REGISTRATION SECTION */}

        <section className="ca-register-side">
          <div className="ca-register-card">

            <div className="ca-register-back-wrap">
              <Link to="/" className="ca-register-back-home">
                <ArrowRight size={15} />
                Back to Home
              </Link>
            </div>

            <div className="ca-register-heading">
              <span className="ca-register-heading-eyebrow">
                YOUR JOURNEY STARTS HERE
              </span>

              <h2>Create Account</h2>

              <p>
                Join CodeArena and start building your future.
              </p>
            </div>

            {/* AUTH TABS */}

            <div className="ca-register-tabs">
              <Link to="/login" className="ca-register-tab">
                Login
              </Link>

              <Link
                to="/register"
                className="ca-register-tab active"
                aria-current="page"
              >
                Register
              </Link>
            </div>

            {/* REGISTRATION FORM */}

            <form
              className="ca-register-form"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* USERNAME */}

              <label
                className="ca-register-field-label"
                htmlFor="register-name"
              >
                Username
              </label>

              <div className="ca-register-input">
                <UserRound size={18} />

                <input
                  id="register-name"
                  type="text"
                  name="username"
                  placeholder="Choose a username"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    clearMessages()
                  }}
                  autoComplete="username"
                  maxLength={30}
                  required
                  disabled={loading}
                />
              </div>

              {/* EMAIL */}

              <label
                className="ca-register-field-label"
                htmlFor="register-email"
              >
                Email Address
              </label>

              <div className="ca-register-input">
                <Mail size={18} />

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    clearMessages()
                  }}
                  autoComplete="email"
                  required
                  disabled={loading}
                />
              </div>

              {/* PASSWORD */}

              <label
                className="ca-register-field-label"
                htmlFor="register-password"
              >
                Password
              </label>

              <div className="ca-register-input">
                <LockKeyhole size={18} />

                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearMessages()
                  }}
                  autoComplete="new-password"
                  maxLength={128}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="ca-register-eye"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="ca-register-password-hint">
                Use 6–128 characters for your password.
              </div>

              {/* CONFIRM PASSWORD */}

              <label
                className="ca-register-field-label"
                htmlFor="register-confirm-password"
              >
                Confirm Password
              </label>

              <div className="ca-register-input">
                <LockKeyhole size={18} />

                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    clearMessages()
                  }}
                  autoComplete="new-password"
                  maxLength={128}
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="ca-register-eye"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  disabled={loading}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {/* PASSWORD MATCH */}

              {confirmPassword.length > 0 && (
                <div
                  className={`ca-register-password-match ${
                    password === confirmPassword
                      ? 'matched'
                      : 'not-matched'
                  }`}
                >
                  {password === confirmPassword ? (
                    <>
                      <Check size={14} />
                      Passwords match
                    </>
                  ) : (
                    <>
                      <AlertCircle size={14} />
                      Passwords do not match
                    </>
                  )}
                </div>
              )}

              {/* TERMS AND CONDITIONS */}

              <div className="ca-register-terms">
                <label className="ca-register-remember">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => {
                      setAcceptedTerms(event.target.checked)
                      clearMessages()
                    }}
                    disabled={loading}
                  />

                  <span className="ca-register-checkmark">
                    {acceptedTerms && <Check size={12} />}
                  </span>

                  <span className="ca-register-terms-text">
                    I agree to the{' '}
                    <Link to="/terms">Terms and Conditions</Link>
                    {' '}and{' '}
                    <Link to="/privacy">Privacy Policy</Link>.
                  </span>
                </label>
              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <div className="ca-register-message error" role="alert">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* SUCCESS MESSAGE */}

              {success && (
                <div className="ca-register-message success" role="status">
                  <Check size={16} />
                  <span>{success}</span>
                </div>
              )}

              {/* CREATE ACCOUNT BUTTON */}

              <button
                type="submit"
                className="ca-register-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="ca-register-spinner" size={18} />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* GOOGLE REGISTRATION */}

            <div className="ca-register-divider">
              <span />
              OR CONTINUE WITH
              <span />
            </div>

            <button
              type="button"
              className="ca-register-google"
              onClick={handleGoogleRegister}
              disabled={loading}
            >
              <span className="ca-register-google-mark">G</span>
              <span>Continue with Google</span>
              <ArrowRight size={17} />
            </button>

            {/* LOGIN LINK */}

            <div className="ca-register-login-prompt">
              <span>Already have an account?</span>

              <Link to="/login">
                Sign in
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* SECURITY NOTE */}

            <div className="ca-register-secure">
              <ShieldCheck size={14} />
              YOUR ACCOUNT IS PROTECTED
            </div>
          </div>

          <footer className="ca-register-footer">
            <span>© {new Date().getFullYear()} CODEARENA</span>
            <span>BUILD A BETTER YOU.</span>
          </footer>
        </section>
      </div>

      <style>{`
        .ca-register {
          --register-lime: #B8F36B;
          position: relative;
          isolation: isolate;
          width: 100%;
          min-height: 100vh;
          min-height: 100svh;
          overflow-x: hidden;
          color: #F3F5F0;
          background: #080D0E;
          font-family: inherit;
        }

        .ca-register-background {
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 16% 45%, rgba(184,243,107,.09), transparent 48%),
            radial-gradient(ellipse at 85% 15%, rgba(184,243,107,.045), transparent 45%);
        }

        .ca-register-shell {
          display: grid;
          grid-template-columns: 1fr 1fr;
          width: 100%;
          min-height: 100vh;
          min-height: 100svh;
        }

        /* LEFT SECTION */

        .ca-register-visual {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          min-height: 100vh;
          min-height: 100svh;
          padding: 28px clamp(25px, 4vw, 65px);
          border-right: 1px solid rgba(255,255,255,.08);
        }

        .ca-register-brand {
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

        .ca-register-brand-icon {
          display: grid;
          place-items: center;
          color: var(--register-lime);
        }

        .ca-register-brand > span:last-child > span {
          color: var(--register-lime);
        }

        .ca-register-visual-content {
          display: flex;
          flex-direction: column;
          justify-content: center;
          flex: 1;
          padding: 25px 0;
        }

        .ca-register-eyebrow,
        .ca-register-heading-eyebrow {
          color: var(--register-lime);
          font-family: monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .ca-register-visual-content h1 {
          margin: 19px 0 0;
          font-size: clamp(54px, 6.4vw, 88px);
          font-weight: 850;
          line-height: .98;
          letter-spacing: -4px;
        }

        .ca-register-visual-content h1 span {
          display: inline-block;
          color: var(--register-lime);
          animation: register-text-appear .8s ease both;
        }

        @keyframes register-text-appear {
          from {
            opacity: .3;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ca-register-heading-line {
          width: 90px;
          height: 3px;
          margin-top: 24px;
          border-radius: 10px;
          background: var(--register-lime);
          box-shadow: 0 0 18px rgba(184,243,107,.3);
          animation: register-line-grow 1s ease both;
        }

        @keyframes register-line-grow {
          from { width: 0; }
          to { width: 90px; }
        }

        .ca-register-visual-content p {
          margin-top: 19px;
          color: #AEBBB4;
          font-size: 14px;
          line-height: 1.8;
        }

        .ca-register-moving-words {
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
          animation: register-words-in 1.1s ease both;
        }

        .ca-register-moving-words span:nth-child(even) {
          color: var(--register-lime);
        }

        @keyframes register-words-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ca-register-visual-footer {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 10px;
          color: #718078;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: .8px;
        }

        /* RIGHT SECTION */

        .ca-register-side {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-width: 0;
          min-height: 100vh;
          min-height: 100svh;
          padding: 16px clamp(20px, 3.5vw, 55px);
        }

        .ca-register-card {
          width: 100%;
          max-width: 530px;
          padding: 21px 30px 18px;
          border: 1px solid rgba(161,184,190,.17);
          border-radius: 18px;
          background: linear-gradient(145deg, rgba(20,27,30,.92), rgba(8,13,17,.94));
          box-shadow: 0 20px 65px rgba(0,0,0,.28);
        }

        .ca-register-back-wrap {
          margin-bottom: 12px;
        }

        .ca-register-back-home {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #AAB8B0;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          transition: color .2s ease;
        }

        .ca-register-back-home svg {
          transform: rotate(180deg);
        }

        .ca-register-back-home:hover {
          color: var(--register-lime);
        }

        .ca-register-heading h2 {
          margin: 7px 0 0;
          font-size: 31px;
          font-weight: 800;
          letter-spacing: -1.2px;
        }

        .ca-register-heading p {
          margin: 5px 0 0;
          color: #A1AAA9;
          font-size: 13px;
          line-height: 1.5;
        }

        /* TABS */

        .ca-register-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          margin: 13px 0;
          border-bottom: 1px solid rgba(255,255,255,.1);
        }

        .ca-register-tab {
          position: relative;
          padding: 8px;
          color: #A0A9AE;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: color .2s ease;
        }

        .ca-register-tab:hover,
        .ca-register-tab.active {
          color: #C9FF7B;
        }

        .ca-register-tab.active::after {
          position: absolute;
          right: 0;
          bottom: -1px;
          left: 0;
          height: 3px;
          content: "";
          background: var(--register-lime);
          box-shadow: 0 0 14px rgba(184,243,107,.4);
        }

        /* FORM */

        .ca-register-form {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .ca-register-field-label {
          margin-top: 2px;
          color: #D6DEDA;
          font-size: 12px;
          font-weight: 600;
        }

        .ca-register-input {
          display: flex;
          align-items: center;
          height: 42px;
          gap: 11px;
          padding: 0 13px;
          border: 1px solid rgba(169,190,194,.2);
          border-radius: 10px;
          color: #D6DEDA;
          background: rgba(5,10,13,.5);
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .ca-register-input:focus-within {
          border-color: rgba(184,243,107,.75);
          box-shadow: 0 0 0 3px rgba(184,243,107,.06);
        }

        .ca-register-input > svg {
          flex-shrink: 0;
          color: #A9B5AD;
        }

        .ca-register-input input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          color: #F3F5F0;
          background: transparent;
          font-size: 13px;
        }

        .ca-register-input input::placeholder {
          color: #929D9F;
        }

        .ca-register-input input:disabled {
          opacity: .65;
        }

        .ca-register-eye {
          display: grid;
          place-items: center;
          padding: 4px;
          border: 0;
          color: #B6C0BD;
          background: transparent;
          cursor: pointer;
        }

        .ca-register-eye:hover {
          color: var(--register-lime);
        }

        .ca-register-eye:disabled {
          cursor: not-allowed;
          opacity: .5;
        }

        .ca-register-password-hint {
          margin: -2px 0 0 2px;
          color: #84908D;
          font-size: 10px;
        }

        .ca-register-password-match {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 1px 2px;
          font-size: 11px;
        }

        .ca-register-password-match.matched {
          color: var(--register-lime);
        }

        .ca-register-password-match.not-matched {
          color: #FF795F;
        }

        /* TERMS */

        .ca-register-terms {
          margin: 5px 0 3px;
        }

        .ca-register-remember {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #C1CAC6;
          cursor: pointer;
        }

        .ca-register-remember input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .ca-register-checkmark {
          display: grid;
          place-items: center;
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          margin-top: 1px;
          border: 1px solid #81908D;
          border-radius: 4px;
          color: #10170C;
          background: rgba(255,255,255,.025);
          transition: .2s ease;
        }

        .ca-register-remember input:checked + .ca-register-checkmark {
          border-color: var(--register-lime);
          background: var(--register-lime);
        }

        .ca-register-remember input:focus-visible + .ca-register-checkmark {
          outline: 2px solid var(--register-lime);
          outline-offset: 3px;
        }

        .ca-register-terms-text {
          color: #AEB9B4;
          font-size: 10px;
          line-height: 1.6;
        }

        .ca-register-terms-text a {
          color: var(--register-lime);
          font-weight: 600;
        }

        .ca-register-terms-text a:hover {
          text-decoration: underline;
        }

        /* VALIDATION MESSAGES */

        .ca-register-message {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 11px;
          line-height: 1.5;
        }

        .ca-register-message svg {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .ca-register-message.error {
          border: 1px solid rgba(255,121,95,.25);
          color: #FF9A85;
          background: rgba(255,121,95,.08);
        }

        .ca-register-message.success {
          border: 1px solid rgba(184,243,107,.25);
          color: #C9FF7B;
          background: rgba(184,243,107,.08);
        }

        /* CREATE ACCOUNT */

        .ca-register-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          min-height: 43px;
          margin-top: 3px;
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

        .ca-register-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 9px 28px rgba(184,243,107,.23);
        }

        .ca-register-submit:disabled {
          cursor: not-allowed;
          opacity: .65;
        }

        .ca-register-spinner {
          animation: register-spin .8s linear infinite;
        }

        @keyframes register-spin {
          to { transform: rotate(360deg); }
        }

        /* GOOGLE */

        .ca-register-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 12px 0 9px;
          color: #AAB3B0;
          font-size: 10px;
          white-space: nowrap;
        }

        .ca-register-divider span {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,.1);
        }

        .ca-register-google {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          width: 100%;
          min-height: 41px;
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

        .ca-register-google:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 7px 20px rgba(184,243,107,.16);
        }

        .ca-register-google:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .ca-register-google-mark {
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

        .ca-register-google > span:nth-child(2) {
          flex: 1;
        }

        /* FOOTER */

        .ca-register-login-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 12px;
          color: #B2BCB8;
          font-size: 11px;
        }

        .ca-register-login-prompt a {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--register-lime);
          font-weight: 700;
          text-decoration: none;
        }

        .ca-register-secure {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin-top: 10px;
          color: #89958F;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .ca-register-secure svg {
          color: var(--register-lime);
        }

        .ca-register-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          max-width: 530px;
          margin-top: 10px;
          color: #71807A;
          font-family: monospace;
          font-size: 9px;
          letter-spacing: .8px;
        }

        /* SHORT DESKTOP SCREENS */

        @media (min-width: 681px) and (max-height: 800px) {
          .ca-register-visual {
            padding-top: 17px;
            padding-bottom: 17px;
          }

          .ca-register-visual-content {
            padding: 15px 0;
          }

          .ca-register-visual-content h1 {
            font-size: clamp(45px, 5vw, 65px);
          }

          .ca-register-side {
            padding-top: 10px;
            padding-bottom: 10px;
          }

          .ca-register-card {
            padding: 14px 27px 12px;
          }

          .ca-register-back-wrap {
            margin-bottom: 8px;
          }

          .ca-register-heading h2 {
            font-size: 27px;
          }

          .ca-register-tabs {
            margin: 9px 0;
          }

          .ca-register-form {
            gap: 4px;
          }

          .ca-register-input {
            height: 37px;
          }

          .ca-register-submit {
            min-height: 38px;
          }

          .ca-register-divider {
            margin: 8px 0 6px;
          }

          .ca-register-google {
            min-height: 37px;
          }

          .ca-register-login-prompt {
            margin-top: 8px;
          }

          .ca-register-secure {
            margin-top: 7px;
          }

          .ca-register-footer {
            margin-top: 6px;
          }
        }

        /* TABLET */

        @media (max-width: 900px) {
          .ca-register-visual {
            padding-left: 25px;
            padding-right: 25px;
          }

          .ca-register-visual-content h1 {
            font-size: clamp(47px, 6vw, 65px);
            letter-spacing: -3px;
          }

          .ca-register-side {
            padding-left: 17px;
            padding-right: 17px;
          }

          .ca-register-card {
            padding-left: 20px;
            padding-right: 20px;
          }
        }

        /* MOBILE */

        @media (max-width: 680px) {
          .ca-register-shell {
            display: flex;
            flex-direction: column;
          }

          .ca-register-visual {
            min-height: auto;
            padding: 22px 21px 15px;
            border-right: 0;
            border-bottom: 1px solid rgba(255,255,255,.07);
          }

          .ca-register-brand {
            font-size: 22px;
          }

          .ca-register-visual-content {
            padding: 29px 0 20px;
          }

          .ca-register-visual-content h1 {
            margin-top: 14px;
            font-size: clamp(43px, 12vw, 59px);
            letter-spacing: -3px;
          }

          .ca-register-heading-line {
            margin-top: 17px;
          }

          .ca-register-visual-content p {
            margin-top: 13px;
            font-size: 13px;
          }

          .ca-register-moving-words {
            margin-top: 18px;
            font-size: 9px;
          }

          .ca-register-visual-footer {
            display: none;
          }

          .ca-register-side {
            min-height: auto;
            padding: 20px 16px 22px;
          }

          .ca-register-card {
            max-width: 480px;
            padding: 22px 19px;
          }

          .ca-register-heading h2 {
            font-size: 29px;
          }

          .ca-register-input {
            height: 45px;
          }

          .ca-register-submit {
            min-height: 45px;
          }

          .ca-register-google {
            min-height: 43px;
          }

          .ca-register-footer {
            max-width: 480px;
          }
        }

        @media (max-width: 380px) {
          .ca-register-card {
            padding: 20px 15px;
          }

          .ca-register-visual-content h1 {
            font-size: 43px;
          }

          .ca-register-google {
            font-size: 12px;
          }

          .ca-register-terms-text {
            font-size: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ca-register *,
          .ca-register *::before,
          .ca-register *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  )
}
