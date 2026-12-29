
const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const axios = require('axios')
const AI_SERVICE_URL = "https://ai-campus-placement-ai.onrender.com";
const fs = require('fs')
const FormData = require('form-data')

const authMiddleware = require('../middleware/authMiddleware')

// Configure where uploaded resumes are stored

const uploadDirectory = path.join(__dirname, '../uploads/resumes')

// Automatically create the folder if it does not exist
fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDirectory)
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname)

        const fileName =
            req.student.id + '-' + Date.now() + extension

        cb(null, fileName)
    }

})

// Allow only PDF and DOCX files
const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Only PDF and DOCX files are allowed!'))
    }

}

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

// Upload Resume and Analyze Using Python
router.post(
    '/upload',
    authMiddleware,
    upload.single('resume'),
    async (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                message: 'Please select a resume!'
            })
        }

        try {

            const formData = new FormData()

            formData.append(
                'file',
                fs.createReadStream(req.file.path)
            )

            const response = await axios.post(
    `${AI_SERVICE_URL}/analyze-resume`,
    formData,
    {
                    headers: formData.getHeaders()
                }
            )

            res.status(200).json({
                message: 'Resume uploaded and analyzed successfully!',
                fileName: req.file.filename,
                analysis: response.data.analysis
            })

        } catch (error) {

            console.error('Resume Analysis Error:', error.message)

            res.status(500).json({
                message: 'Resume uploaded, but AI analysis failed.'
            })

        }

    }
)

module.exports = router
