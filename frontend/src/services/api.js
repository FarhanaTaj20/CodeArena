
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Read the CSRF cookie for protected POST, PUT, PATCH and DELETE requests.
function getCookie(name) {
  const cookies = document.cookie.split(';')

  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split('=')

    if (key === name) {
      return decodeURIComponent(value.join('='))
    }
  }

  return null
}

api.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase()

  const unsafeMethods = ['post', 'put', 'patch', 'delete']

  if (unsafeMethods.includes(method)) {
    const csrfToken = getCookie('codearena_csrf')

    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken
    }
  }

  return config
})

export default api
