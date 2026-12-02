
const express = require('express')
const router = express.Router()
const ExcelJS = require('exceljs')

const db = require('../db')
const verifyToken = require('../middleware/authMiddleware')
const authorizeRole = require('../middleware/roleMiddleware')
const uploadExcel = require('../middleware/excelUploadMiddleware')

// Handle Excel Upload Errors
const handleExcelUpload = (req, res, next) => {
  uploadExcel.single('file')(req, res, (error) => {
    if (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: 'Excel file size must not exceed 10 MB.'
        })
      }

      return res.status(400).json({
        message: error.message
      })
    }

    next()
  })
}

// Clean Excel Cell Values
const cleanValue = (value) => {
  if (value === null || value === undefined) return ''

  if (typeof value === 'object' && value.text) {
    return String(value.text).trim()
  }

  return String(value).trim()
}

// Excel Import API
router.post(
  '/companies',
  verifyToken,
  authorizeRole('Admin'),
  handleExcelUpload,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Please upload an Excel .xlsx file.'
        })
      }

      // Validate Actual Excel File Content
      const workbook = new ExcelJS.Workbook()

      try {
        await workbook.xlsx.load(req.file.buffer)
      } catch {
        return res.status(400).json({
          message: 'Invalid or corrupted Excel file. Please upload a genuine .xlsx file.'
        })
      }

      // Get Companies Worksheet
      const worksheet = workbook.getWorksheet('Companies')

      if (!worksheet) {
        return res.status(400).json({
          message: 'Companies sheet not found in Excel file.'
        })
      }

      // Expected Excel Headers
      const expectedHeaders = [
        'Company Name',
        'Country',
        'City',
        'Full Address',
        'Category / Industry',
        'Subcategory',
        'Email',
        'Phone',
        'WhatsApp',
        'Website',
        'Description'
      ]

      const actualHeaders = expectedHeaders.map((_, index) =>
        cleanValue(worksheet.getRow(1).getCell(index + 1).value)
      )

      console.log('Excel Sheet:', worksheet.name)
console.log('Excel Headers:', actualHeaders)
console.log('Expected Headers:', expectedHeaders)

      const headersValid = expectedHeaders.every(
        (header, index) =>
          actualHeaders[index].toLowerCase() === header.toLowerCase()
      )

      if (!headersValid) {
        return res.status(400).json({
          message: 'Invalid Excel format. Please use the updated company import template.'
        })
      }

      let imported = 0
      let duplicates = 0
      let invalid = 0

      const processedCompanies = new Set()

      // Process Excel Rows
      for (
        let rowNumber = 2;
        rowNumber <= worksheet.rowCount;
        rowNumber++
      ) {
        const row = worksheet.getRow(rowNumber)

        const company = {
          name: cleanValue(row.getCell(1).value),
          country: cleanValue(row.getCell(2).value),
          city: cleanValue(row.getCell(3).value),
          address: cleanValue(row.getCell(4).value),
          industry: cleanValue(row.getCell(5).value),
          subcategory: cleanValue(row.getCell(6).value),
          email: cleanValue(row.getCell(7).value),
          phone: cleanValue(row.getCell(8).value),
          whatsapp: cleanValue(row.getCell(9).value),
          website: cleanValue(row.getCell(10).value),
          description: cleanValue(row.getCell(11).value)
        }

        // Required Field Validation
        if (!company.name) {
          invalid++
          continue
        }

        // Duplicate Check Within Excel File
        const key = [
          company.name,
          company.country,
          company.city,
          company.industry
        ]
          .map(value => value.trim().toLowerCase())
          .join('|')

        if (processedCompanies.has(key)) {
          duplicates++
          continue
        }

        processedCompanies.add(key)

        // Duplicate Check In Database
        const [existing] = await db.query(
          `SELECT id FROM companies
           WHERE LOWER(TRIM(company_name)) = LOWER(TRIM(?))
           AND LOWER(TRIM(COALESCE(country, ''))) = LOWER(TRIM(?))
           AND LOWER(TRIM(COALESCE(city, ''))) = LOWER(TRIM(?))
           AND LOWER(TRIM(COALESCE(industry, ''))) = LOWER(TRIM(?))
           LIMIT 1`,
          [
            company.name,
            company.country,
            company.city,
            company.industry
          ]
        )

        if (existing.length > 0) {
          duplicates++
          continue
        }

        // Insert Company Details
        await db.query(
          `INSERT INTO companies
          (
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
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            company.name,
            company.country || null,
            company.city || null,
            company.address || null,
            company.industry || null,
            company.subcategory || null,
            company.email || null,
            company.phone || null,
            company.whatsapp || null,
            company.website || null,
            company.description || null
          ]
        )

        imported++
      }

      // Import Result
      res.status(200).json({
        message: 'Excel import completed.',
        imported,
        duplicates,
        invalid
      })

    } catch (error) {
      console.error('Excel Import Error:', error)

      res.status(500).json({
        message: 'Error importing Excel file.'
      })
    }
  }
)

module.exports = router
