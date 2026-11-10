// ============================================================
// src/services/api.js — CENTRAL API SERVICE LAYER
// ============================================================

const getToken = () => localStorage.getItem('token')

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

const apiFetch = async (url, options = {}, signal = null) => {
  const token = getToken()
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`

  let response
  try {
    response = await fetch(fullUrl, {
      ...options,
      headers,
      signal: signal ?? options.signal ?? null,
    })
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. The server may be waking up — please try again in a moment.')
    }
    throw new Error('Connecting to backend server... If the server was asleep, please wait 15 seconds and try again.')
  }


  const text = await response.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch (err) {
    data = { message: 'Server is waking up or returned an invalid response. Please try again in 10 seconds.' }
  }

  if (!response.ok) {
    let msg = data.message || 'Something went wrong. Please try again.'
    if (
      msg.includes('prisma.') ||
      msg.includes('Transaction API error') ||
      msg.includes('Invocation:') ||
      msg.includes('Transaction not found')
    ) {
      msg = 'An unexpected server error occurred. Please try again.'
    }

    // Include status context so AuthContext can distinguish auth rejections
    // from server errors without parsing response objects.
    if (response.status === 401) {
      msg = 'Unauthorized: ' + msg
    } else if (response.status === 403) {
      msg = 'Forbidden: ' + msg
    }

    throw new Error(msg)
  }

  return data
}



// ---- AUTH API CALLS ----
export const registerAPI = (name, email, password) =>
  apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })

export const loginAPI = (email, password) =>
  apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const googleAuthAPI = (token) =>
  apiFetch('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })

export const forgotPasswordAPI = (email) =>
  apiFetch('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })

export const resetPasswordAPI = (token, newPassword) =>
  apiFetch('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  })

export const logoutAPI = () =>
  apiFetch('/api/auth/logout', { method: 'POST' })



// ---- USER API CALLS ----
export const getProfileAPI = (signal) => apiFetch('/api/users/profile', {}, signal)


export const updateProfileAPI = (profileData) =>
  apiFetch('/api/users/profile', {
    method: 'PATCH',
    body: JSON.stringify(profileData),
  })


// ---- ISSUE API CALLS ----
export const getAllIssuesAPI = (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return apiFetch(`/api/issues${query ? `?${query}` : ''}`)
}

export const getMyIssuesAPI = () => apiFetch('/api/issues/my')

export const getIssueByIdAPI = (id) => apiFetch(`/api/issues/${id}`)

export const toggleUpvoteIssueAPI = (id) =>
  apiFetch(`/api/issues/${id}/upvote`, { method: 'POST' })

export const getIssueCommentsAPI = (id) =>
  apiFetch(`/api/issues/${id}/comments`)

export const createCommentAPI = (id, content) =>
  apiFetch(`/api/issues/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })

export const deleteIssueAPI = (id) =>
  apiFetch(`/api/issues/${id}`, { method: 'DELETE' })




export const createIssueAPI = (issueData) => {

  const body =
    typeof issueData === 'string'
      ? { title: issueData, description: arguments[1], location: arguments[2] }
      : issueData

  return apiFetch('/api/issues', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

// ---- NOTIFICATION API CALLS ----
export const getNotificationsAPI = () => apiFetch('/api/notifications')

export const markNotificationReadAPI = (id) =>
  apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' })

export const markAllNotificationsReadAPI = () =>
  apiFetch('/api/notifications/read-all', { method: 'PATCH' })

export const deleteNotificationAPI = (id) =>
  apiFetch(`/api/notifications/${id}`, { method: 'DELETE' })

// ---- AI & DUPLICATE DETECTION API CALLS ----
export const classifyWasteAIAPI = (file) => {
  const formData = new FormData()
  formData.append('image', file)
  return apiFetch('/api/ai/classify-waste', {
    method: 'POST',
    body: formData,
  })
}

export const analyzeIssueAIAPI = ({ imageUrl, title, description, yoloResult }) =>
  apiFetch('/api/ai/analyze', {
    method: 'POST',
    body: JSON.stringify({ imageUrl, title, description, yoloResult }),
  })

export const checkDuplicateAIAPI = ({ latitude, longitude, category, radiusInKm }) =>
  apiFetch('/api/ai/check-duplicate', {
    method: 'POST',
    body: JSON.stringify({ latitude, longitude, category, radiusInKm }),
  })

// ---- LOCATION & REVERSE GEOCODING API CALLS ----
export const reverseGeocodeAPI = (lat, lng) =>
  apiFetch(`/api/location/reverse?lat=${lat}&lng=${lng}`)

// ---- IMAGE UPLOAD API CALLS ----
export const uploadImageAPI = (file) => {
  const formData = new FormData()
  formData.append('image', file)

  return apiFetch('/api/upload', {
    method: 'POST',
    body: formData,
  })
}

// ---- ADMIN API CALLS ----
export const getAdminIssuesAPI = (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return apiFetch(`/api/admin/issues${query ? `?${query}` : ''}`)
}

export const updateIssueStatusAPI = (id, status, comment, resolvedImageUrl, resolvedComment) =>
  apiFetch(`/api/admin/issues/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, comment, resolvedImageUrl, resolvedComment }),
  })


export const updateIssuePriorityAPI = (id, priority) =>
  apiFetch(`/api/admin/issues/${id}/priority`, {
    method: 'PATCH',
    body: JSON.stringify({ priority }),
  })

export const assignIssueAPI = (id, assignedToId) =>
  apiFetch(`/api/admin/issues/${id}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedToId }),
  })

export const getAdminAnalyticsAPI = () => apiFetch('/api/admin/analytics')
