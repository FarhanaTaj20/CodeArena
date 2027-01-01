
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  SlidersHorizontal,
  RefreshCw,
  Pencil,
  Archive,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Code2,
  FileText,
  Clock3,
  HardDrive,
  Globe,
  Lock,
  BookOpen,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../services/api'

const PAGE_SIZE = 20

const emptyForm = {
  slug: '',
  title: '',
  statement: '',
  difficulty: 'easy',
  constraints_text: '',
  input_format: '',
  output_format: '',
  time_limit_ms: 2000,
  memory_limit_mb: 256,
  status: 'draft',
  is_public: false,
}

function getErrorMessage(error) {
  const detail = error?.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  return error?.message || 'Something went wrong. Please try again.'
}

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120)
}

function formatStatus(status) {
  return status?.charAt(0).toUpperCase() + status?.slice(1)
}

function StatusBadge({ status }) {
  const styles = {
    published: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    draft: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    archived: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.draft
      }`}
    >
      {formatStatus(status)}
    </span>
  )
}

function DifficultyBadge({ difficulty }) {
  const styles = {
    easy: 'bg-emerald-500/10 text-emerald-400',
    medium: 'bg-amber-500/10 text-amber-400',
    hard: 'bg-rose-500/10 text-rose-400',
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[difficulty] || 'bg-zinc-500/10 text-zinc-400'
      }`}
    >
      {formatStatus(difficulty)}
    </span>
  )
}

function ProblemModal({
  mode,
  form,
  setForm,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const update = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleTitleChange = (value) => {
    setForm((previous) => ({
      ...previous,
      title: value,
      ...(mode === 'create' && !previous.slug
        ? { slug: makeSlug(value) }
        : {}),
    }))
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#111318] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-white">
              {mode === 'create' ? 'Create Problem' : 'Edit Problem'}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Configure the problem details and publishing settings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          className="max-h-[75vh] space-y-6 overflow-y-auto p-6"
        >
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Problem Title *
              </label>
              <input
                required
                minLength={3}
                maxLength={200}
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="e.g. Two Sum"
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#B8F36B]/50"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Problem Slug *
              </label>
              <input
                required
                minLength={3}
                maxLength={120}
                value={form.slug}
                onChange={(event) => update('slug', event.target.value)}
                placeholder="two-sum"
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 font-mono text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#B8F36B]/50"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                Unique URL identifier. Use letters, numbers, hyphens or underscores.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Difficulty *
              </label>
              <select
                required
                value={form.difficulty}
                onChange={(event) => update('difficulty', event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Status *
              </label>
              <select
                required
                value={form.status}
                onChange={(event) => update('status', event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Problem Statement *
            </label>
            <textarea
              required
              minLength={1}
              rows={7}
              value={form.statement}
              onChange={(event) => update('statement', event.target.value)}
              placeholder="Describe the problem, requirements and expected behavior..."
              className="w-full resize-y rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-600 focus:border-[#B8F36B]/50"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Constraints
              </label>
              <textarea
                rows={3}
                value={form.constraints_text}
                onChange={(event) =>
                  update('constraints_text', event.target.value)
                }
                placeholder="1 <= n <= 100000"
                className="w-full resize-y rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Input Format
              </label>
              <textarea
                rows={3}
                value={form.input_format}
                onChange={(event) => update('input_format', event.target.value)}
                placeholder="Describe the input format..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Output Format
              </label>
              <textarea
                rows={3}
                value={form.output_format}
                onChange={(event) =>
                  update('output_format', event.target.value)
                }
                placeholder="Describe the expected output..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-300">
                <Clock3 size={15} />
                Time Limit (ms)
              </label>
              <input
                type="number"
                required
                min={100}
                max={30000}
                value={form.time_limit_ms}
                onChange={(event) =>
                  update('time_limit_ms', Number(event.target.value))
                }
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              />
              <p className="mt-1 text-xs text-zinc-500">100–30000 ms</p>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-300">
                <HardDrive size={15} />
                Memory Limit (MB)
              </label>
              <input
                type="number"
                required
                min={16}
                max={2048}
                value={form.memory_limit_mb}
                onChange={(event) =>
                  update('memory_limit_mb', Number(event.target.value))
                }
                className="w-full rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-white outline-none focus:border-[#B8F36B]/50"
              />
              <p className="mt-1 text-xs text-zinc-500">16–2048 MB</p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#191c23] p-4">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {form.is_public ? (
                  <Globe size={19} className="text-[#B8F36B]" />
                ) : (
                  <Lock size={19} className="text-zinc-400" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">
                    Public Problem
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Allow students to discover this problem when it is published.
                  </p>
                </div>
              </div>

              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(event) => update('is_public', event.target.checked)}
                className="h-5 w-5 accent-[#B8F36B]"
              />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-6 py-3 text-sm font-bold text-[#111318] transition hover:bg-[#c8ff7d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}
              {saving
                ? 'Saving...'
                : mode === 'create'
                  ? 'Create Problem'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function ProblemDetailsModal({ problem, onClose, onEdit }) {
  if (!problem) return null

  const sections = [
    ['Constraints', problem.constraints_text],
    ['Input Format', problem.input_format],
    ['Output Format', problem.output_format],
  ]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#111318] shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-white/10 p-6">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <DifficultyBadge difficulty={problem.difficulty} />
              <StatusBadge status={problem.status} />
            </div>
            <h2 className="text-xl font-bold text-white">{problem.title}</h2>
            <p className="mt-1 break-all font-mono text-xs text-zinc-500">
              {problem.slug}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto p-6">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <BookOpen size={17} className="text-[#B8F36B]" />
              Problem Statement
            </h3>
            <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#191c23] p-4 text-sm leading-7 text-zinc-300">
              {problem.statement}
            </div>
          </div>

          {sections.map(([title, value]) =>
            value ? (
              <div key={title}>
                <h3 className="mb-2 text-sm font-semibold text-white">
                  {title}
                </h3>
                <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#191c23] p-4 text-sm leading-6 text-zinc-400">
                  {value}
                </div>
              </div>
            ) : null
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#191c23] p-4">
              <p className="text-xs text-zinc-500">Time Limit</p>
              <p className="mt-1 text-lg font-bold text-white">
                {problem.time_limit_ms} ms
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#191c23] p-4">
              <p className="text-xs text-zinc-500">Memory Limit</p>
              <p className="mt-1 text-lg font-bold text-white">
                {problem.memory_limit_mb} MB
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#191c23] p-4">
              <p className="text-xs text-zinc-500">Version</p>
              <p className="mt-1 text-lg font-bold text-white">
                {problem.version}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#191c23] p-4">
              <p className="text-xs text-zinc-500">Visibility</p>
              <p className="mt-1 text-lg font-bold text-white">
                {problem.is_public ? 'Public' : 'Private'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/5"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(problem)}
            className="flex items-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-bold text-[#111318] hover:bg-[#c8ff7d]"
          >
            <Pencil size={16} />
            Edit Problem
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function AdminProblems() {
  const [problems, setProblems] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [status, setStatus] = useState('')

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalMode, setModalMode] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [details, setDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [archivingId, setArchivingId] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timer)
  }, [searchInput])

  const loadProblems = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const params = {
        page,
        page_size: PAGE_SIZE,
      }

      if (search) params.search = search
      if (difficulty) params.difficulty = difficulty
      if (status) params.status = status

      const response = await api.get('/admin/problems', { params })
      const data = response.data

      setProblems(data.items || [])
      setTotal(data.total || 0)
      setTotalPages(data.total_pages || 0)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, search, difficulty, status])

  useEffect(() => {
    loadProblems()
  }, [loadProblems])

  const currentPageCounts = useMemo(() => ({
    easy: problems.filter((problem) => problem.difficulty === 'easy').length,
    medium: problems.filter((problem) => problem.difficulty === 'medium').length,
    hard: problems.filter((problem) => problem.difficulty === 'hard').length,
  }), [problems])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setEditingId(null)
    setFormError('')
    setModalMode('create')
    setDetails(null)
  }

  const openEdit = async (problem) => {
    setDetails(null)
    setFormError('')
    setModalMode('edit')
    setSaving(false)
    setEditingId(problem.id)

    try {
      const response = await api.get(`/admin/problems/${problem.id}`)
      const data = response.data

      setForm({
        slug: data.slug || '',
        title: data.title || '',
        statement: data.statement || '',
        difficulty: data.difficulty || 'easy',
        constraints_text: data.constraints_text || '',
        input_format: data.input_format || '',
        output_format: data.output_format || '',
        time_limit_ms: data.time_limit_ms ?? 2000,
        memory_limit_mb: data.memory_limit_mb ?? 256,
        status: data.status || 'draft',
        is_public: Boolean(data.is_public),
      })
    } catch (requestError) {
      setModalMode(null)
      setError(getErrorMessage(requestError))
    }
  }

  const openDetails = async (problem) => {
    setDetailsLoading(true)
    setDetails(null)

    try {
      const response = await api.get(`/admin/problems/${problem.id}`)
      setDetails(response.data)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setDetailsLoading(false)
    }
  }

  const closeEditor = () => {
    if (saving) return
    setModalMode(null)
    setEditingId(null)
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const payload = {
      slug: form.slug.trim().toLowerCase(),
      title: form.title.trim(),
      statement: form.statement.trim(),
      difficulty: form.difficulty,
      constraints_text: form.constraints_text.trim() || null,
      input_format: form.input_format.trim() || null,
      output_format: form.output_format.trim() || null,
      time_limit_ms: Number(form.time_limit_ms),
      memory_limit_mb: Number(form.memory_limit_mb),
      status: form.status,
      is_public: Boolean(form.is_public),
    }

    if (
      payload.slug.length < 3 ||
      !payload.slug.replace(/[-_]/g, '').match(/^[a-z0-9]+$/)
    ) {
      setFormError('Enter a valid slug using letters, numbers, hyphens or underscores.')
      return
    }

    if (payload.title.length < 3 || !payload.statement) {
      setFormError('Title and problem statement are required.')
      return
    }

    if (
      payload.time_limit_ms < 100 ||
      payload.time_limit_ms > 30000 ||
      payload.memory_limit_mb < 16 ||
      payload.memory_limit_mb > 2048
    ) {
      setFormError('Check the time and memory limits.')
      return
    }

    try {
      setSaving(true)

      if (modalMode === 'create') {
        await api.post('/admin/problems', payload)
        setSuccess('Problem created successfully.')
      } else {
        await api.patch(`/admin/problems/${editingId}`, payload)
        setSuccess('Problem updated successfully.')
      }

      setModalMode(null)
      setEditingId(null)
      await loadProblems()
    } catch (requestError) {
      setFormError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const archiveProblem = async (problem) => {
    const confirmed = window.confirm(
      `Archive "${problem.title}"? It will no longer be publicly available.`
    )

    if (!confirmed) return

    try {
      setArchivingId(problem.id)
      setError('')
      await api.post(`/admin/problems/${problem.id}/archive`)
      setSuccess('Problem archived successfully.')

      if (details?.id === problem.id) {
        setDetails(null)
      }

      await loadProblems()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setArchivingId(null)
    }
  }

  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => setSuccess(''), 4000)
    return () => clearTimeout(timer)
  }, [success])

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return
    setPage(nextPage)
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-[1600px] space-y-7 pb-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-zinc-500">
              <Code2 size={16} />
              <span>Administration</span>
              <span>/</span>
              <span className="text-[#B8F36B]">Problems</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Problem Management
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Create, edit and manage programming challenges.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => loadProblems(true)}
              disabled={loading || refreshing}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/[0.07] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreate}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-5 py-3 text-sm font-bold text-[#111318] transition hover:bg-[#c8ff7d]"
            >
              <Plus size={18} />
              Create Problem
            </button>
          </div>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
            >
              <CheckCircle2 size={18} />
              {success}
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300"
            >
              <span className="flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </span>
              <button
                type="button"
                onClick={() => setError('')}
                className="rounded-lg p-1 hover:bg-white/5"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Total Problems</p>
              <div className="rounded-xl bg-[#B8F36B]/10 p-2.5 text-[#B8F36B]">
                <Code2 size={19} />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-white">{total}</p>
            <p className="mt-1 text-xs text-zinc-500">All matching problems</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Easy</p>
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {currentPageCounts.easy}
            </p>
            <p className="mt-1 text-xs text-zinc-500">On this page</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Medium</p>
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {currentPageCounts.medium}
            </p>
            <p className="mt-1 text-xs text-zinc-500">On this page</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">Hard</p>
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            </div>
            <p className="mt-4 text-3xl font-bold text-white">
              {currentPageCounts.hard}
            </p>
            <p className="mt-1 text-xs text-zinc-500">On this page</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111318] p-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <SlidersHorizontal size={17} className="text-[#B8F36B]" />
            Filters
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search title or slug..."
                className="w-full rounded-xl border border-white/10 bg-[#191c23] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#B8F36B]/50"
              />
            </div>

            <select
              value={difficulty}
              onChange={(event) => {
                setDifficulty(event.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-zinc-300 outline-none focus:border-[#B8F36B]/50"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-white/10 bg-[#191c23] px-4 py-3 text-sm text-zinc-300 outline-none focus:border-[#B8F36B]/50"
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111318]">
          <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-white">Problems</h2>
              <p className="mt-1 text-xs text-zinc-500">
                {total} matching {total === 1 ? 'problem' : 'problems'}
              </p>
            </div>
            <span className="text-xs text-zinc-500">
              Page {totalPages ? page : 0} of {totalPages}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <Loader2 size={30} className="animate-spin text-[#B8F36B]" />
              <p className="text-sm text-zinc-400">Loading problems...</p>
            </div>
          ) : problems.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 rounded-2xl bg-white/5 p-4 text-zinc-500">
                <FileText size={30} />
              </div>
              <h3 className="font-semibold text-white">No problems found</h3>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Try changing your filters or create a new programming problem.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 rounded-xl bg-[#B8F36B] px-5 py-2.5 text-sm font-bold text-[#111318] hover:bg-[#c8ff7d]"
              >
                Create Problem
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-white/[0.025]">
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
                      <th className="px-5 py-4 font-semibold">Problem</th>
                      <th className="px-5 py-4 font-semibold">Difficulty</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Visibility</th>
                      <th className="px-5 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {problems.map((problem) => (
                      <tr
                        key={problem.id}
                        className="transition hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#B8F36B]/10 p-2.5 text-[#B8F36B]">
                              <Code2 size={18} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white">
                                {problem.title}
                              </p>
                              <p className="mt-1 truncate font-mono text-xs text-zinc-500">
                                {problem.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <DifficultyBadge difficulty={problem.difficulty} />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={problem.status} />
                        </td>

                        <td className="px-5 py-4">
                          {problem.is_public ? (
                            <span className="inline-flex items-center gap-2 text-sm text-emerald-400">
                              <Globe size={15} />
                              Public
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-sm text-zinc-500">
                              <Lock size={15} />
                              Private
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              title="View details"
                              onClick={() => openDetails(problem)}
                              className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B]"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              title="Edit problem"
                              onClick={() => openEdit(problem)}
                              className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B]"
                            >
                              <Pencil size={16} />
                            </button>

                            {problem.status !== 'archived' && (
                              <button
                                type="button"
                                title="Archive problem"
                                disabled={archivingId === problem.id}
                                onClick={() => archiveProblem(problem)}
                                className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:border-rose-500/30 hover:text-rose-400 disabled:opacity-50"
                              >
                                {archivingId === problem.id ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <Archive size={16} />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-zinc-500">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, total)} of {total}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToPage(page - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-lg border border-white/10 p-2 text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="min-w-20 text-center text-sm text-zinc-400">
                    {page} / {totalPages || 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => goToPage(page + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-white/10 p-2 text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {modalMode && (
        <ProblemModal
          mode={modalMode}
          form={form}
          setForm={setForm}
          onClose={closeEditor}
          onSubmit={handleSubmit}
          saving={saving}
          error={formError}
        />
      )}

      {detailsLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111318] px-6 py-5 text-sm text-zinc-300">
            <Loader2 size={20} className="animate-spin text-[#B8F36B]" />
            Loading problem details...
          </div>
        </div>
      )}

      {details && (
        <ProblemDetailsModal
          problem={details}
          onClose={() => setDetails(null)}
          onEdit={openEdit}
        />
      )}
    </AdminLayout>
  )
}
