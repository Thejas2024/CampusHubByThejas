export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/$/, '')

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running.')
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = null
  }

  if (!response.ok) {
    const validationMessage = data?.errors
      ? Object.values(data.errors)[0]
      : null
    const error = new Error(
      validationMessage || data?.message || 'The request could not be completed.',
    )
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}
