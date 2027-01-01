
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  User,
  Lock,
  Camera,
  Save,
  Eye,
  EyeOff,
  ShieldCheck,
  Mail,
  AtSign,
  FileText,
  Code2,
  BriefcaseBusiness,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ImagePlus,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../services/api'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
).replace(/\/api\/v1\/?$/, '')

const getErrorMessage = (error) =>
  error?.response?.data?.detail ||
  error?.response?.data?.message ||
  error?.message ||
  'Something went wrong. Please try again.'

const getProfilePayload = (response) =>
  response?.data?.data ??
  response?.data?.profile ??
  response?.data

const getAvatarUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`
}

const initialProfile = {
  username: '',
  email: '',
  display_name: '',
  bio: '',
  github: '',
  linkedin: '',
  website: '',
  avatar_url: '',
}

const inputClass =
  'w-full rounded-xl border border-white/[0.09] bg-[#111713] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#B8F36B]/60 focus:ring-2 focus:ring-[#B8F36B]/10'

const labelClass = 'mb-2 block text-sm font-medium text-gray-300'

function SettingsField({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  maxLength,
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
          />
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          className={`${inputClass} ${Icon ? 'pl-11' : ''}`}
        />
      </div>
    </div>
  )
}

function Feedback({ message, type = 'success' }) {
  if (!message) return null

  const isSuccess = type === 'success'

  return (
    <div
      className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-[#B8F36B]/20 bg-[#B8F36B]/[0.07] text-[#B8F36B]'
          : 'border-red-500/20 bg-red-500/[0.07] text-red-300'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  )
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState(initialProfile)
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [avatarPreview, setAvatarPreview] = useState('')
  const [avatarError, setAvatarError] = useState('')

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const fileInputRef = useRef(null)

  const loadProfile = async () => {
    setLoading(true)
    setProfileError('')

    try {
      const response = await api.get('/admin/profile/me')
      const data = getProfilePayload(response)
      const links = data?.links || {}

      setProfile({
        username: data?.username || '',
        email: data?.email || '',
        display_name: data?.display_name || '',
        bio: data?.bio || '',
        github: links?.github || '',
        linkedin: links?.linkedin || '',
        website: links?.website || '',
        avatar_url: data?.avatar_url || '',
      })
    } catch (error) {
      setProfileError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const updateProfileField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleProfileSave = async (event) => {
    event.preventDefault()
    setSavingProfile(true)
    setProfileMessage('')
    setProfileError('')

    const payload = {
      username: profile.username.trim(),
      email: profile.email.trim(),
      display_name: profile.display_name.trim(),
      bio: profile.bio.trim(),
      github: profile.github.trim(),
      linkedin: profile.linkedin.trim(),
      website: profile.website.trim(),
    }

    try {
      const response = await api.patch('/admin/profile/me', payload)
      const data = getProfilePayload(response)
      const links = data?.links || {}

      setProfile((current) => ({
        ...current,
        username: data?.username ?? payload.username,
        email: data?.email ?? payload.email,
        display_name: data?.display_name ?? payload.display_name,
        bio: data?.bio ?? payload.bio,
        github: links?.github ?? payload.github,
        linkedin: links?.linkedin ?? payload.linkedin,
        website: links?.website ?? payload.website,
        avatar_url: data?.avatar_url ?? current.avatar_url,
      }))

      setProfileMessage('Admin profile updated successfully.')
    } catch (error) {
      setProfileError(getErrorMessage(error))
    } finally {
      setSavingProfile(false)
    }
  }

  const handleAvatarSelection = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setAvatarError('')
    setProfileMessage('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Choose a JPEG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setAvatarPreview(previewUrl)
    setUploadingAvatar(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post(
        '/admin/profile/me/avatar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )

      const data = getProfilePayload(response)

      if (data?.avatar_url) {
        setProfile((current) => ({
          ...current,
          avatar_url: data.avatar_url,
        }))
      }

      setAvatarPreview('')
      URL.revokeObjectURL(previewUrl)
      setProfileMessage('Profile picture updated successfully.')
    } catch (error) {
      setAvatarPreview('')
      URL.revokeObjectURL(previewUrl)
      setAvatarError(getErrorMessage(error))
    } finally {
      setUploadingAvatar(false)
      event.target.value = ''
    }
  }

  const handlePasswordChange = async (event) => {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (passwords.new_password.length < 8) {
      setPasswordError('New password must contain at least 8 characters.')
      return
    }

    if (passwords.new_password !== passwords.confirm_password) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (passwords.current_password === passwords.new_password) {
      setPasswordError('Your new password must be different from the current password.')
      return
    }

    setChangingPassword(true)

    try {
      const response = await api.patch('/admin/profile/me/password', {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      })

      setPasswordMessage(
        response?.data?.message ||
          'Password changed successfully. Please log in again on all devices.',
      )

      setPasswords({
        current_password: '',
        new_password: '',
        confirm_password: '',
      })
    } catch (error) {
      setPasswordError(getErrorMessage(error))
    } finally {
      setChangingPassword(false)
    }
  }

  const avatarSource =
    avatarPreview || getAvatarUrl(profile.avatar_url)

  const tabs = [
    { id: 'profile', label: 'Admin Profile', icon: User },
    { id: 'security', label: 'Password & Security', icon: Lock },
  ]

  return (
    <AdminLayout
      title="Admin Settings"
      subtitle="Manage your administrator profile and account security."
    >
      <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#B8F36B]">
            Account preferences
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Settings
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Manage your administrator profile and account security.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-white/[0.07] bg-[#151B17] p-3">
            <p className="px-3 pb-3 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              Settings
            </p>

            <div className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const selected = activeTab === tab.id

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id)
                      setProfileMessage('')
                      setProfileError('')
                      setPasswordMessage('')
                      setPasswordError('')
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? 'border border-[#B8F36B]/15 bg-[#B8F36B]/[0.09] text-[#B8F36B]'
                        : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <Icon size={17} />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#101511] p-3">
              <div className="flex items-center gap-2 text-[#B8F36B]">
                <ShieldCheck size={16} />
                <span className="text-xs font-semibold">
                  Administrator account
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Your account has administrator-level access to CodeArena.
                Keep your credentials secure.
              </p>
            </div>
          </aside>

          <main className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#151B17] p-5 sm:p-7">
            {loading ? (
              <div className="flex min-h-[360px] items-center justify-center">
                <Loader2
                  className="animate-spin text-[#B8F36B]"
                  size={28}
                />
              </div>
            ) : (
              <>
                {activeTab === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-7"
                  >
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Admin Profile
                      </h2>
                      <p className="mt-1 text-sm text-gray-400">
                        Update the personal information associated with your admin account.
                      </p>
                    </div>

                    <Feedback message={profileMessage} />
                    <Feedback message={profileError} type="error" />

                    <div className="flex flex-col gap-5 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-center">
                      <div className="relative h-24 w-24 shrink-0">
                        {avatarSource ? (
                          <img
                            src={avatarSource}
                            alt="Admin avatar"
                            className="h-24 w-24 rounded-2xl border border-white/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#B8F36B]/20 bg-[#B8F36B]/[0.08] text-3xl font-bold text-[#B8F36B]">
                            {(profile.display_name || profile.username || 'A')
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div className="absolute -bottom-2 -right-2 rounded-lg border border-[#151B17] bg-[#B8F36B] p-2 text-[#101511]">
                          {uploadingAvatar ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Camera size={15} />
                          )}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-white">
                          Profile picture
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          JPEG, PNG or WEBP. Maximum file size: 5 MB.
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingAvatar}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#B8F36B] px-3.5 py-2 text-xs font-semibold text-[#101511] transition hover:bg-[#c9ff7b] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {uploadingAvatar ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <ImagePlus size={14} />
                            )}
                            {uploadingAvatar ? 'Uploading...' : 'Upload image'}
                          </button>

                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleAvatarSelection}
                            className="hidden"
                          />
                        </div>

                        {avatarError && (
                          <p className="mt-2 text-xs text-red-300">
                            {avatarError}
                          </p>
                        )}
                      </div>
                    </div>

                    <form onSubmit={handleProfileSave} className="space-y-5">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <SettingsField
                          label="Display name"
                          icon={User}
                          value={profile.display_name}
                          onChange={(e) =>
                            updateProfileField('display_name', e.target.value)
                          }
                          placeholder="Your display name"
                          maxLength={80}
                        />

                        <SettingsField
                          label="Username"
                          icon={AtSign}
                          value={profile.username}
                          onChange={(e) =>
                            updateProfileField('username', e.target.value)
                          }
                          placeholder="admin_username"
                          required
                          maxLength={30}
                        />

                        <SettingsField
                          label="Email address"
                          icon={Mail}
                          type="email"
                          value={profile.email}
                          onChange={(e) =>
                            updateProfileField('email', e.target.value)
                          }
                          placeholder="admin@example.com"
                          required
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Bio</label>
                        <div className="relative">
                          <FileText
                            size={17}
                            className="absolute left-3.5 top-4 text-gray-500"
                          />
                          <textarea
                            value={profile.bio}
                            onChange={(e) =>
                              updateProfileField('bio', e.target.value)
                            }
                            placeholder="Tell students a little about yourself..."
                            rows={4}
                            maxLength={2000}
                            className={`${inputClass} resize-y pl-11`}
                          />
                        </div>
                        <p className="mt-1 text-right text-xs text-gray-600">
                          {profile.bio.length}/2000
                        </p>
                      </div>

                      <div className="border-t border-white/[0.07] pt-5">
                        <h3 className="mb-4 text-sm font-semibold text-white">
                          Social links
                        </h3>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <SettingsField
                            label="GitHub"
                            icon={Code2}
                            value={profile.github}
                            onChange={(e) =>
                              updateProfileField('github', e.target.value)
                            }
                            placeholder="https://github.com/username"
                          />

                          <SettingsField
                            label="LinkedIn"
                            icon={BriefcaseBusiness}
                            value={profile.linkedin}
                            onChange={(e) =>
                              updateProfileField('linkedin', e.target.value)
                            }
                            placeholder="https://linkedin.com/in/username"
                          />

                          <SettingsField
                            label="Website"
                            icon={Globe}
                            value={profile.website}
                            onChange={(e) =>
                              updateProfileField('website', e.target.value)
                            }
                            placeholder="https://yourwebsite.com"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end border-t border-white/[0.07] pt-5">
                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-semibold text-[#101511] transition hover:bg-[#c9ff7b] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {savingProfile ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Save size={16} />
                          )}
                          {savingProfile ? 'Saving...' : 'Save changes'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {activeTab === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-7"
                  >
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Password & Security
                      </h2>
                      <p className="mt-1 text-sm text-gray-400">
                        Change your administrator password to keep your account secure.
                      </p>
                    </div>

                    <Feedback message={passwordMessage} />
                    <Feedback message={passwordError} type="error" />

                    <div className="flex gap-3 rounded-xl border border-[#B8F36B]/15 bg-[#B8F36B]/[0.05] p-4">
                      <ShieldCheck
                        size={20}
                        className="mt-0.5 shrink-0 text-[#B8F36B]"
                      />
                      <div>
                        <p className="text-sm font-medium text-white">
                          Secure your administrator account
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-gray-400">
                          Use a strong password that you do not use on other websites.
                          After changing it, you will need to log in again on your devices.
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handlePasswordChange}
                      className="max-w-xl space-y-5"
                    >
                      <div>
                        <label className={labelClass}>Current password</label>
                        <div className="relative">
                          <KeyRound
                            size={17}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                          />
                          <input
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={passwords.current_password}
                            onChange={(e) =>
                              setPasswords((current) => ({
                                ...current,
                                current_password: e.target.value,
                              }))
                            }
                            placeholder="Enter your current password"
                            required
                            maxLength={128}
                            className={`${inputClass} pl-11 pr-12`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword((value) => !value)
                            }
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                            aria-label={
                              showCurrentPassword
                                ? 'Hide current password'
                                : 'Show current password'
                            }
                          >
                            {showCurrentPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>New password</label>
                        <div className="relative">
                          <Lock
                            size={17}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                          />
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={passwords.new_password}
                            onChange={(e) =>
                              setPasswords((current) => ({
                                ...current,
                                new_password: e.target.value,
                              }))
                            }
                            placeholder="Enter your new password"
                            required
                            minLength={8}
                            maxLength={128}
                            className={`${inputClass} pl-11 pr-12`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowNewPassword((value) => !value)
                            }
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                            aria-label={
                              showNewPassword
                                ? 'Hide new password'
                                : 'Show new password'
                            }
                          >
                            {showNewPassword ? (
                              <EyeOff size={17} />
                            ) : (
                              <Eye size={17} />
                            )}
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          Use at least 8 characters.
                        </p>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Confirm new password
                        </label>
                        <div className="relative">
                          <Lock
                            size={17}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                          />
                          <input
                            type="password"
                            value={passwords.confirm_password}
                            onChange={(e) =>
                              setPasswords((current) => ({
                                ...current,
                                confirm_password: e.target.value,
                              }))
                            }
                            placeholder="Re-enter your new password"
                            required
                            minLength={8}
                            maxLength={128}
                            className={`${inputClass} pl-11`}
                          />
                        </div>
                      </div>

                      <div className="border-t border-white/[0.07] pt-5">
                        <button
                          type="submit"
                          disabled={changingPassword}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-semibold text-[#101511] transition hover:bg-[#c9ff7b] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {changingPassword ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Lock size={16} />
                          )}
                          {changingPassword
                            ? 'Updating password...'
                            : 'Update password'}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </AdminLayout>
  )
}
