
import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

export default function AuthCallback() {
  const { refreshUser } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    let active = true

    async function completeAuthentication() {
      if (searchParams.get('success') !== 'true') {
        toast.error('Google authentication failed. Please try again.')
        navigate('/login', { replace: true })
        return
      }

      const user = await refreshUser()

      if (!active) return

      if (!user) {
        toast.error('Unable to restore your session. Please log in again.')
        navigate('/login', { replace: true })
        return
      }

      if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true })
      } else if (user.role === 'STUDENT') {
        navigate('/dashboard', { replace: true })
      } else {
        navigate('/login', { replace: true })
      }
    }

    completeAuthentication()

    return () => {
      active = false
    }
  }, [navigate, refreshUser, searchParams])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#05090D]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#B8F36B]/20 border-t-[#B8F36B]" />
        <h2 className="mt-5 text-lg font-semibold text-white">
          Completing authentication
        </h2>
        <p className="mt-2 text-sm text-white/50">
          Please wait while we prepare your CodeArena account.
        </p>
      </div>
    </div>
  )
}
