
const express = require('express')
const router = express.Router()
const db = require('../db')
const verifyToken = require('../middleware/authMiddleware')
const authorizeRole = require('../middleware/roleMiddleware')
const {
  upload,
  verifyImageContent
} = require('../middleware/uploadMiddleware')


// Handle Company Image Upload Errors
const handleCompanyUpload = (req, res, next) => {
  upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'photos', maxCount: 10 }
  ])(req, res, (error) => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: 'Image size must not exceed 5 MB.'
        })
      }

      return res.status(400).json({
        message: error.message
      })
    }

    next()
  })
}

// Validate Email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Validate Website URL
const isValidWebsite = (website) => {
  try {
    const websiteUrl = new URL(website)

    return (
      websiteUrl.protocol === 'http:' ||
      websiteUrl.protocol === 'https:'
    )
  } catch {
    return false
  }
}

// Validate International Phone Number
const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[0-9]{7,15}$/
  return phoneRegex.test(phone)
}

// Get All Companies
router.get('/', verifyToken, async (req, res) => {
  try {
    const [companies] = await db.query(
      'SELECT * FROM companies ORDER BY id DESC'
    )

    for (const company of companies) {
      const [photos] = await db.query(
        'SELECT * FROM company_photos WHERE company_id = ?',
        [company.id]
      )

      company.photos = photos
    }

    res.status(200).json(companies)

  } catch (error) {
    console.error('Get Companies Error:', error)

    res.status(500).json({
      message: 'Error fetching companies'
    })
  }
})


// Add New Company
router.post(
  '/',
  verifyToken,
  authorizeRole('Admin'),
  handleCompanyUpload,
  verifyImageContent,
  async (req, res) => {
    try {
      const {
        company_name,
        country,
        city,
        address,
        industry,
        subcategory,
        email,
        phone,
        whatsapp,
        website,
        description
      } = req.body

      if (!company_name) {
        return res.status(400).json({
          message: 'Company name is required'
        })
      }

      // Validate Email
      const cleanEmail = email?.trim() || ''

      if (cleanEmail && !isValidEmail(cleanEmail)) {
        return res.status(400).json({
          message: 'Please enter a valid email address'
        })
      }

      // Validate Phone Number
      const cleanPhone = phone?.trim() || ''

      if (cleanPhone && !isValidPhone(cleanPhone)) {
        return res.status(400).json({
          message: 'Please enter a valid phone number with country code (7-15 digits)'
        })
      }

      // Validate WhatsApp Number
      const cleanWhatsapp = whatsapp?.trim() || ''

      if (cleanWhatsapp && !isValidPhone(cleanWhatsapp)) {
        return res.status(400).json({
          message: 'Please enter a valid WhatsApp number with country code (7-15 digits)'
        })
      }

      // Validate Website URL
      const cleanWebsite = website?.trim() || ''

      if (cleanWebsite && !isValidWebsite(cleanWebsite)) {
        return res.status(400).json({
          message: 'Please enter a valid website URL (https://example.com)'
        })
      }

      const logo_url = req.files?.logo?.[0]
        ? `/uploads/${req.files.logo[0].filename}`
        : null

      const [result] = await db.query(
        `INSERT INTO companies
        (company_name, country, city, address, industry, subcategory, email, phone, whatsapp, website, description, logo_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          company_name,
          country,
          city,
          address,
          industry,
          subcategory?.trim() || null,
          cleanEmail || null,
          cleanPhone || null,
          cleanWhatsapp || null,
          cleanWebsite || null,
          description,
          logo_url
        ]
      )

      const companyId = result.insertId

      const photos = req.files?.photos || []

      for (const photo of photos) {
        await db.query(
          'INSERT INTO company_photos (company_id, photo_url) VALUES (?, ?)',
          [companyId, `/uploads/${photo.filename}`]
        )
      }

      res.status(201).json({
        message: 'Company added successfully',
        companyId
      })

    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          message: 'This company already exists in this country, city and category.'
        })
      }

      console.error('Add Company Error:', error)

      res.status(500).json({
        message: 'Error adding company'
      })
    }
  }
)


 // Update Company
router.put(
  '/:id',
  verifyToken,
  authorizeRole('Admin'),
  handleCompanyUpload,
  verifyImageContent,
  async (req, res) => {
    try {
      const { id } = req.params

      const companyId = Number(id)

      if (!Number.isInteger(companyId) || companyId <= 0) {
        return res.status(400).json({
          message: 'Invalid company ID'
        })
      }

      const {
        company_name,
        country,
        city,
        address,
        industry,
        subcategory,
        email,
        phone,
        whatsapp,
        website,
        description
      } = req.body

      // Validate Email
      const cleanEmail = email?.trim() || ''

      if (cleanEmail && !isValidEmail(cleanEmail)) {
        return res.status(400).json({
          message: 'Please enter a valid email address'
        })
      }

      // Validate Phone Number
      const cleanPhone = phone?.trim() || ''

      if (cleanPhone && !isValidPhone(cleanPhone)) {
        return res.status(400).json({
          message: 'Please enter a valid phone number with country code (7-15 digits)'
        })
      }

      // Validate WhatsApp Number
      const cleanWhatsapp = whatsapp?.trim() || ''

      if (cleanWhatsapp && !isValidPhone(cleanWhatsapp)) {
        return res.status(400).json({
          message: 'Please enter a valid WhatsApp number with country code (7-15 digits)'
        })
      }

      // Validate Website URL
      const cleanWebsite = website?.trim() || ''

      if (cleanWebsite && !isValidWebsite(cleanWebsite)) {
        return res.status(400).json({
          message: 'Please enter a valid website URL (https://example.com)'
        })
      }

      const logo_url = req.files?.logo?.[0]
        ? `/uploads/${req.files.logo[0].filename}`
        : null

      const [result] = await db.query(
        `UPDATE companies SET
        company_name = ?, country = ?, city = ?, address = ?,
        industry = ?, subcategory = ?, email = ?, phone = ?, whatsapp = ?, website = ?,
        description = ?, logo_url = COALESCE(?, logo_url)
        WHERE id = ?`,
        [
          company_name,
          country,
          city,
          address,
          industry,
          subcategory?.trim() || null,
          cleanEmail || null,
          cleanPhone || null,
          cleanWhatsapp || null,
          cleanWebsite || null,
          description,
          logo_url,
          companyId
        ]
      )

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Company not found'
        })
      }

      const photos = req.files?.photos || []

      for (const photo of photos) {
        await db.query(
          'INSERT INTO company_photos (company_id, photo_url) VALUES (?, ?)',
          [companyId, `/uploads/${photo.filename}`]
        )
      }

      res.json({
        message: 'Company updated successfully'
      })

    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          message: 'This company already exists in this country, city and category.'
        })
      }

      console.error('Update Company Error:', error)

      res.status(500).json({
        message: 'Error updating company'
      })
    }
  }
)

// Delete Company
router.delete(
  '/:id',
  verifyToken,
  authorizeRole('Admin'),
  async (req, res) => {
    try {
      const { id } = req.params

      const companyId = Number(id)

      if (!Number.isInteger(companyId) || companyId <= 0) {
        return res.status(400).json({
          message: 'Invalid company ID'
        })
      }

      const [result] = await db.query(
        'DELETE FROM companies WHERE id = ?',
        [companyId]
      )

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Company not found'
        })
      }

      res.json({
        message: 'Company deleted successfully'
      })

    } catch (error) {
      console.error('Delete Company Error:', error)

      res.status(500).json({
        message: 'Error deleting company'
      })
    }
  }
)

module.exports = router
