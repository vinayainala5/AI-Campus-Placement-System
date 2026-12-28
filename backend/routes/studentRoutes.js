
const express = require('express')
const router = express.Router()

const Student = require('../models/Student')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const authMiddleware = require('../middleware/authMiddleware')
// Student Registration API
router.post('/register', async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            department,
            graduationYear,
            cgpa
        } = req.body

        // Check whether student already exists
        const existingStudent = await Student.findOne({ email })

        if (existingStudent) {
            return res.status(400).json({
                message: 'Email already registered!'
            })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create new student
        const newStudent = new Student({
            fullName,
            email,
            password: hashedPassword,
            department,
            graduationYear,
            cgpa
        })

        // Save student in MongoDB
        await newStudent.save()

        res.status(201).json({
            message: 'Student registered successfully!'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        })
    }
})

// Student Login API
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body

        // Find student by email
        const student = await Student.findOne({ email })

        if (!student) {
            return res.status(404).json({
                message: 'Student not found!'
            })
        }

        // Compare entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            student.password
        )

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: 'Invalid email or password!'
            })
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: student._id, email: student.email },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        res.status(200).json({
            message: 'Login successful!',
            token: token,
            student: {
                id: student._id,
                fullName: student.fullName,
                email: student.email,
                department: student.department
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        })
    }
})

// Get Logged-in Student Profile API
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        // Find student using ID from verified JWT token
        const student = await Student.findById(req.student.id)
            .select('-password')

        if (!student) {
            return res.status(404).json({
                message: 'Student not found!'
            })
        }

        // Send student details
        res.status(200).json({
            message: 'Student profile fetched successfully!',
            student: student
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch student profile',
            error: error.message
        })
    }
})

// Update Student Profile API
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const {
            fullName,
            department,
            graduationYear,
            cgpa
        } = req.body

        // Find student and update profile
        const updatedStudent = await Student.findByIdAndUpdate(
            req.student.id,
            {
                fullName,
                department,
                graduationYear,
                cgpa
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password')

        if (!updatedStudent) {
            return res.status(404).json({
                message: 'Student not found!'
            })
        }

        res.status(200).json({
            message: 'Profile updated successfully!',
            student: updatedStudent
        })

    } catch (error) {
        res.status(500).json({
            message: 'Profile update failed',
            error: error.message
        })
    }
})
// Get All Students (Admin Only)
const adminMiddleware = require('../middleware/adminMiddleware')

router.get('/all', adminMiddleware, async (req, res) => {
  try {
    const students = await Student.find()
      .select('-password')
      .sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Students fetched successfully!',
      totalStudents: students.length,
      students
    })

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch students',
      error: error.message
    })
  }
})


module.exports = router

