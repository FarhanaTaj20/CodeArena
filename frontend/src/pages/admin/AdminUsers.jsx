
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  MoreHorizontal,
  ShieldCheck,
  Mail,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  X,
  Filter,
  Download,
  Activity,
  Pencil,
  RefreshCw,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../services/api'

const PAGE_SIZE = 20

function getErrorMessage(error) {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function getInitials(user) {
  const name = user.display_name || user.username || 'Student'

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatDate(value) {
  if (!value) return 'Never'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getStatus(user) {
  return user.is_active ? 'Active' : 'Suspended'
}

const statusStyles = {
  Active: 'bg-[#B8F36B]/10 text-[#B8F36B]',
  Suspended: 'bg-red-400/10 text-red-400',
}

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [selectedUser, setSelectedUser] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
  })

  const [editUser, setEditUser] = useState({
    username: '',
    email: '',
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timer)
  }, [search])

  const loadStudents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = {
        page,
        page_size: PAGE_SIZE,
      }

      if (debouncedSearch) {
        params.search = debouncedSearch
      }

      if (filter === 'Active') {
        params.is_active = true
      } else if (filter === 'Suspended') {
        params.is_active = false
      }

      const response = await api.get('/admin/students', { params })
      const data = response.data

      setUsers(data.items || [])
      setTotal(data.total || 0)
      setTotalPages(Math.max(1, data.total_pages || 1))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, filter])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  const activeCount = useMemo(
    () => users.filter((user) => user.is_active).length,
    [users]
  )

  const suspendedCount = useMemo(
    () => users.filter((user) => !user.is_active).length,
    [users]
  )

  const verifiedCount = useMemo(
    () => users.filter((user) => user.is_verified).length,
    [users]
  )

  const stats = [
    {
      title: 'Total Students',
      value: total,
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      title: 'Active on This Page',
      value: activeCount,
      icon: UserCheck,
      color: 'text-[#B8F36B]',
      bg: 'bg-[#B8F36B]/10',
    },
    {
      title: 'Suspended on This Page',
      value: suspendedCount,
      icon: UserX,
      color: 'text-red-400',
      bg: 'bg-red-400/10',
    },
    {
      title: 'Verified on This Page',
      value: verifiedCount,
      icon: ShieldCheck,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
    },
  ]

  const handleCreateStudent = async (event) => {
    event.preventDefault()

    if (actionLoading) return

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      await api.post('/admin/students', {
        username: newUser.username.trim(),
        email: newUser.email.trim(),
        password: newUser.password,
      })

      setNewUser({
        username: '',
        email: '',
        password: '',
      })

      setShowAddModal(false)
      setFilter('All')
      setSearch('')
      setDebouncedSearch('')
      setPage(1)

      setNotice('Student account created successfully.')

      if (page === 1 && filter === 'All' && !debouncedSearch) {
        await loadStudents()
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setEditUser({
      username: user.username || '',
      email: user.email || '',
    })
    setSelectedUser(null)
  }

  const handleUpdateStudent = async (event) => {
    event.preventDefault()

    if (!editingUser || actionLoading) return

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      await api.patch(`/admin/students/${editingUser.id}`, {
        username: editUser.username.trim(),
        email: editUser.email.trim(),
      })

      setEditingUser(null)
      setNotice('Student details updated successfully.')
      await loadStudents()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const updateStatus = async (user) => {
    if (actionLoading) return

    const nextStatus = !user.is_active

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      await api.patch(`/admin/students/${user.id}/status`, {
        is_active: nextStatus,
      })

      setSelectedUser(null)
      setNotice(
        nextStatus
          ? 'Student account reactivated successfully.'
          : 'Student account suspended successfully.'
      )

      await loadStudents()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const toggleVerification = async (user) => {
    if (actionLoading) return

    const nextVerification = !user.is_verified

    setActionLoading(true)
    setNotice('')
    setError('')

    try {
      await api.patch(
        `/admin/students/${user.id}/verification`,
        {
          is_verified: nextVerification,
        }
      )

      setSelectedUser(null)
      setNotice(
        nextVerification
          ? 'Student verified successfully.'
          : 'Student verification removed.'
      )

      await loadStudents()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const exportUsers = async () => {
    setError('')

    try {
      const params = {
        page: 1,
        page_size: 100,
      }

      if (debouncedSearch) {
        params.search = debouncedSearch
      }

      if (filter === 'Active') {
        params.is_active = true
      } else if (filter === 'Suspended') {
        params.is_active = false
      }

      const response = await api.get('/admin/students', { params })

      const exportUsers = response.data.items || []

      const header = [
        'Username',
        'Email',
        'Display Name',
        'Joined',
        'Status',
        'Verified',
        'Last Login',
      ]

      const rows = exportUsers.map((user) => [
        user.username,
        user.email,
        user.display_name || '',
        formatDate(user.created_at),
        getStatus(user),
        user.is_verified ? 'Yes' : 'No',
        formatDate(user.last_login_at),
      ])

      const csv = [header, ...rows]
        .map((row) =>
          row
            .map((value) =>
              `"${String(value ?? '').replace(/"/g, '""')}"`
            )
            .join(',')
        )
        .join('\n')

      const blob = new Blob(['\uFEFF' + csv], {
        type: 'text/csv;charset=utf-8;',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = 'codearena-students.csv'
      link.click()

      URL.revokeObjectURL(url)

      setNotice(
        `Exported ${exportUsers.length} students. The API allows up to 100 per export.`
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <AdminLayout
      title="User Management"
      subtitle="Manage student accounts and platform access."
    >
      <div className="mx-auto max-w-[1500px] space-y-6">

        {notice && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#B8F36B]/20 bg-[#B8F36B]/[0.07] px-4 py-3 text-sm text-[#B8F36B]">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-400">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Students</h2>
            <p className="mt-1 text-sm text-gray-500">
              View, search and manage registered student accounts.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportUsers}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B]"
            >
              <Download size={17} />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => {
                setError('')
                setShowAddModal(true)
              }}
              className="flex items-center gap-2 rounded-xl bg-[#B8F36B] px-4 py-2.5 text-sm font-bold text-[#05090D] transition hover:bg-[#c9ff7b]"
            >
              <UserPlus size={17} />
              Add Student
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                >
                  <Icon size={20} />
                </div>

                <p className="mt-4 text-sm text-gray-400">
                  {stat.title}
                </p>

                <p className="mt-1 text-2xl font-bold text-white">
                  {stat.value.toLocaleString()}
                </p>
              </motion.div>
            )
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A1117]">
          <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">
                All Students
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {total.toLocaleString()} student accounts found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search students..."
                  className="w-full rounded-xl border border-white/10 bg-[#0D151C] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#B8F36B]/40 sm:w-64"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter size={16} className="text-gray-500" />

                <select
                  value={filter}
                  onChange={(event) => {
                    setFilter(event.target.value)
                    setPage(1)
                  }}
                  className="rounded-xl border border-white/10 bg-[#0D151C] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-[#B8F36B]/40"
                >
                  <option value="All">All Students</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <button
                type="button"
                onClick={loadStudents}
                disabled={loading}
                aria-label="Refresh students"
                className="flex items-center justify-center rounded-xl border border-white/10 px-3 py-2.5 text-gray-400 transition hover:text-[#B8F36B] disabled:opacity-40"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.015] text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Student</th>
                  <th className="px-4 py-4">Joined</th>
                  <th className="px-4 py-4">Last Login</th>
                  <th className="px-4 py-4">Verification</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {!loading && users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-white/[0.04] transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#B8F36B]/15 bg-[#B8F36B]/10 text-xs font-bold text-[#B8F36B]">
                          {user.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(user)
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-sm font-semibold text-white">
                            {user.display_name || user.username}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            @{user.username}
                          </p>

                          <p className="mt-1 text-xs text-gray-600">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-400">
                      {formatDate(user.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-400">
                      {formatDate(user.last_login_at)}
                    </td>

                    <td className="px-4 py-4">
                      {user.is_verified ? (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#B8F36B]">
                          <CheckCircle2 size={15} />
                          Verified
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-yellow-400">
                          <XCircle size={15} />
                          Unverified
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${statusStyles[getStatus(user)]}`}
                      >
                        {getStatus(user)}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          aria-label={`View ${user.username}`}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-[#B8F36B]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          aria-label={`Edit ${user.username}`}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-white"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => updateStatus(user)}
                          disabled={actionLoading}
                          aria-label={user.is_active ? 'Suspend student' : 'Reactivate student'}
                          className={`rounded-lg p-2 transition hover:bg-white/5 disabled:opacity-40 ${
                            user.is_active
                              ? 'text-gray-500 hover:text-red-400'
                              : 'text-[#B8F36B]'
                          }`}
                        >
                          {user.is_active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && (
              <div className="flex flex-col items-center justify-center px-5 py-16">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#B8F36B]/20 border-t-[#B8F36B]" />
                <p className="mt-4 text-sm text-gray-500">
                  Loading student accounts...
                </p>
              </div>
            )}

            {!loading && users.length === 0 && (
              <div className="px-5 py-16 text-center">
                <Users size={32} className="mx-auto text-gray-600" />
                <p className="mt-3 text-sm font-semibold text-gray-300">
                  No students found
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Try changing your search or status filter.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-4">
            <p className="text-xs text-gray-500">
              Showing {users.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
              –{Math.min((page - 1) * PAGE_SIZE + users.length, total)}
              {' '}of {total} students
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="px-2 text-xs text-gray-400">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {selectedUser && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedUser(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0C141B] p-6 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">
                  Student Details
                </h3>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="flex items-center gap-4 border-b border-white/[0.07] pb-5">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#B8F36B]/10 text-lg font-bold text-[#B8F36B]">
                  {selectedUser.avatar_url ? (
                    <img
                      src={selectedUser.avatar_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(selectedUser)
                  )}
                </div>

                <div className="min-w-0">
                  <h4 className="truncate text-lg font-bold text-white">
                    {selectedUser.display_name || selectedUser.username}
                  </h4>

                  <p className="text-sm text-gray-500">
                    @{selectedUser.username}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Mail size={17} className="text-gray-500" />
                  {selectedUser.email}
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <CalendarDays size={17} className="text-gray-500" />
                  Joined {formatDate(selectedUser.created_at)}
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <Activity size={17} className="text-gray-500" />
                  Last login: {formatDate(selectedUser.last_login_at)}
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <ShieldCheck size={17} className="text-gray-500" />
                  {selectedUser.is_verified ? 'Verified account' : 'Unverified account'}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                <span
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${statusStyles[getStatus(selectedUser)]}`}
                >
                  {getStatus(selectedUser)}
                </span>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => toggleVerification(selectedUser)}
                    className="rounded-xl border border-[#B8F36B]/20 px-3 py-2.5 text-xs font-semibold text-[#B8F36B] hover:bg-[#B8F36B]/10 disabled:opacity-40"
                  >
                    {selectedUser.is_verified ? 'Remove verification' : 'Verify student'}
                  </button>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => updateStatus(selectedUser)}
                    className="rounded-xl border border-white/10 px-3 py-2.5 text-xs font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-40"
                  >
                    {selectedUser.is_active ? 'Suspend' : 'Reactivate'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {editingUser && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setEditingUser(null)}
          >
            <form
              onSubmit={handleUpdateStudent}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0C141B] p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Edit Student
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Update the student's account details.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm text-gray-300">
                    Username
                  </span>
                  <input
                    required
                    minLength={3}
                    maxLength={30}
                    value={editUser.username}
                    onChange={(event) =>
                      setEditUser({ ...editUser, username: event.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#101920] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/40"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-gray-300">
                    Email address
                  </span>
                  <input
                    required
                    type="email"
                    value={editUser.email}
                    onChange={(event) =>
                      setEditUser({ ...editUser, email: event.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#101920] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/40"
                  />
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-xl bg-[#B8F36B] px-5 py-2.5 text-sm font-bold text-[#05090D] hover:bg-[#c9ff7b] disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {showAddModal && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          >
            <form
              onSubmit={handleCreateStudent}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0C141B] p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Add Student
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Create a real student account on CodeArena.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm text-gray-300">
                    Username
                  </span>
                  <input
                    required
                    minLength={3}
                    maxLength={30}
                    value={newUser.username}
                    onChange={(event) =>
                      setNewUser({ ...newUser, username: event.target.value })
                    }
                    placeholder="Enter username"
                    className="w-full rounded-xl border border-white/10 bg-[#101920] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#B8F36B]/40"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-gray-300">
                    Email address
                  </span>
                  <input
                    required
                    type="email"
                    value={newUser.email}
                    onChange={(event) =>
                      setNewUser({ ...newUser, email: event.target.value })
                    }
                    placeholder="student@example.com"
                    className="w-full rounded-xl border border-white/10 bg-[#101920] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#B8F36B]/40"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm text-gray-300">
                    Temporary password
                  </span>
                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={128}
                    value={newUser.password}
                    onChange={(event) =>
                      setNewUser({ ...newUser, password: event.target.value })
                    }
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-white/10 bg-[#101920] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#B8F36B]/40"
                  />
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-xl bg-[#B8F36B] px-5 py-2.5 text-sm font-bold text-[#05090D] hover:bg-[#c9ff7b] disabled:opacity-50"
                >
                  {actionLoading ? 'Creating...' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

export default AdminUsers
