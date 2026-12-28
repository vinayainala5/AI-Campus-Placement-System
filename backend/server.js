
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const studentRoutes = require('./routes/studentRoutes')
const jobRoutes = require('./routes/jobRoutes')
const applicationRoutes = require('./routes/applicationRoutes')
const resumeRoutes = require('./routes/resumeRoutes')
const adminRoutes = require('./routes/adminRoutes')
const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// API Routes
app.use('/api/students', studentRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/resumes', resumeRoutes)
app.use('/api/admin', adminRoutes)
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully!')
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message)
    })

// Test route
app.get('/', (req, res) => {
    res.send('Campus Placement Backend is Running!')
})

// Server port
const PORT = process.env.PORT || 5000

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})

