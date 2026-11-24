
const express = require('express')
const router = express.Router()
const db = require('../db')
const bcrypt = require('bcryptjs')
const verifyToken = require('../middleware/authMiddleware')
const authorizeRole = require('../middleware/roleMiddleware')

// Get All Users - Admin Only
router.get('/', verifyToken, authorizeRole('Admin'), async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email, role, status, created_at FROM users ORDER BY id ASC'
    )

    res.json(users)
  } catch (error) {
    console.error('Get Users Error:', error)
    res.status(500).json({ message: 'Unable to fetch users' })
  }
})

// Create New User - Admin Only
router.post('/', verifyToken, authorizeRole('Admin'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      })
    }

    if (!['Admin', 'Normal User'].includes(role)) {
      return res.status(400).json({ message: 'Invalid user role' })
    }

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email.trim()]
    )

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'Email already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await db.query(
      `INSERT INTO users (name, email, password, role, status)
       VALUES (?, ?, ?, ?, 'Active')`,
      [name.trim(), email.trim(), hashedPassword, role]
    )

    res.status(201).json({
      message: 'User created successfully',
      userId: result.insertId
    })
  } catch (error) {
    console.error('Create User Error:', error)
    res.status(500).json({ message: 'Unable to create user' })
  }
})

// Update User - Admin Only
router.put('/:id', verifyToken, authorizeRole('Admin'), async (req, res) => {
  try {
    const { name, email, role, status, password } = req.body
    const userId = Number(req.params.id)

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID' })
    }

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: 'Name and email are required'
      })
    }

    if (!['Admin', 'Normal User'].includes(role)) {
      return res.status(400).json({ message: 'Invalid user role' })
    }

    if (!['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({ message: 'Invalid user status' })
    }

    // Prevent Admin from removing their own Admin access
if (
  userId === Number(req.user.id) &&
  (role !== 'Admin' || status !== 'Active')
) {
  return res.status(400).json({
    message: 'You cannot remove your own Admin access or deactivate your account'
  })
}

// Prevent removing the last active Admin
if (role !== 'Admin' || status !== 'Active') {
  const [adminCount] = await db.query(
    `SELECT COUNT(*) AS total
     FROM users
     WHERE role = 'Admin'
     AND status = 'Active'`
  )

  const [targetUser] = await db.query(
    'SELECT role, status FROM users WHERE id = ?',
    [userId]
  )

  if (
    targetUser.length > 0 &&
    targetUser[0].role === 'Admin' &&
    targetUser[0].status === 'Active' &&
    adminCount[0].total <= 1
  ) {
    return res.status(400).json({
      message: 'At least one active Admin must remain in the system'
    })
  }
}

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email.trim(), userId]
    )

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'Email already registered'
      })
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10)

      await db.query(
        `UPDATE users
         SET name = ?, email = ?, role = ?, status = ?, password = ?
         WHERE id = ?`,
        [name.trim(), email.trim(), role, status, hashedPassword, userId]
      )
    } else {
      await db.query(
        `UPDATE users
         SET name = ?, email = ?, role = ?, status = ?
         WHERE id = ?`,
        [name.trim(), email.trim(), role, status, userId]
      )
    }

    res.json({ message: 'User updated successfully' })
  } catch (error) {
    console.error('Update User Error:', error)
    res.status(500).json({ message: 'Unable to update user' })
  }
})

// Delete User - Admin Only
router.delete('/:id', verifyToken, authorizeRole('Admin'), async (req, res) => {
  try {
    const userId = Number(req.params.id)

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID' })
    }

    if (userId === req.user.id) {
      return res.status(400).json({
        message: 'You cannot delete your own account'
      })
    }

    // Prevent deleting the last active Admin
const [targetUser] = await db.query(
  'SELECT role, status FROM users WHERE id = ?',
  [userId]
)

if (
  targetUser.length > 0 &&
  targetUser[0].role === 'Admin' &&
  targetUser[0].status === 'Active'
) {
  const [adminCount] = await db.query(
    `SELECT COUNT(*) AS total
     FROM users
     WHERE role = 'Admin'
     AND status = 'Active'`
  )

  if (adminCount[0].total <= 1) {
    return res.status(400).json({
      message: 'You cannot delete the last active Admin'
    })
  }
}

    const [result] = await db.query(
      'DELETE FROM users WHERE id = ?',
      [userId]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Delete User Error:', error)
    res.status(500).json({ message: 'Unable to delete user' })
  }
})

module.exports = router
