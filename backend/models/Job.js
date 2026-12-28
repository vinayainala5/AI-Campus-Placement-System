
const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({

    companyName: {
        type: String,
        required: true
    },

    jobRole: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    requiredSkills: {
        type: [String],
        required: true
    },

    package: {
        type: Number,
        required: true
    },

    eligibleDepartments: {
        type: [String],
        required: true
    },

    minimumCGPA: {
        type: Number,
        required: true
    },

    graduationYear: {
        type: Number,
        required: true
    },

    lastDateToApply: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['Open', 'Closed'],
        default: 'Open'
    }

}, {
    timestamps: true
})

const Job = mongoose.model('Job', jobSchema)

module.exports = Job
