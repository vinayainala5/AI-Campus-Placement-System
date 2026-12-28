
const express = require('express')
const router = express.Router()

const Job = require('../models/Job')
const Application = require('../models/Application')
const adminMiddleware = require('../middleware/adminMiddleware')

// Get All Available Jobs API
router.get('/', async (req, res) => {
    try {
        const jobs = await Job.find({ status: 'Open' })
            .sort({ createdAt: -1 })

        res.status(200).json({
            message: 'Available jobs fetched successfully!',
            jobs: jobs
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch available jobs',
            error: error.message
        })
    }
})

// Create New Job API
router.post('/add', adminMiddleware, async (req, res) => {
    try {
        const newJob = new Job(req.body)

        await newJob.save()

        res.status(201).json({
            message: 'Job added successfully!',
            job: newJob
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add job',
            error: error.message
        })
    }
})
// Get All Jobs (Admin Only)
router.get('/all', adminMiddleware, async (req, res) => {
    try {

        const jobs = await Job.find()
            .sort({ createdAt: -1 })

        res.status(200).json({
            message: 'All jobs fetched successfully!',
            totalJobs: jobs.length,
            jobs
        })

    } catch (error) {

        res.status(500).json({
            message: 'Failed to fetch all jobs',
            error: error.message
        })

    }
})
// Update Existing Job API (Admin Only)
router.put('/update/:jobId', adminMiddleware, async (req, res) => {
    try {
        const jobId = req.params.jobId

        const updatedJob = await Job.findByIdAndUpdate(
            jobId,
            req.body,
            {
                new: true,
                runValidators: true
            }
        )

        if (!updatedJob) {
            return res.status(404).json({
                message: 'Job not found!'
            })
        }

        res.status(200).json({
            message: 'Job updated successfully!',
            job: updatedJob
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update job',
            error: error.message
        })
    }
})
// Reopen Job API (Admin Only)
router.put('/reopen/:jobId', adminMiddleware, async (req, res) => {
    try {
        const jobId = req.params.jobId

        const reopenedJob = await Job.findByIdAndUpdate(
            jobId,
            { status: 'Open' },
            {
                new: true,
                runValidators: true
            }
        )

        if (!reopenedJob) {
            return res.status(404).json({
                message: 'Job not found!'
            })
        }

        res.status(200).json({
            message: 'Job reopened successfully!',
            job: reopenedJob
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to reopen job',
            error: error.message
        })
    }
})
// Close Job API (Admin Only)
router.put('/close/:jobId', adminMiddleware, async (req, res) => {
    try {
        const jobId = req.params.jobId

        const closedJob = await Job.findByIdAndUpdate(
            jobId,
            { status: 'Closed' },
            {
                new: true,
                runValidators: true
            }
        )

        if (!closedJob) {
            return res.status(404).json({
                message: 'Job not found!'
            })
        }

        res.status(200).json({
            message: 'Job closed successfully!',
            job: closedJob
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to close job',
            error: error.message
        })
    }
})
// Delete Job API (Admin Only)
router.delete('/delete/:jobId', adminMiddleware, async (req, res) => {
    try {
        const jobId = req.params.jobId
        const existingApplications = await Application.countDocuments({
          job: jobId
        })

        if (existingApplications > 0) {
            return res.status(409).json({
                message: 'This job has student applications and cannot be deleted. Close the job instead.'
            })
        }
        const deletedJob = await Job.findByIdAndDelete(jobId)

        if (!deletedJob) {
            return res.status(404).json({
                message: 'Job not found!'
            })
        }

        res.status(200).json({
            message: 'Job deleted successfully!',
            job: deletedJob
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete job',
            error: error.message
        })
    }
})
module.exports = router
