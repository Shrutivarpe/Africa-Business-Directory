
const API_BASE_URL = 'http://localhost:5001/api'

// Get saved JWT Token
const getToken = () => {
  return (
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('authToken')
  )
}

// API Request
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken()

  let response

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...options.headers,
        ...(token && {
          Authorization: `Bearer ${token}`
        })
      }
    })
  } catch (error) {
   if (error.name === 'AbortError') {
  throw new Error('Request was cancelled.', {
    cause: error
  })
}

    throw new Error(
  'Unable to connect to the server. Please check your connection or try again later.',
  { cause: error }
)
  }

  // Read Server Response Safely
  let data

  try {
    const responseText = await response.text()
    data = responseText ? JSON.parse(responseText) : {}
  } catch {
    data = {
      message: 'Invalid response received from the server.'
    }
  }

  // Handle API Errors
  if (!response.ok) {
    throw new Error(
      data.message || `Request failed. Status: ${response.status}`
    )
  }

  return data
}

export default apiRequest
