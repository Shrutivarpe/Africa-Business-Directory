
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login({ setLoggedInUser }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()

    if (loading) return

    if (!email.trim() || !password) {
      setError('Please enter email and password.')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        'http://localhost:5001/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      )

      let data

      try {
        const responseText = await response.text()
        data = responseText ? JSON.parse(responseText) : {}
      } catch {
        throw new Error('Invalid response received from the server.')
      }

      if (!response.ok) {
        throw new Error(
          data.message || 'Invalid email or password.'
        )
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid login response from server.')
      }

      const userSession = {
        ...data.user
      }

      // Save JWT Token
      if (rememberMe) {
        localStorage.setItem('authToken', data.token)
        localStorage.setItem(
          'rememberedUser',
          JSON.stringify(userSession)
        )

        sessionStorage.removeItem('authToken')
        sessionStorage.removeItem('loggedInUser')
      } else {
        sessionStorage.setItem('authToken', data.token)
        sessionStorage.setItem(
          'loggedInUser',
          JSON.stringify(userSession)
        )

        localStorage.removeItem('authToken')
        localStorage.removeItem('rememberedUser')
      }

      setLoggedInUser(userSession)
      navigate('/')

    } catch (error) {
      console.error('Login Error:', error)

      if (error instanceof TypeError) {
        setError(
          'Unable to connect to the server. Please check your connection and try again.'
        )
      } else {
        setError(error.message || 'Login failed. Please try again.')
      }

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-brand">
          <h1>AFRICA</h1>
          <h2>BUSINESS DIRECTORY</h2>
          <p>Connecting Businesses Across Africa</p>
        </div>

        <div className="login-heading">
          <h2>Welcome Back!</h2>
          <p>Please login to your account</p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="login-input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
            />
          </div>

          <div className="login-input-group">
            <label>Password</label>

            <div className="login-password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div className="login-options">
            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember Me
            </label>

            <button
              type="button"
              className="forgot-password-btn"
              onClick={() => alert('Please contact your administrator to reset your password.')}
            >
              Forgot Password?
            </button>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-submit-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <div className="login-footer">
          <p>Secure Business Directory Platform</p>
        </div>

      </div>
    </div>
  )
}

export default Login
