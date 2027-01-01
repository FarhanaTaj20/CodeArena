
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  Database,
  Server,
  Zap,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertTriangle,
  LoaderCircle,
  ArrowLeft,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import api from '../../services/api'

const serviceDefinitions = [
  {
    key: 'api',
    name: 'FastAPI Backend',
    description: 'Application server availability',
    icon: Server,
  },
  {
    key: 'database',
    name: 'PostgreSQL',
    description: 'Primary database connectivity',
    icon: Database,
  },
  {
    key: 'redis',
    name: 'Redis',
    description: 'Cache and message broker connectivity',
    icon: Zap,
  },
  {
    key: 'celery_worker',
    name: 'Celery Worker',
    description: 'Background task processing',
    icon: Activity,
  },
]

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleString()
}

function StatusIcon({ status }) {
  if (status === 'healthy') {
    return <CheckCircle2 size={18} className="text-[#B8F36B]" />
  }

  if (status === 'checking') {
    return <LoaderCircle size={18} className="animate-spin text-gray-400" />
  }

  return <XCircle size={18} className="text-red-400" />
}

export default function AdminSystemHealth() {
  const navigate = useNavigate()
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadHealth = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await api.get('/admin/system-health')
      const payload = response.data?.data ?? response.data

      setHealth(payload)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to retrieve system health information.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadHealth()
  }, [loadHealth])

  const services = health?.services ?? {}

  const healthyCount = serviceDefinitions.filter(
    (service) => services[service.key]?.status === 'healthy'
  ).length

  const unhealthyCount = serviceDefinitions.length - healthyCount

  const overallStatus = health?.status

  return (
    <AdminLayout
      title="System Health"
      subtitle="Live infrastructure availability and service monitoring."
    >
      <div className="mx-auto w-full max-w-[1600px] space-y-7 text-white">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">
              Infrastructure Overview
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Live checks for CodeArena application services.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-gray-300 transition-all hover:border-[#B8F36B]/30 hover:bg-[#B8F36B]/[0.07] hover:text-[#B8F36B]"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>

            <button
              type="button"
              onClick={() => loadHealth(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-gray-300 transition-all hover:border-[#B8F36B]/30 hover:bg-[#B8F36B]/[0.07] hover:text-[#B8F36B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              {refreshing ? 'Checking...' : 'Refresh health'}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-4">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-red-400" />
            <div>
              <p className="font-semibold text-red-300">
                Health check unavailable
              </p>
              <p className="mt-1 text-sm text-gray-400">
                {error}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
          >
            <p className="text-sm text-gray-400">Monitored services</p>
            <p className="mt-3 text-3xl font-bold text-white">4</p>
            <p className="mt-2 text-xs text-gray-500">Live infrastructure checks</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
          >
            <p className="text-sm text-gray-400">Healthy services</p>
            <p className="mt-3 text-3xl font-bold text-[#B8F36B]">
              {loading ? '—' : healthyCount}
            </p>
            <p className="mt-2 text-xs text-gray-500">Responding successfully</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
          >
            <p className="text-sm text-gray-400">Unhealthy services</p>
            <p className="mt-3 text-3xl font-bold text-red-400">
              {loading ? '—' : unhealthyCount}
            </p>
            <p className="mt-2 text-xs text-gray-500">Not responding or unavailable</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
          >
            <p className="text-sm text-gray-400">Overall system</p>
            <p className={`mt-3 text-2xl font-bold ${
              overallStatus === 'healthy'
                ? 'text-[#B8F36B]'
                : overallStatus
                  ? 'text-amber-400'
                  : 'text-gray-400'
            }`}>
              {loading ? 'Checking...' : overallStatus === 'healthy' ? 'Healthy' : overallStatus === 'degraded' ? 'Degraded' : 'Unavailable'}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              {health?.checked_at
                ? `Checked ${formatDate(health.checked_at)}`
                : 'Waiting for health check'}
            </p>
          </motion.div>
        </div>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold">
              Infrastructure Services
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Each status comes from an actual backend connectivity check.
            </p>
          </div>

          <div className="space-y-3">
            {serviceDefinitions.map((service, index) => {
              const Icon = service.icon
              const data = services[service.key]
              const serviceStatus = loading
                ? 'checking'
                : data?.status ?? 'unavailable'

              return (
                <motion.div
                  key={service.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#080E13] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-[#B8F36B]">
                      <Icon size={21} />
                    </div>

                    <div>
                      <p className="font-semibold">{service.name}</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 sm:max-w-[55%]">
                    <div className="flex items-center gap-2">
                      <StatusIcon status={serviceStatus} />
                      <span className={`text-sm font-semibold ${
                        serviceStatus === 'healthy'
                          ? 'text-[#B8F36B]'
                          : serviceStatus === 'checking'
                            ? 'text-gray-400'
                            : 'text-red-400'
                      }`}>
                        {serviceStatus === 'healthy'
                          ? 'Healthy'
                          : serviceStatus === 'checking'
                            ? 'Checking'
                            : 'Unhealthy'}
                      </span>
                    </div>

                    <p className="mt-1 break-words text-xs text-gray-500">
                      {loading
                        ? 'Running connectivity check...'
                        : data?.message ?? 'No health information available.'}
                    </p>

                    {service.key === 'celery_worker' &&
                      data?.workers?.length > 0 && (
                        <p className="mt-2 break-all text-xs text-gray-400">
                          Workers: {data.workers.join(', ')}
                        </p>
                      )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[#B8F36B]/15 bg-[#B8F36B]/[0.04] p-5">
          <div className="flex items-start gap-3">
            <Clock3 size={20} className="mt-0.5 text-[#B8F36B]" />
            <div>
              <h3 className="font-semibold text-[#B8F36B]">
                Health Check Information
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Health checks run when this page loads and whenever you
                press Refresh health. PostgreSQL and Redis are checked
                directly. Celery is checked by requesting a response from
                active workers. A healthy Redis broker does not necessarily
                mean a Celery worker is running.
              </p>
              {health?.checked_at && (
                <p className="mt-3 text-xs text-gray-500">
                  Last checked: {formatDate(health.checked_at)}
                </p>
              )}
            </div>
          </div>
        </section>

      </div>
    </AdminLayout>
  )
}
