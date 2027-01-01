
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  Globe,
  BriefcaseBusiness,
  LoaderCircle,
  Mail,
  CalendarDays,
  Settings,
  AlertCircle,
  UserRound,
} from 'lucide-react'
import Layout from '../components/Layout'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const profileDefaults = {
  display_name: '',
  bio: '',
  avatar_url: '',
  github_url: '',
  linkedin_url: '',
  website_url: '',
  created_at: '',
}

function safeString(value) {
  return typeof value === 'string' ? value : ''
}

function getAvatarUrl(path) {
  if (!path) return ''

  try {
    return new URL(path, api.defaults.baseURL).href
  } catch {
    return path
  }
}

function formatDate(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function ProfileLink({ href, icon: Icon, label }) {
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B0F14] px-4 py-3 text-sm font-medium text-[#C5CDC4] transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B]"
    >
      <Icon size={16} />
      {label}
      <ExternalLink size={13} />
    </a>
  )
}

export default function UserProfile() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [profile, setProfile] = useState(profileDefaults)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        setLoading(true)
        setProfileError('')

        const response = await api.get('/profiles/me')

        const body = response.data?.data ?? response.data
        const data = body?.profile ?? body

        if (!active) return

        setProfile({
          ...profileDefaults,
          display_name: safeString(data?.display_name),
          bio: safeString(data?.bio),
          avatar_url: safeString(data?.avatar_url),
          github_url: safeString(data?.github_url),
          linkedin_url: safeString(data?.linkedin_url),
          website_url: safeString(data?.website_url),
          created_at: safeString(data?.created_at),
        })
      } catch (error) {
        if (active) {
          setProfileError(
            typeof error?.response?.data?.detail === 'string'
              ? error.response.data.detail
              : 'Could not load your profile information.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  const username = safeString(user?.username) || 'student'
  const email = safeString(user?.email)
  const displayName =
    safeString(profile.display_name).trim() ||
    safeString(user?.full_name).trim() ||
    username

  const bio = safeString(profile.bio).trim()
  const avatarUrl = getAvatarUrl(profile.avatar_url)

  const joinedDate = formatDate(
    profile.created_at || user?.created_at
  )

  return (
    <Layout showNavbar={false} showFooter={false}>
      <main className="min-h-screen bg-[#0B0F14] px-4 py-8 text-[#F3F5F0] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">

          {/* Page heading */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="mb-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#12191D] px-4 py-2.5 text-sm font-medium text-[#C5CDC4] transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B]"
              >
                <ArrowLeft size={16} />
                Back to Dashboard
              </button>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-[#899397]">
                Your personal CodeArena account information.
              </p>
            </div>

            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-xl border border-[#B8F36B]/25 bg-[#B8F36B]/[0.07] px-4 py-3 text-sm font-semibold text-[#B8F36B] transition hover:bg-[#B8F36B]/15"
            >
              <Settings size={16} />
              Edit Profile
            </Link>
          </div>

          {/* Error */}
          {profileError && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">
              <AlertCircle size={18} />
              {profileError}
            </div>
          )}

          {/* Profile card */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#12191D]"
          >
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-r from-[#B8F36B]/10 via-[#B8F36B]/[0.03] to-transparent" />

            <div className="relative p-6 sm:p-9">

              {/* Avatar and identity */}
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#B8F36B]/30 bg-[#1B2528] shadow-xl shadow-black/20">
                  {loading ? (
                    <LoaderCircle
                      size={28}
                      className="animate-spin text-[#B8F36B]"
                    />
                  ) : avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-[#B8F36B]">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {loading ? 'Loading profile...' : displayName}
                    </h2>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8F36B]/20 bg-[#B8F36B]/10 px-3 py-1 text-xs font-semibold text-[#B8F36B]">
                      <CheckCircle2 size={13} />
                      Student
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-[#899397]">
                    @{username}
                  </p>

                  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#C0C9C1]">
                    {loading
                      ? 'Loading your profile information...'
                      : bio || 'No bio added yet.'}
                  </p>
                </div>
              </div>

              <div className="my-8 border-t border-white/[0.07]" />

              {/* Account information */}
              <div>
                <h3 className="mb-5 text-lg font-bold text-[#F3F5F0]">
                  Account Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div className="rounded-2xl border border-white/[0.06] bg-[#0B0F14] p-5">
                    <div className="mb-3 flex items-center gap-2 text-[#B8F36B]">
                      <UserRound size={18} />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Username
                      </span>
                    </div>

                    <p className="break-all text-sm font-medium text-[#E7ECE5]">
                      {username}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/[0.06] bg-[#0B0F14] p-5">
                    <div className="mb-3 flex items-center gap-2 text-[#B8F36B]">
                      <Mail size={18} />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Email Address
                      </span>
                    </div>

                    <p className="break-all text-sm font-medium text-[#E7ECE5]">
                      {email || 'Not available'}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/[0.06] bg-[#0B0F14] p-5">
                    <div className="mb-3 flex items-center gap-2 text-[#B8F36B]">
                      <BriefcaseBusiness size={18} />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Account Role
                      </span>
                    </div>

                    <p className="text-sm font-medium capitalize text-[#E7ECE5]">
                      {safeString(user?.role).toLowerCase() || 'Student'}
                    </p>
                  </div>

                  {joinedDate && (
                    <div className="rounded-2xl border border-white/[0.06] bg-[#0B0F14] p-5">
                      <div className="mb-3 flex items-center gap-2 text-[#B8F36B]">
                        <CalendarDays size={18} />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                          Member Since
                        </span>
                      </div>

                      <p className="text-sm font-medium text-[#E7ECE5]">
                        {joinedDate}
                      </p>
                    </div>
                  )}

                </div>
              </div>

              {/* Social links */}
              {(profile.github_url ||
                profile.linkedin_url ||
                profile.website_url) && (
                <>
                  <div className="my-8 border-t border-white/[0.07]" />

                  <div>
                    <h3 className="mb-5 text-lg font-bold text-[#F3F5F0]">
                      Social Profiles
                    </h3>

                    <div className="flex flex-wrap gap-3">
                      <ProfileLink
                        href={profile.github_url}
                        icon={Code2}
                        label="GitHub"
                      />

                      <ProfileLink
                        href={profile.linkedin_url}
                        icon={BriefcaseBusiness}
                        label="LinkedIn"
                      />

                      <ProfileLink
                        href={profile.website_url}
                        icon={Globe}
                        label="Website"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Empty social state */}
              {!loading &&
                !profile.github_url &&
                !profile.linkedin_url &&
                !profile.website_url && (
                  <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-[#0B0F14] p-5">
                    <p className="text-sm text-[#899397]">
                      No social profiles added yet. You can add your links from Profile Settings.
                    </p>
                  </div>
                )}

              {/* Edit profile */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
                <p className="text-xs text-[#718078]">
                  Keep your account information up to date.
                </p>

                <Link
                  to="/settings"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-bold text-[#0B0F14] transition hover:bg-[#D0FF91]"
                >
                  <Settings size={16} />
                  Update Profile
                </Link>
              </div>

            </div>
          </motion.section>

          {/* Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6">
            <p className="text-xs text-[#68716F]">
              CodeArena · Code. Compete. Grow.
            </p>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-[#C5CDC4] transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B]"
            >
              <ArrowLeft size={15} />
              Back to Dashboard
            </button>
          </div>

        </div>
      </main>
    </Layout>
  )
}
