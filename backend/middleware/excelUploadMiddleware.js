
const multer = require('multer')
const path = require('path')

const storage = multer.memoryStorage()

// Validate Excel File
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase()

  if (
    extension === '.xlsx' &&
    file.mimetype ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    cb(null, true)
  } else {
    cb(new Error('Only valid Excel .xlsx files are allowed!'))
  }
}

// Excel Upload Configuration
const uploadExcel = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
})

module.exports = uploadExcel
