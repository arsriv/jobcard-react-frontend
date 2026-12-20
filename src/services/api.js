import axios from 'axios'

// Public credential errors stay on their own forms. Only retry protected requests.

const API_URL = import.meta.env?.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_URL,
  timeout: 100000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const isPublicAuth = (url) =>
  /^\/auth\/((admin\/|officer\/)?login|signup|refresh-token|forgot-password|verify-otp|reset-password)(\?|$)/.test(
    url,
  )

api.interceptors.request.use(
  (config) => {
    if (isPublicAuth(config.url)) return config
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.sessionUser = localStorage.getItem('user')
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Share a refresh across a dashboard load. Do not replay a request after logout or an account switch.
let refreshInFlight
function expire() {
  for (const k of ['accessToken', 'refreshToken', 'user']) localStorage.removeItem(k)
  window.location.replace('/login?expired=1')
}
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const req = error.config
    if (error.response?.status !== 401 || !req || isPublicAuth(req.url) || req.url === '/demo/session')
      throw error
    const sent = req.headers.Authorization
    if (!sent) throw error
    const refreshToken = localStorage.getItem('refreshToken')
    if (req._retry || !refreshToken) {
      if (sent === 'Bearer ' + localStorage.getItem('accessToken')) expire()
      throw error
    }
    req._retry = true
    if (sent !== 'Bearer ' + localStorage.getItem('accessToken')) {
      if (req.sessionUser !== localStorage.getItem('user')) throw error
      return api(req)
    }
    if (!refreshInFlight || refreshInFlight.key !== refreshToken) {
      const task = axios
        .post(API_URL + '/auth/refresh-token', { refreshToken }, { timeout: 100000 })
        .then(({ data }) => {
          if (localStorage.getItem('refreshToken') !== refreshToken) throw new Error('Account changed')
          localStorage.setItem('accessToken', data.data.accessToken)
          localStorage.setItem('refreshToken', data.data.refreshToken)
        })
        .catch((e) => {
          if (
            [400, 401, 403].includes(e.response?.status) &&
            localStorage.getItem('refreshToken') === refreshToken
          )
            expire()
          throw e
        })
        .finally(() => {
          if (refreshInFlight?.task === task) refreshInFlight = null
        })
      refreshInFlight = { key: refreshToken, task }
    }
    await refreshInFlight.task
    if (req.sessionUser !== localStorage.getItem('user')) throw error
    return api(req)
  },
)

// Auth API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  adminLogin: (data) => api.post('/auth/admin/login', data),
  adminSignup: (data, key) =>
    api.post('/auth/admin/signup', data, key ? { headers: { 'X-Admin-Signup-Key': key } } : {}),
  officerLogin: (data) => api.post('/auth/officer/login', data),
  officerSignup: ({ empId, email, ...data }, key) =>
    api.post(
      '/auth/officer/signup',
      { ...data, id: empId, emailId: email },
      key ? { headers: { 'X-Officer-Signup-Key': key } } : {},
    ),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
  forgotPassword: (email, role) => api.post(`/auth/forgot-password?role=${role}`, { email }),
  verifyOtp: (email, otp, role) => api.post(`/auth/verify-otp?role=${role}`, { email, otp }),
  resetPassword: (data, role) => api.post(`/auth/reset-password?role=${role}`, data),
}

// User API
export const demoAPI = {
  submitJob: (data) => api.post('/demo/jobs', data),
  getJobs: (signal) => api.get('/demo/jobs', { signal }),
  getJob: (id) => api.get('/demo/jobs/' + encodeURIComponent(id)),
}
export const userAPI = {
  submitJob: (data) => api.post('/user/jobs', data),
  getJobs: (signal) => api.get('/user/jobs', { signal }),
  getJob: (jobId) => api.get(`/user/jobs/${encodeURIComponent(jobId)}`),
}

// Officer API
export const officerAPI = {
  getJobs: (signal) => api.get('/officer/jobs', { signal }),
  getJob: (jobId) => api.get(`/officer/jobs/${encodeURIComponent(jobId)}`),
  updateJob: (jobId, data) => api.put(`/officer/jobs/${encodeURIComponent(jobId)}`, data),
}

// Admin API
export const adminAPI = {
  getStats: (signal) => api.get('/admin/stats', { signal }),
  getAllJobs: (signal) => api.get('/admin/jobs', { signal }),
  getJob: (jobId) => api.get(`/admin/jobs/${encodeURIComponent(jobId)}`),
  createJob: (data) => api.post('/admin/jobs', data),
  updateJob: (jobId, data) => api.put(`/admin/jobs/${encodeURIComponent(jobId)}`, data),
  deleteJob: (jobId) => api.delete(`/admin/jobs/${encodeURIComponent(jobId)}`),
  getUsers: (signal) => api.get('/admin/users', { signal }),
  updateUser: (empId, data) => api.put(`/admin/users/${encodeURIComponent(empId)}`, data),
  deleteUser: (empId) => api.delete(`/admin/users/${encodeURIComponent(empId)}`),
  getOfficers: (signal) => api.get('/admin/officers', { signal }),
  createOfficer: (data) => api.post('/admin/officers', data),
  updateOfficer: (id, data) => api.put(`/admin/officers/${encodeURIComponent(id)}`, data),
  deleteOfficer: (id) => api.delete(`/admin/officers/${encodeURIComponent(id)}`),
}

export default api
