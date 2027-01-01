
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  LoaderCircle,
  Save,
  User,
  Globe,
  Code2,
  BriefcaseBusiness,
  FileText,
  AlertCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const EMPTY_PROFILE = {
  display_name: '',
  bio: '',
  website_url: '',
  github_url: '',
  linkedin_url: '',
  avatar_url: '',
}

const safeText = (value) =>
  typeof value === 'string' ? value : ''

const getErrorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail

  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === 'string' ? item : item?.msg || 'Invalid input'
      )
      .join(', ')
  }

  if (typeof detail === 'string') return detail

  return error?.message || fallback
}

const getAvatarUrl = (path) => {
  if (!path) return ''

  try {
    return new URL(path, api.defaults.baseURL).href
  } catch {
    return path
  }
}

export default function Settings() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const fileInputRef = useRef(null)

  const [profile, setProfile] = useState(EMPTY_PROFILE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/profiles/me')
        const data = response.data?.profile || response.data

        if (!active) return

        setProfile({
          ...EMPTY_PROFILE,
          ...data,
          display_name: safeText(data?.display_name),
          bio: safeText(data?.bio),
          website_url: safeText(data?.website_url),
          github_url: safeText(data?.github_url),
          linkedin_url: safeText(data?.linkedin_url),
          avatar_url: safeText(data?.avatar_url),
        })
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, 'Unable to load your profile.')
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

  const handleChange = (event) => {
    const { name, value } = event.target

    setProfile((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSave = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        display_name: safeText(profile.display_name).trim() || null,
        bio: safeText(profile.bio).trim() || null,
        website_url: safeText(profile.website_url).trim() || null,
        github_url: safeText(profile.github_url).trim() || null,
        linkedin_url: safeText(profile.linkedin_url).trim() || null,
      }

      const response = await api.patch('/profiles/me', payload)
      const data = response.data?.profile || response.data

      setProfile((current) => ({
        ...current,
        ...data,
        display_name:
          data?.display_name ?? payload.display_name ?? '',
        bio: data?.bio ?? payload.bio ?? '',
        website_url: data?.website_url ?? payload.website_url ?? '',
        github_url: data?.github_url ?? payload.github_url ?? '',
        linkedin_url: data?.linkedin_url ?? payload.linkedin_url ?? '',
      }))

      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to save your profile.')
      )
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (event) => {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) return

    setError('')
    setSuccess('')

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please select a JPG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    try {
      setUploading(true)

      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await api.post(
        '/profiles/me/avatar',
        formData
      )

      const data = response.data?.profile || response.data

      const newAvatarUrl =
        data?.avatar_url ||
        data?.profile?.avatar_url ||
        data?.url

      if (newAvatarUrl) {
        setProfile((current) => ({
          ...current,
          avatar_url: newAvatarUrl,
        }))
      }

      setSuccess('Profile picture uploaded successfully.')
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to upload your picture. Please try again.'
        )
      )
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const avatarSource = getAvatarUrl(profile.avatar_url)

  const inputClass =
    'w-full rounded-xl border border-white/[0.08] bg-[#0B0F14] px-4 py-3 text-sm text-[#F3F5F0] outline-none transition placeholder:text-[#68716F] focus:border-[#B8F36B]/60 focus:ring-2 focus:ring-[#B8F36B]/10'

  const labelClass =
    'mb-2 block text-sm font-medium text-[#DCE2D8]'

  return (
    <Layout showNavbar={false} showFooter={false}>
      <div className="min-h-screen bg-[#0B0F14] px-4 py-8 text-[#F3F5F0] sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">

          <div className="mb-8">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#12191D] px-4 py-2 text-sm text-[#C5CDC4] transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Profile Settings
            </h1>

            <p className="mt-2 text-sm text-[#899397]">
              Manage your personal information and profile details.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-[#B8F36B]/20 bg-[#B8F36B]/[0.07] p-4 text-sm text-[#B8F36B]">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              <p>{success}</p>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[350px] items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-[#899397]">
                <LoaderCircle
                  size={21}
                  className="animate-spin text-[#B8F36B]"
                />
                Loading your profile...
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-fit rounded-2xl border border-white/[0.07] bg-[#12191D] p-6"
                >
                  <h2 className="mb-6 text-base font-semibold">
                    Profile Picture
                  </h2>

                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-5">
                      <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-2 border-[#B8F36B]/30 bg-[#1B2528]">
                        {avatarSource ? (
                          <img
                            src={avatarSource}
                            alt="Profile"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-4xl font-bold text-[#B8F36B]">
                            {(safeText(profile.display_name) ||
                              user?.username ||
                              'U')
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleAvatarClick}
                        disabled={uploading}
                        aria-label="Upload profile picture"
                        className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#12191D] bg-[#B8F36B] text-[#0B0F14] transition hover:bg-[#D0FF91] disabled:opacity-60"
                      >
                        {uploading ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Camera size={17} />
                        )}
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </div>

                    <p className="text-sm font-semibold text-[#F3F5F0]">
                      {profile.display_name ||
                        user?.username ||
                        'Your Profile'}
                    </p>

                    <p className="mt-1 text-xs text-[#899397]">
                      @{user?.username || 'student'}
                    </p>

                    <button
                      type="button"
                      onClick={handleAvatarClick}
                      disabled={uploading}
                      className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B0F14] px-4 py-2.5 text-sm font-medium text-[#DCE2D8] transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B] disabled:opacity-50"
                    >
                      {uploading ? (
                        <>
                          <LoaderCircle
                            size={15}
                            className="animate-spin"
                          />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Camera size={15} />
                          Change Picture
                        </>
                      )}
                    </button>

                    <p className="mt-4 text-xs leading-5 text-[#68716F]">
                      JPG, PNG or WEBP.
                      <br />
                      Maximum file size: 5 MB.
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 }}
                  className="rounded-2xl border border-white/[0.07] bg-[#12191D] p-5 sm:p-7"
                >
                  <div className="mb-7 flex items-center gap-3 border-b border-white/[0.07] pb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F36B]/10">
                      <User
                        size={19}
                        className="text-[#B8F36B]"
                      />
                    </div>

                    <div>
                      <h2 className="font-semibold">
                        Personal Information
                      </h2>
                      <p className="mt-1 text-xs text-[#899397]">
                        Update the information displayed on your profile.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">

                    <div>
                      <label className={labelClass}>
                        Username
                      </label>
                      <input
                        type="text"
                        value={user?.username || ''}
                        readOnly
                        className={`${inputClass} cursor-not-allowed opacity-60`}
                      />
                      <p className="mt-2 text-xs text-[#68716F]">
                        Your username cannot be changed here.
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        className={`${inputClass} cursor-not-allowed opacity-60`}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Display Name
                      </label>
                      <input
                        type="text"
                        name="display_name"
                        value={safeText(profile.display_name)}
                        onChange={handleChange}
                        maxLength={80}
                        placeholder="Enter your display name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        About Me
                      </label>
                      <div className="relative">
                        <FileText
                          size={16}
                          className="absolute left-4 top-4 text-[#68716F]"
                        />
                        <textarea
                          name="bio"
                          value={safeText(profile.bio)}
                          onChange={handleChange}
                          maxLength={2000}
                          rows={5}
                          placeholder="Tell people a little about yourself..."
                          className={`${inputClass} resize-y pl-11`}
                        />
                      </div>
                      <p className="mt-2 text-right text-xs text-[#68716F]">
                        {safeText(profile.bio).length}/2000
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Website
                      </label>
                      <div className="relative">
                        <Globe
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#68716F]"
                        />
                        <input
                          type="url"
                          name="website_url"
                          value={safeText(profile.website_url)}
                          onChange={handleChange}
                          placeholder="https://yourwebsite.com"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        GitHub Profile
                      </label>
                      <div className="relative">
                        <Code2
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#68716F]"
                        />
                        <input
                          type="url"
                          name="github_url"
                          value={safeText(profile.github_url)}
                          onChange={handleChange}
                          placeholder="https://github.com/username"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        LinkedIn Profile
                      </label>
                      <div className="relative">
                        <BriefcaseBusiness
                          size={16}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#68716F]"
                        />
                        <input
                          type="url"
                          name="linkedin_url"
                          value={safeText(profile.linkedin_url)}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/in/username"
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.07] pt-6">
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-[#899397] transition hover:bg-white/[0.04] hover:text-white"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-6 py-3 text-sm font-bold text-[#0B0F14] transition hover:bg-[#D0FF91] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={17} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  )
}
