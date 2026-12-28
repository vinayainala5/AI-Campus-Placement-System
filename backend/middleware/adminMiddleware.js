
const jwt = require('jsonwebtoken')

// Admin Authentication Middleware
const adminMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. No token provided!'
      })
    }

    const decoded = jwt.verify(
      token.replace('Bearer ', ''),
      process.env.JWT_SECRET
    )

    // Check whether the user is an Admin
    if (decoded.role !== 'Admin') {
      return res.status(403).json({
        message: 'Access denied. Admin only!'
      })
    }

    req.admin = decoded

    next()

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token!'
    })
  }
}

module.exports = adminMiddleware
