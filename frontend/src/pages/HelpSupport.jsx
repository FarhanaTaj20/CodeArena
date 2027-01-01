
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Mail,
  ChevronDown,
  ChevronUp,
  Send,
  ShieldCheck,
  Code2,
  Trophy,
  User,
  Settings,
  ExternalLink,
  Sparkles,
  CircleHelp,
} from 'lucide-react'

const faqs = [
  {
    category: 'Account',
    icon: User,
    questions: [
      {
        q: 'How do I create a CodeArena account?',
        a: 'Visit the Register page, enter your details, choose a username and password, and create your account.',
      },
      {
        q: 'I forgot my password. What should I do?',
        a: 'Use the password recovery option when available. If you cannot access your account, contact the CodeArena support team.',
      },
      {
        q: 'Can I update my profile information?',
        a: 'Yes. Open your Profile page to manage your personal information and account details.',
      },
    ],
  },
  {
    category: 'Problems & Submissions',
    icon: Code2,
    questions: [
      {
        q: 'How do I solve a coding problem?',
        a: 'Open Problems, select a challenge, read its description and constraints, write your solution, and submit your code.',
      },
      {
        q: 'Where can I see my submissions?',
        a: 'Visit Submission History to review your previous attempts, programming languages, verdicts, and submitted code.',
      },
      {
        q: 'What do submission verdicts mean?',
        a: 'A verdict describes the result of evaluating your code. Examples include Accepted, Wrong Answer, Time Limit Exceeded, and Compilation Error.',
      },
    ],
  },
  {
    category: 'Contests',
    icon: Trophy,
    questions: [
      {
        q: 'How can I participate in a contest?',
        a: 'Open Contests, select an available contest, review its details, and use the join option when registration is available.',
      },
      {
        q: 'Where can I check contest rankings?',
        a: 'You can visit the contest leaderboard or the main Leaderboard page to view rankings.',
      },
    ],
  },
  {
    category: 'Settings & Notifications',
    icon: Settings,
    questions: [
      {
        q: 'How do I change my preferences?',
        a: 'Open Settings to explore account, security, notification, appearance, and privacy preferences.',
      },
      {
        q: 'Where can I read my notifications?',
        a: 'Open Notifications to view updates about submissions, contests, achievements, and announcements.',
      },
    ],
  },
]

const quickLinks = [
  { title: 'My Profile', description: 'Manage your profile', icon: User, link: '/profile' },
  { title: 'Problems', description: 'Explore coding challenges', icon: Code2, link: '/problems' },
  { title: 'Contests', description: 'Discover competitions', icon: Trophy, link: '/contests' },
  { title: 'Settings', description: 'Manage your preferences', icon: Settings, link: '/settings' },
]

function HelpSupport() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [openFaq, setOpenFaq] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const categories = ['All', ...faqs.map((item) => item.category)]

  const filteredFaqs = faqs
    .filter((group) => activeCategory === 'All' || group.category === activeCategory)
    .map((group) => ({
      ...group,
      questions: group.questions.filter((item) =>
        `${item.q} ${item.a} ${group.category}`.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((group) => group.questions.length > 0)

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) return

    setSubmitted(true)
    setName('')
    setEmail('')
    setSubject('')
    setMessage('')
  }

  return (
    <div className="help-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        .help-page {
          min-height: 100vh;
          background: #05090d;
          color: #edf2ec;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
          position: relative;
          padding-bottom: 70px;
        }

        .help-page * { box-sizing: border-box; }

        .help-bg {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background:
            radial-gradient(ellipse at 15% 10%, rgba(184,243,107,.09), transparent 35%),
            radial-gradient(ellipse at 50% 100%, rgba(184,243,107,.045), transparent 45%);
        }

        .help-container {
          width: min(1120px, calc(100% - 40px));
          margin: auto;
          position: relative;
          z-index: 1;
        }

        .help-nav {
          min-height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid rgba(255,255,255,.07);
        }

        .help-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: #f4f7f0;
          text-decoration: none;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 23px;
          font-weight: 700;
        }

        .help-brand-icon {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          background: #b8f36b;
          color: #10170a;
          display: grid;
          place-items: center;
        }

        .help-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          color: #10170a;
          background: #b8f36b;
          border: 1px solid #b8f36b;
          border-radius: 10px;
          padding: 11px 17px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .help-back:hover {
          background: transparent;
          color: #b8f36b;
          transform: translateX(-3px);
        }

        .help-hero {
          text-align: center;
          padding: 75px 0 52px;
        }

        .help-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid rgba(184,243,107,.22);
          background: rgba(184,243,107,.07);
          color: #b8f36b;
          padding: 9px 15px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: .5px;
        }

        .help-hero h1 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(36px, 6vw, 59px);
          line-height: 1.1;
          margin: 23px 0 15px;
          letter-spacing: -2px;
        }

        .help-hero h1 span { color: #b8f36b; }

        .help-hero p {
          color: #929e91;
          font-size: 17px;
          line-height: 1.7;
          max-width: 570px;
          margin: auto;
        }

        .help-search {
          width: min(650px, 100%);
          margin: 30px auto 0;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 0 19px;
          height: 59px;
          border-radius: 15px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.045);
          color: #8d9a89;
          transition: border .2s, box-shadow .2s;
        }

        .help-search:focus-within {
          border-color: rgba(184,243,107,.5);
          box-shadow: 0 0 25px rgba(184,243,107,.07);
        }

        .help-search input {
          background: transparent;
          border: none;
          outline: none;
          color: white;
          width: 100%;
          font-size: 16px;
          font-family: inherit;
        }

        .help-search input::placeholder { color: #748072; }

        .help-section-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 25px;
          margin: 0 0 8px;
        }

        .help-section-subtitle {
          color: #879287;
          font-size: 15px;
          margin: 0 0 25px;
          line-height: 1.6;
        }

        .help-quick-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 65px;
        }

        .help-quick-card {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          padding: 21px 17px;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 17px;
          background: rgba(255,255,255,.035);
          text-decoration: none;
          color: inherit;
          transition: .25s;
        }

        .help-quick-card:hover {
          transform: translateY(-4px);
          border-color: rgba(184,243,107,.35);
          background: rgba(184,243,107,.045);
        }

        .help-quick-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: rgba(184,243,107,.1);
          color: #b8f36b;
        }

        .help-quick-card h3 { font-size: 15px; margin: 2px 0 6px; }
        .help-quick-card p { font-size: 13px; color: #899588; margin: 0; }

        .help-content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(290px, .8fr);
          gap: 28px;
          align-items: start;
        }

        .help-faq-panel, .help-contact-panel {
          border: 1px solid rgba(255,255,255,.09);
          background: rgba(255,255,255,.035);
          border-radius: 21px;
          padding: 26px;
        }

        .help-categories {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-bottom: 24px;
        }

        .help-category {
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(255,255,255,.035);
          color: #9aa697;
          padding: 9px 13px;
          border-radius: 9px;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          transition: .2s;
        }

        .help-category.active {
          background: #b8f36b;
          border-color: #b8f36b;
          color: #10170a;
          font-weight: 700;
        }

        .help-category:hover:not(.active) {
          border-color: rgba(184,243,107,.4);
          color: #b8f36b;
        }

        .help-faq-group { margin-bottom: 25px; }

        .help-faq-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #b8f36b;
          font-size: 14px;
          font-weight: 700;
          margin: 0 0 12px;
        }

        .help-faq-item {
          border: 1px solid rgba(255,255,255,.07);
          background: rgba(255,255,255,.025);
          border-radius: 12px;
          margin-bottom: 9px;
          overflow: hidden;
        }

        .help-faq-question {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 17px;
          color: #e8eee4;
          background: transparent;
          border: none;
          text-align: left;
          font-family: inherit;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
        }

        .help-faq-question svg {
          flex-shrink: 0;
          color: #b8f36b;
        }

        .help-faq-answer {
          padding: 0 17px 18px;
          color: #98a395;
          font-size: 14px;
          line-height: 1.75;
        }

        .help-empty {
          text-align: center;
          padding: 35px 10px;
          color: #8e9a8c;
          font-size: 15px;
        }

        .help-contact-panel {
          position: sticky;
          top: 25px;
        }

        .help-contact-icon {
          width: 49px;
          height: 49px;
          border-radius: 14px;
          background: rgba(184,243,107,.11);
          color: #b8f36b;
          display: grid;
          place-items: center;
          margin-bottom: 17px;
        }

        .help-contact-panel h2 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 24px;
          margin: 0 0 9px;
        }

        .help-contact-panel > p {
          color: #929e91;
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 23px;
        }

        .help-form { display: grid; gap: 14px; }

        .help-field { display: grid; gap: 8px; }

        .help-field label {
          color: #b7c1b2;
          font-size: 13px;
          font-weight: 600;
        }

        .help-field input, .help-field textarea {
          width: 100%;
          padding: 13px 14px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(0,0,0,.2);
          color: white;
          outline: none;
          font-family: inherit;
          font-size: 14px;
          transition: border .2s;
        }

        .help-field input:focus, .help-field textarea:focus {
          border-color: rgba(184,243,107,.55);
        }

        .help-field input::placeholder, .help-field textarea::placeholder {
          color: #657263;
        }

        .help-field textarea { min-height: 112px; resize: vertical; }

        .help-submit {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          padding: 14px;
          background: #b8f36b;
          color: #10170a;
          border: none;
          border-radius: 11px;
          font-family: inherit;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .help-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(184,243,107,.16);
        }

        .help-success {
          border: 1px solid rgba(184,243,107,.25);
          background: rgba(184,243,107,.07);
          color: #c5f58c;
          padding: 14px;
          border-radius: 11px;
          font-size: 14px;
          line-height: 1.6;
        }

        .help-contact-note {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          border-top: 1px solid rgba(255,255,255,.08);
          padding-top: 18px;
          margin-top: 20px;
          color: #899588;
          font-size: 13px;
          line-height: 1.6;
        }

        .help-contact-note svg { color: #b8f36b; flex-shrink: 0; }

        @media(max-width: 900px) {
          .help-quick-grid { grid-template-columns: repeat(2, 1fr); }
          .help-content-grid { grid-template-columns: 1fr; }
          .help-contact-panel { position: static; }
        }

        @media(max-width: 550px) {
          .help-container { width: min(100% - 28px, 1120px); }
          .help-nav { min-height: 70px; }
          .help-brand { font-size: 20px; }
          .help-back { padding: 10px 12px; font-size: 12px; }
          .help-hero { padding: 55px 0 42px; }
          .help-hero p { font-size: 15px; }
          .help-quick-grid { gap: 10px; }
          .help-quick-card { padding: 15px 12px; flex-direction: column; }
          .help-faq-panel, .help-contact-panel { padding: 19px; }
        }
      `}</style>

      <div className="help-bg" />

      <div className="help-container">
        <nav className="help-nav">
          <div className="help-brand">
            <span className="help-brand-icon">
              <Code2 size={23} />
            </span>
            CodeArena
          </div>

          <button
            type="button"
            className="help-back"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        </nav>

        <motion.header
          className="help-hero"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="help-eyebrow">
            <Sparkles size={15} /> CODEARENA SUPPORT CENTER
          </div>

          <h1>How can we <span>help you?</span></h1>

          <p>
            Find answers, explore helpful resources, and get guidance
            whenever you need it on your coding journey.
          </p>

          <div className="help-search">
            <Search size={21} />
            <input
              type="text"
              placeholder="Search questions and answers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setOpenFaq(null)
              }}
            />
          </div>
        </motion.header>

        <section>
          <h2 className="help-section-title">Quick access</h2>
          <p className="help-section-subtitle">
            Jump directly to the section where you need assistance.
          </p>

          <div className="help-quick-grid">
            {quickLinks.map((item, index) => {
              const Icon = item.icon

              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <Link to={item.link} className="help-quick-card">
                    <div className="help-quick-icon">
                      <Icon size={21} />
                    </div>

                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>

                    <ExternalLink
                      size={14}
                      style={{ marginLeft: 'auto', color: '#75816f' }}
                    />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>

        <section className="help-content-grid">
          <div className="help-faq-panel">
            <h2 className="help-section-title">
              Frequently asked questions
            </h2>

            <p className="help-section-subtitle">
              Browse common questions and find quick answers.
            </p>

            <div className="help-categories">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`help-category ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory(category)
                    setOpenFaq(null)
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="help-empty">
                <CircleHelp size={30} style={{ marginBottom: 12 }} />
                <div>No matching questions found.</div>
                <div style={{ fontSize: 13, marginTop: 7 }}>
                  Try another search term or category.
                </div>
              </div>
            ) : (
              filteredFaqs.map((group) => {
                const Icon = group.icon

                return (
                  <div className="help-faq-group" key={group.category}>
                    <h3 className="help-faq-heading">
                      <Icon size={17} /> {group.category}
                    </h3>

                    {group.questions.map((item) => {
                      const id = `${group.category}-${item.q}`
                      const isOpen = openFaq === id

                      return (
                        <div className="help-faq-item" key={id}>
                          <button
                            className="help-faq-question"
                            onClick={() => setOpenFaq(isOpen ? null : id)}
                          >
                            {item.q}
                            {isOpen
                              ? <ChevronUp size={18} />
                              : <ChevronDown size={18} />}
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                className="help-faq-answer"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                              >
                                {item.a}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )
                    })}
                  </div>
                )
              })
            )}
          </div>

          <aside className="help-contact-panel">
            <div className="help-contact-icon">
              <MessageCircle size={24} />
            </div>

            <h2>Still need help?</h2>

            <p>
              Couldn't find what you were looking for? Send us your question
              and we'll help you find the right direction.
            </p>

            {submitted ? (
              <div className="help-success">
                <ShieldCheck
                  size={20}
                  style={{ verticalAlign: 'middle', marginRight: 8 }}
                />

                Your message has been recorded in this demo interface.
                Actual support submission will be enabled when the backend is connected.

                <button
                  onClick={() => setSubmitted(false)}
                  style={{
                    display: 'block',
                    marginTop: 12,
                    background: 'none',
                    border: 'none',
                    color: '#b8f36b',
                    cursor: 'pointer',
                    padding: 0,
                    font: 'inherit',
                    fontWeight: 700,
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="help-form" onSubmit={handleSubmit}>
                <div className="help-field">
                  <label htmlFor="help-name">Your name</label>
                  <input
                    id="help-name"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="help-field">
                  <label htmlFor="help-email">Email address</label>
                  <input
                    id="help-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="help-field">
                  <label htmlFor="help-subject">Subject</label>
                  <input
                    id="help-subject"
                    placeholder="What do you need help with?"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>

                <div className="help-field">
                  <label htmlFor="help-message">Message</label>
                  <textarea
                    id="help-message"
                    placeholder="Describe your issue..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="help-submit">
                  <Send size={17} /> Send message
                </button>
              </form>
            )}

            <div className="help-contact-note">
              <Mail size={17} />
              <span>
                This form is currently a frontend demo. Real email and
                support-ticket delivery will be connected later.
              </span>
            </div>
          </aside>
        </section>
      </div>
    </div>
  )
}

export default HelpSupport
