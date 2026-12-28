
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const Admin = require('./models/admin')

async function createAdmin() {
  try {

    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB Connected!')

    const name = process.env.ADMIN_NAME
    const email = process.env.ADMIN_EMAIL
    const password = process.env.ADMIN_PASSWORD

    if (!name || !email || !password) {
      throw new Error('Admin details are missing in .env')
    }

    const existingAdmin = await Admin.findOne({ email })

    if (existingAdmin) {
      console.log('Admin account already exists!')
      return
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      role: 'Admin'
    })

    await newAdmin.save()

    console.log('Admin account created successfully!')

  } catch (error) {

    console.log('Admin creation failed:', error.message)

  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
