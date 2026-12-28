
const express = require('express')
const router = express.Router()

const Application = require('../models/Application')
const Job = require('../models/Job')
const authMiddleware = require('../middleware/authMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')
// Apply for a Job
router.post('/apply/:jobId', authMiddleware, async (req, res) => {
    try {

        const jobId = req.params.jobId
        const studentId = req.student.id

        // Check whether job exists and is open
        const job = await Job.findOne({
            _id: jobId,
            status: 'Open'
        })

        if (!job) {
            return res.status(404).json({
                message: 'Job not found or application is closed!'
            })
        }

        // Check whether student already applied
        const existingApplication = await Application.findOne({
            student: studentId,
            job: jobId
        })

        if (existingApplication) {
            return res.status(400).json({
                message: 'You have already applied for this job!'
            })
        }

        // Create new application
        const newApplication = new Application({
            student: studentId,
            job: jobId
        })

        await newApplication.save()

        res.status(201).json({
            message: 'Job application submitted successfully!',
            application: newApplication
        })

    } catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'You have already applied for this job!'
            })
        }

        res.status(500).json({
            message: 'Failed to submit application',
            error: error.message
        })
    }
})

// Get Student Applications
router.get('/my-applications', authMiddleware, async (req, res) => {
    try {

        const applications = await Application.find({
            student: req.student.id
        })
        .populate('job')
        .sort({ createdAt: -1 })

        res.status(200).json({
            message: 'Applications fetched successfully!',
            applications: applications
        })

    } catch (error) {

        res.status(500).json({
            message: 'Failed to fetch applications',
            error: error.message
        })
    }
})
// Get All Applications (Admin Only)
router.get('/all', adminMiddleware, async (req, res) => {
    try {

        const applications = await Application.find()
            .populate('student', '-password')
            .populate('job')
            .sort({ createdAt: -1 })

        res.status(200).json({
            message: 'All applications fetched successfully!',
            totalApplications: applications.length,
            applications
        })

    } catch (error) {

        res.status(500).json({
            message: 'Failed to fetch applications',
            error: error.message
        })
    }
})
// Update Application Status (Admin Only)
router.put('/update-status/:applicationId', adminMiddleware, async (req, res) => {
    try {

        const applicationId = req.params.applicationId
        const { status } = req.body

        // Validate application status
        const allowedStatuses = [
            'Applied',
            'Under Review',
            'Shortlisted',
            'Rejected',
            'Selected'
        ]

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid application status!'
            })
        }

        // Find and update application
        const application = await Application.findByIdAndUpdate(
            applicationId,
            { status: status },
            { new: true, runValidators: true }
        )
        .populate('student', '-password')
        .populate('job')

        if (!application) {
            return res.status(404).json({
                message: 'Application not found!'
            })
        }

        res.status(200).json({
            message: 'Application status updated successfully!',
            application
        })

    } catch (error) {

        res.status(500).json({
            message: 'Failed to update application status',
            error: error.message
        })

    }
})
module.exports = router
