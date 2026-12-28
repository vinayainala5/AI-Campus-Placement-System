
const express = require('express')
const router = express.Router()

const Admin = require('../models/admin')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Admin Login API
router.post('/login', async (req, res) => {
  try {

    const { email, password } = req.body

    // Find admin by email
    const admin = await Admin.findOne({ email })

    if (!admin) {
      return res.status(404).json({
        message: 'Admin not found!'
      })
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      admin.password
    )

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: 'Invalid email or password!'
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: 'Admin'
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.status(200).json({
      message: 'Admin login successful!',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    })

  } catch (error) {

    res.status(500).json({
      message: 'Admin login failed',
      error: error.message
    })

  }
})

module.exports = router
