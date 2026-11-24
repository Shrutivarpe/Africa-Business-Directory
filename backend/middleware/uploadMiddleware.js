
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { randomUUID } = require('crypto')

// Upload folder
const uploadDirectory = path.join(__dirname, '../uploads')

// Create folder if it does not exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true })
}

// Allowed image formats
const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
]

const allowedExtensions = [
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp'
]

// File storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory)
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase()

    cb(null, randomUUID() + extension)
  }
})

// Initial file validation
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase()

  if (
    allowedExtensions.includes(extension) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    cb(null, true)
  } else {
    cb(new Error('Only JPG, PNG, GIF and WEBP images are allowed!'))
  }
}

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 11
  }
})

// Actual image content validation
const verifyImageContent = async (req, res, next) => {
  try {
    const { fileTypeFromFile } = await import('file-type')

    const uploadedFiles = Object.values(req.files || {}).flat()

    for (const file of uploadedFiles) {
      const detectedType = await fileTypeFromFile(file.path)

      if (
        !detectedType ||
        !allowedMimeTypes.includes(detectedType.mime) ||
        detectedType.mime !== file.mimetype
      ) {
        await Promise.all(
          uploadedFiles.map(uploadedFile =>
            fs.promises.unlink(uploadedFile.path).catch(() => {})
          )
        )

        return res.status(400).json({
          message: 'Invalid image content. Please upload a genuine JPG, PNG, GIF or WEBP image.'
        })
      }
    }

    next()

  } catch (error) {
    console.error('Image Validation Error:', error)

    const uploadedFiles = Object.values(req.files || {}).flat()

    await Promise.all(
      uploadedFiles.map(file =>
        fs.promises.unlink(file.path).catch(() => {})
      )
    )

    res.status(500).json({
      message: 'Error validating uploaded images'
    })
  }
}

module.exports = {
  upload,
  verifyImageContent
}
