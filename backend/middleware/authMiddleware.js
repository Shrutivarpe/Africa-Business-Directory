
const jwt = require('jsonwebtoken')
const db = require('../db')

// Verify JWT Token
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Access denied. No token provided.'
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Check current user from database
    const [users] = await db.query(
      'SELECT id, name, email, role, status FROM users WHERE id = ?',
      [decoded.id]
    )

    if (users.length === 0) {
      return res.status(401).json({
        message: 'User account not found'
      })
    }

    const user = users[0]

    // Block inactive users
    if (user.status !== 'Active') {
      return res.status(403).json({
        message: 'Your account is inactive'
      })
    }

    // Use latest role and status
    req.user = user

    next()

  } catch {
    return res.status(401).json({
      message: 'Invalid or expired token'
    })
  }
}

module.exports = verifyToken
