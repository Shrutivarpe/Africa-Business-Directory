
const express = require('express')
const cors = require('cors')
require('dotenv').config()
const db = require('./db')
const authRoutes = require('./routes/auth')
const verifyToken = require('./middleware/authMiddleware')
const authorizeRole = require('./middleware/roleMiddleware')
const companiesRoutes = require('./routes/companies')
const excelImportRoutes = require('./routes/excelImport')
const usersRoutes = require('./routes/users')
const app = express()

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use('/uploads', express.static('uploads'))
app.use('/api/auth', authRoutes)
app.use('/api/companies', companiesRoutes)
app.use('/api/import', excelImportRoutes)
app.use('/api/users', usersRoutes)

// Protected API
app.get('/api/protected', verifyToken, (req, res) => {
  res.json({
    message: 'Access granted! JWT Token is valid.',
    user: req.user
  })
})

// Admin Only API
app.get('/api/admin-only', verifyToken, authorizeRole('Admin'), (req, res) => {
  res.json({
    message: 'Welcome Admin! You have full access.'
  })
})


// Test API
app.get('/', (req, res) => {
  res.send('Africa Business Directory Backend is Running!')
})

// Test Database Connection
console.log('Registering DB TEST route...')
app.get('/db-test', async (req, res) => {
  try {
    const connection = await db.getConnection()
    connection.release()

    res.send('MySQL Database Connected Successfully!')
  } catch (error) {
    console.error(error)
    res.status(500).send('Database Connection Failed!')
  }
})
app.get('/test', (req, res) => {
  res.send('Test Route Working!')
})

// Server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`)
})

// Global Error Handler
app.use((err, req, res, next) => {
  void next

  console.error('Global Error:', err)

  if (err instanceof require('multer').MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Image size must not exceed 5 MB.'
      })
    }

    return res.status(400).json({
      message: err.message
    })
  }

  res.status(500).json({
    message: 'Something went wrong on the server.'
  })
})