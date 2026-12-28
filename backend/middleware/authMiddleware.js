
const jwt = require('jsonwebtoken')

// Authentication Middleware
const authMiddleware = (req, res, next) => {
    try {
        // Get token from request headers
        const token = req.headers.authorization

        if (!token) {
            return res.status(401).json({
                message: 'Access denied. No token provided!'
            })
        }

        // Verify JWT token
        const decoded = jwt.verify(
            token.replace('Bearer ', ''),
            process.env.JWT_SECRET
        )

        // Store student information in request
        req.student = decoded

        // Move to the next function
        next()

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token!'
        })
    }
}

module.exports = authMiddleware
