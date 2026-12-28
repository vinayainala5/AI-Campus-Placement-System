import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { useState } from 'react'
import * as XLSX from 'xlsx'
import './App.css'

function App() {
  const [role, setRole] = useState('Student')
  const [page, setPage] = useState('login')
  const [dashboardPage, setDashboardPage] = useState('Dashboard')
  const [studentProfile, setStudentProfile] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  // Admin Dashboard State
  const [adminStudents, setAdminStudents] = useState([])
  const [studentSearch, setStudentSearch] = useState('')
  const [studentDepartmentFilter, setStudentDepartmentFilter] = useState('All')
  const [adminJobs, setAdminJobs] = useState([])
  const [jobSearch, setJobSearch] = useState('')
  const [jobStatusFilter, setJobStatusFilter] = useState('All')
  const [adminApplications, setAdminApplications] = useState([])
  const [applicationSearch, setApplicationSearch] = useState('')
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('All')
  const [showAddJobForm, setShowAddJobForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  // Application Status Chart Data
  const applicationStatusData = [
  {
    name: 'Applied',
    value: adminApplications.filter(app => app.status === 'Applied').length
  },
  {
    name: 'Under Review',
    value: adminApplications.filter(app => app.status === 'Under Review').length
  },
  {
    name: 'Shortlisted',
    value: adminApplications.filter(app => app.status === 'Shortlisted').length
  },
  {
    name: 'Rejected',
    value: adminApplications.filter(app => app.status === 'Rejected').length
  },
  {
    name: 'Selected',
    value: adminApplications.filter(app => app.status === 'Selected').length
  }
].filter(item => item.value > 0)
// Job Posting Statistics Chart Data
const jobStatusData = [
  {
    name: 'Total Jobs',
    value: adminJobs.length
  },
  {
    name: 'Open Jobs',
    value: adminJobs.filter(job => job.status === 'Open').length
  },
  {
    name: 'Closed Jobs',
    value: adminJobs.filter(job => job.status === 'Closed').length
  }
]
// Student Department Statistics Chart Data
const departmentData = [
  {
    name: 'CSE',
    value: adminStudents.filter(student => student.department === 'CSE').length
  },
  {
    name: 'ECE',
    value: adminStudents.filter(student => student.department === 'ECE').length
  },
  {
    name: 'EEE',
    value: adminStudents.filter(student => student.department === 'EEE').length
  },
  {
    name: 'MECH',
    value: adminStudents.filter(student => student.department === 'MECH').length
  },
  {
    name: 'CIVIL',
    value: adminStudents.filter(student => student.department === 'CIVIL').length
  }
]
const APPLICATION_COLORS = {
  Applied: '#3b82f6',
  'Under Review': '#f59e0b',
  Shortlisted: '#16a34a',
  Selected: '#8b5cf6',
  Rejected: '#dc2626'
}
  // Chart Colors
  const COLORS = [
    '#3b82f6',
    '#f59e0b',
    '#8b5cf6',
    '#ef4444',
    '#22c55e'
  ]
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [skillGapResult, setSkillGapResult] = useState(null)
  const [resumeAnalysis, setResumeAnalysis] = useState(
  () => JSON.parse(localStorage.getItem('resumeAnalysis')) || null
)

const [jobMatchResult, setJobMatchResult] = useState(
  () => JSON.parse(localStorage.getItem('jobMatchResult')) || null
)

const [recommendedJobs, setRecommendedJobs] = useState(
  () => JSON.parse(localStorage.getItem('recommendedJobs')) || null
)

const [placementPrediction, setPlacementPrediction] = useState(
  () => JSON.parse(localStorage.getItem('placementPrediction')) || null
)
// Placement Progress Chart Data
const placementProgressData = [
  {
    name: 'Job Match',
    value: recommendedJobs && recommendedJobs.length > 0
      ? Math.max(...recommendedJobs.map(job => job.matchPercentage))
      : 0
  },
  {
    name: 'Placement Readiness',
    value: placementPrediction
      ? placementPrediction.readiness_score
      : 0
  }
].filter(item => item.value > 0)

  // Student Registration Function
  async function handleRegister(e) {
    e.preventDefault()

    const form = e.target

    const password = form.password.value
    const confirmPassword = form.confirmPassword.value

    if (password !== confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    const studentData = {
      fullName: form.fullName.value,
      email: form.email.value,
      password: password,
      department: form.department.value,
      graduationYear: Number(form.graduationYear.value),
      cgpa: Number(form.cgpa.value)
    }

    try {
      const response = await fetch(
        'http://localhost:5000/api/students/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(studentData)
        }
      )

      const data = await response.json()

      if (response.ok) {
        alert(data.message)
        form.reset()
        setPage('login')
      } else {
        alert(data.message || 'Registration failed!')
      }

    } catch (error) {
      console.error('Registration Error:', error)
      alert('Unable to connect to the server!')
    }
  }

  
  // Student and Admin Login Function
  async function handleLogin(e) {
    e.preventDefault()

    const form = e.target

    const loginData = {
      email: form.email.value,
      password: form.password.value
    }

    // Select API based on the chosen role
    const loginURL = role === 'Admin'
      ? 'http://localhost:5000/api/admin/login'
      : 'http://localhost:5000/api/students/login'

    try {
      const response = await fetch(loginURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      })

      const data = await response.json()

      if (response.ok) {
  alert(data.message)

  // Save login information
  localStorage.setItem('token', data.token)
  localStorage.setItem('loggedInRole', role)

  if (role === 'Admin') {
    localStorage.setItem(
      'admin',
      JSON.stringify(data.admin)
    )
    localStorage.removeItem('student')
  } else {
    localStorage.setItem(
      'student',
      JSON.stringify(data.student)
    )
    localStorage.removeItem('admin')
  }

  form.reset()
  setPage('dashboard')

  // Automatically load dashboard data after login
  if (role === 'Student') {
    await handleDashboard()
  } else if (role === 'Admin') {
    await handleAdminDashboard()
  }

} else {
  alert(data.message || 'Login failed!')
}

    } catch (error) {
      console.error('Login Error:', error)
      alert('Unable to connect to the server!')
    }
  }


  // Fetch Student Profile
  async function handleViewProfile() {
    setDashboardPage('My Profile')
    setIsEditing(false)
    setStudentProfile(null)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:5000/api/students/profile',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setStudentProfile(data.student)
      } else {
        alert(data.message || 'Unable to fetch profile!')
      }

    } catch (error) {
      console.error('Profile Error:', error)
      alert('Unable to connect to the server!')
    }
  }

  // Fetch Available Jobs
  async function handleViewAvailableJobs() {
    setDashboardPage('Available Jobs')
    setJobs([])

    try {
      const response = await fetch(
        'http://localhost:5000/api/jobs'
      )

      const data = await response.json()

      if (response.ok) {
        setJobs(data.jobs)
      } else {
        alert(data.message || 'Unable to fetch jobs!')
      }

    } catch (error) {
      console.error('Jobs Error:', error)
      alert('Unable to connect to the server!')
    }
  }
// Admin: Add New Job
async function handleAddJob(e) {
  e.preventDefault()

  const form = e.target

  const jobData = {
    companyName: form.companyName.value,
    jobRole: form.jobRole.value,
    description: form.description.value,
    requiredSkills: form.requiredSkills.value
      .split(',')
      .map(skill => skill.trim()),
    package: Number(form.package.value),
    eligibleDepartments: form.eligibleDepartments.value
      .split(',')
      .map(department => department.trim()),
    minimumCGPA: Number(form.minimumCGPA.value),
    graduationYear: Number(form.graduationYear.value),
    lastDateToApply: form.lastDateToApply.value
  }

  try {
    const token = localStorage.getItem('token')

    const response = await fetch(
      'http://localhost:5000/api/jobs/add',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Job added successfully!')

      form.reset()
      setShowAddJobForm(false)

      await handleViewJobs()

    } else {
      alert(data.message || 'Failed to add job!')
    }

  } catch (error) {
    console.error('Add Job Error:', error)
    alert('Unable to connect to the server!')
  }
}
// Admin: Update Existing Job
async function handleUpdateJob(e) {
  e.preventDefault()

  const form = e.target

  const jobData = {
    companyName: form.companyName.value,
    jobRole: form.jobRole.value,
    description: form.description.value,
    requiredSkills: form.requiredSkills.value
      .split(',')
      .map(skill => skill.trim()),
    package: Number(form.package.value),
    eligibleDepartments: form.eligibleDepartments.value
      .split(',')
      .map(department => department.trim()),
    minimumCGPA: Number(form.minimumCGPA.value),
    graduationYear: Number(form.graduationYear.value),
    lastDateToApply: form.lastDateToApply.value
  }

  try {
    const token = localStorage.getItem('token')

    const response = await fetch(
      `http://localhost:5000/api/jobs/update/${editingJob._id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Job updated successfully!')

      setEditingJob(null)

      await handleViewJobs()

    } else {
      alert(data.message || 'Failed to update job!')
    }

  } catch (error) {
    console.error('Update Job Error:', error)
    alert('Unable to connect to the server!')
  }
}
// Admin: Close Existing Job
async function handleCloseJob(jobId) {
  const confirmClose = window.confirm(
    'Are you sure you want to close this job?'
  )

  if (!confirmClose) return

  try {
    const token = localStorage.getItem('token')

    const response = await fetch(
      `http://localhost:5000/api/jobs/close/${jobId}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Job closed successfully!')
      await handleViewJobs()
    } else {
      alert(data.message || 'Failed to close job!')
    }

  } catch (error) {
    console.error('Close Job Error:', error)
    alert('Unable to connect to the server!')
  }
}
// Admin: Reopen Existing Job
async function handleReopenJob(jobId) {
  const confirmReopen = window.confirm(
    'Are you sure you want to reopen this job?'
  )

  if (!confirmReopen) return

  try {
    const token = localStorage.getItem('token')

    const response = await fetch(
      `http://localhost:5000/api/jobs/reopen/${jobId}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Job reopened successfully!')
      await handleViewJobs()
    } else {
      alert(data.message || 'Failed to reopen job!')
    }

  } catch (error) {
    console.error('Reopen Job Error:', error)
    alert('Unable to connect to the server!')
  }
}
// Admin: Delete Existing Job
async function handleDeleteJob(jobId) {

  const confirmDelete = window.confirm(
    'Are you sure you want to delete this job?'
  )

  if (!confirmDelete) {
    return
  }

  try {
    const token = localStorage.getItem('token')

    const response = await fetch(
      `http://localhost:5000/api/jobs/delete/${jobId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert('Job deleted successfully!')

      setEditingJob(null)

      await handleViewJobs()

    } else {
      alert(data.message || 'Failed to delete job!')
    }

  } catch (error) {
    console.error('Delete Job Error:', error)
    alert('Unable to connect to the server!')
  }
}
  // Apply for a Job
  async function handleApplyJob(jobId) {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `http://localhost:5000/api/applications/apply/${jobId}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        alert(data.message)
      } else {
        alert(data.message || 'Application failed!')
      }

    } catch (error) {
      console.error('Apply Job Error:', error)
      alert('Unable to connect to the server!')
    }
  }

  // Fetch My Applications
  async function handleViewApplications() {
  setDashboardPage('My Applications')

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:5000/api/applications/my-applications',
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (response.ok) {
        setApplications(data.applications)
      } else {
        alert(data.message || 'Unable to fetch applications!')
      }

    } catch (error) {
      console.error('Applications Error:', error)
      alert('Unable to connect to the server!')
    }
  }
  // Admin: View All Registered Students
async function handleViewStudents() {

  setDashboardPage('Manage Students')

  try {

    const token = localStorage.getItem('token')

    const response = await fetch(
      'http://localhost:5000/api/students/all',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {

      setAdminStudents(data.students)

      console.log('Registered Students:', data.students)

    } else {

      alert(data.message || 'Unable to fetch students!')

    }

  } catch (error) {

    console.error('View Students Error:', error)

    alert('Unable to connect to the server!')

  }

}
// Export Student Data to Excel
function handleExportStudents() {

  const excelData = adminStudents.map((student) => ({
    'Full Name': student.fullName,
    'Email': student.email,
    'Department': student.department,
    'Graduation Year': student.graduationYear,
    'CGPA': student.cgpa
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Registered Students'
  )

  XLSX.writeFile(workbook, 'Registered_Students.xlsx')

}
// Admin: View All Jobs
async function handleViewJobs() {

  setDashboardPage('Manage Jobs')

  try {

    const token = localStorage.getItem('token')

    const response = await fetch(
      'http://localhost:5000/api/jobs/all',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {

      setAdminJobs(data.jobs)

      console.log('All Jobs:', data.jobs)

    } else {

      alert(data.message || 'Unable to fetch jobs!')

    }

  } catch (error) {

    console.error('View Jobs Error:', error)

    alert('Unable to connect to the server!')

  }

}
// Export Job Postings to Excel
function handleExportJobs() {

  const excelData = adminJobs.map((job) => ({
    'Company Name': job.companyName,
    'Job Role': job.jobRole,
    'Package (LPA)': job.package,
    'Eligible Departments': job.eligibleDepartments.join(', '),
    'Required Skills': job.requiredSkills.join(', '),
    'Minimum CGPA': job.minimumCGPA,
    'Graduation Year': job.graduationYear,
    'Application Deadline': job.lastDateToApply
      ? new Date(job.lastDateToApply).toLocaleDateString()
      : '',
    'Job Status': job.status
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Job Postings'
  )

  XLSX.writeFile(workbook, 'Job_Postings.xlsx')

}
// Admin: Select Job for Editing
function handleEditJob(job) {
  setEditingJob(job)
  setShowAddJobForm(false)
}
// Admin: View All Applications
async function handleAdminViewApplications() {

  setDashboardPage('Manage Applications')

  try {

    const token = localStorage.getItem('token')

    const response = await fetch(
      'http://localhost:5000/api/applications/all',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {

      setAdminApplications(data.applications)

    } else {

      alert(data.message || 'Failed to fetch applications!')

    }

  } catch (error) {

    console.error('Admin Applications Error:', error)

    alert('Unable to fetch applications!')

  }

}
// Export Application Data to Excel
function handleExportApplications() {

  const excelData = adminApplications.map((application) => ({
    'Student Name': application.student?.fullName || '',
    'Email': application.student?.email || '',
    'Company': application.job?.companyName || '',
    'Job Role': application.job?.jobRole || '',
    'Package (LPA)': application.job?.package || '',
    'Application Status': application.status,
    'Applied Date': application.createdAt
      ? new Date(application.createdAt).toLocaleDateString()
      : ''
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Applications'
  )

  XLSX.writeFile(workbook, 'Student_Applications.xlsx')

}
// Admin: Load Dashboard Statistics
async function handleAdminDashboard() {

  setDashboardPage('Dashboard')

  try {

    const token = localStorage.getItem('token')

    // Load all applications
    const response = await fetch(
      'http://localhost:5000/api/applications/all',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (response.ok) {

      setAdminApplications(data.applications)

      // Load all job postings
      const jobResponse = await fetch(
        'http://localhost:5000/api/jobs/all',
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const jobData = await jobResponse.json()

      if (jobResponse.ok) {
        setAdminJobs(jobData.jobs)
      } else {
        alert(jobData.message || 'Unable to load job statistics!')
      }

      // Load all registered students
      const studentResponse = await fetch(
        'http://localhost:5000/api/students/all',
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const studentData = await studentResponse.json()

      if (studentResponse.ok) {
        setAdminStudents(studentData.students)
      } else {
        alert(studentData.message || 'Unable to load student statistics!')
      }

    } else {
      alert(data.message || 'Unable to load application statistics!')
    }

  } catch (error) {

    console.error('Admin Dashboard Error:', error)
    alert('Unable to load dashboard data!')

  }

}
// Admin: Update Application Status
async function handleUpdateApplicationStatus(applicationId, status) {

  try {

    const token = localStorage.getItem('token')

    const response = await fetch(
      `http://localhost:5000/api/applications/update-status/${applicationId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      }
    )

    const data = await response.json()

    if (response.ok) {

      setAdminApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === applicationId
            ? { ...application, status: data.application.status }
            : application
        )
      )

      alert('Application status updated successfully!')

    } else {

      alert(data.message || 'Failed to update status!')

    }

  } catch (error) {

    console.error('Update Status Error:', error)
    alert('Unable to update application status!')

  }

}
  // Update Student Profile
  async function handleUpdateProfile(e) {
    e.preventDefault()

    const form = e.target

    const updatedData = {
      fullName: form.fullName.value,
      department: form.department.value,
      graduationYear: Number(form.graduationYear.value),
      cgpa: Number(form.cgpa.value)
    }

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        'http://localhost:5000/api/students/profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedData)
        }
      )

      const data = await response.json()

      if (response.ok) {
        setStudentProfile(data.student)
        setIsEditing(false)
        alert(data.message)
      } else {
        alert(data.message || 'Profile update failed!')
      }

    } catch (error) {
      console.error('Update Profile Error:', error)
      alert('Unable to connect to the server!')
    }
  }

  
// Upload Student Resume
async function handleUploadResume(e) {
  e.preventDefault()

  if (!resumeFile) {
    alert('Please select a resume!')
    return
  }
  // Check resume file format
const allowedTypes = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]

if (!allowedTypes.includes(resumeFile.type)) {
  alert('Only PDF and DOCX files are allowed!')
  return
}
  // Check resume file size (Maximum 5 MB)
if (resumeFile.size > 5 * 1024 * 1024) {
  alert('File size must not exceed 5 MB!')
  return
}

  try {
    const token = localStorage.getItem('token')

    const formData = new FormData()
    formData.append('resume', resumeFile)

    const response = await fetch(
      'http://localhost:5000/api/resumes/upload',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      }
    )

    const data = await response.json()

    if (response.ok) {
      alert(data.message)

      // Store AI analysis results
      setResumeAnalysis(data.analysis)
      localStorage.setItem('resumeAnalysis', JSON.stringify(data.analysis))
      setJobMatchResult(null)

      setResumeFile(null)
      e.target.reset()

    } else {
      alert(data.message || 'Resume upload failed!')
    }

  } catch (error) {
    console.error('Resume Upload Error:', error)
    alert('Unable to connect to the server!')
  }
}

// Match Resume with Job Description
async function handleJobMatch(e) {
  e.preventDefault()

  if (!resumeAnalysis) {
    alert('Please upload your resume first!')
    return
  }

  if (!jobDescription.trim()) {
    alert('Please enter a job description!')
    return
  }

  try {
    const response = await fetch(
      'http://127.0.0.1:8000/match-job',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resume_skills: resumeAnalysis.skills,
          job_description: jobDescription
        })
      }
    )

    const data = await response.json()

    if (response.ok) {

  setJobMatchResult(data.analysis)

  localStorage.setItem(
    'jobMatchResult',
    JSON.stringify(data.analysis)
  )

  alert(data.message)
} else {
      alert(data.detail || 'Job matching failed!')
    }

  } catch (error) {
    console.error('Job Matching Error:', error)
    alert('Unable to connect to the AI service!')
  }
}

// Analyze Missing Skills and Get Learning Recommendations
async function handleSkillGap() {

  if (!jobMatchResult) {
    alert('Please check your job match first!')
    return
  }

  if (jobMatchResult.missing_skills.length === 0) {
    alert('No missing skills found!')
    return
  }

  try {

    const response = await fetch(
      'http://127.0.0.1:8000/skill-gap',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          missing_skills: jobMatchResult.missing_skills
        })
      }
    )

    const data = await response.json()

    if (response.ok) {
      setSkillGapResult(data.recommendations)
    } else {
      alert('Skill gap analysis failed!')
    }

  } catch (error) {

    console.error('Skill Gap Error:', error)

    alert('Unable to connect to the AI service!')

  }
}
async function handleJobRecommendations() {

  if (!resumeAnalysis) {
    alert('Please upload your resume first!')
    return
  }

  if (!jobs || jobs.length === 0) {
    alert('No available jobs found!')
    return
  }

  try {

    const response = await fetch(
      'http://127.0.0.1:8000/recommend-jobs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resume_skills: resumeAnalysis.skills,
          jobs: jobs
        })
      }
    )

    const data = await response.json()

    if (response.ok) {
      setRecommendedJobs(data.recommendations)
      localStorage.setItem(
      'recommendedJobs',
      JSON.stringify(data.recommendations)
     )
    } else {
      alert('Job recommendations failed!')
    }

  } catch (error) {

    console.error('Job Recommendation Error:', error)

    alert('Unable to connect to the AI service!')

  }
}

const handlePlacementPrediction = async () => {
    if (!resumeAnalysis) {
    alert('Please upload your resume first!')
    return
  }

  if (!studentProfile) {
    alert('Please open My Profile first!')
    return
  }

  try {

    const response = await fetch(
      'http://127.0.0.1:8000/predict-placement',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cgpa: Number(studentProfile.cgpa),
          total_skills: resumeAnalysis.total_skills,
          resume_uploaded: true
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      alert('Placement prediction failed!')
      return
    }

    setPlacementPrediction(data.prediction)
    localStorage.setItem(
     'placementPrediction',
     JSON.stringify(data.prediction)
    )

  } catch (error) {

    console.error(error)
    alert('Unable to connect to AI service!')

  }

}

async function handleDashboard() {

  setDashboardPage('Dashboard')

  try {

    const token = localStorage.getItem('token')

    // Fetch available jobs
    const jobsResponse = await fetch(
      'http://localhost:5000/api/jobs'
    )

    const jobsData = await jobsResponse.json()
  

    if (jobsResponse.ok) {
      setJobs(jobsData.jobs)
    }

    // Fetch student applications
    const applicationsResponse = await fetch(
      'http://localhost:5000/api/applications/my-applications',
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    )

    const applicationsData = await applicationsResponse.json()

    console.log('Applications API Status:', applicationsResponse.status)
    console.log('Applications API Response:', applicationsData)
    console.log('Applications Count:', applicationsData.applications?.length)

    if (applicationsResponse.ok) {
      setApplications(applicationsData.applications)
    }
    
  } catch (error) {

    console.error('Dashboard Error:', error)
    alert('Unable to load dashboard data!')

  }

}
// Student Application Status Chart Data
const studentApplicationStatusData = [
  {
    name: 'Applied',
    value: applications.filter(app => app.status === 'Applied').length
  },
  {
    name: 'Under Review',
    value: applications.filter(app => app.status === 'Under Review').length
  },
  {
    name: 'Shortlisted',
    value: applications.filter(app => app.status === 'Shortlisted').length
  },
  {
    name: 'Rejected',
    value: applications.filter(app => app.status === 'Rejected').length
  },
  {
    name: 'Selected',
    value: applications.filter(app => app.status === 'Selected').length
  }
].filter(item => item.value > 0)
  // Logout Function
  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('student')

    setStudentProfile(null)
    setIsEditing(false)
    setDashboardPage('Dashboard')
    setPage('login')
    setRole('Student')
  }
  const filteredApplications = adminApplications.filter((application) =>
  (
    application.student?.fullName?.toLowerCase().includes(applicationSearch.toLowerCase()) ||
    application.job?.companyName?.toLowerCase().includes(applicationSearch.toLowerCase())
  ) &&
  (
    applicationStatusFilter === 'All' ||
    application.status === applicationStatusFilter
  )
)
  return (
    <div className={`login-container ${page === 'dashboard' ? 'dashboard-container' : ''}`}>

      <div className={`login-card ${page === 'dashboard' ? 'dashboard-card' : ''}`}>

        <h1>Campus Placement</h1>

        <p className="subtitle">
          Management System
        </p>

        {/* Login Page */}
        {page === 'login' ? (

          <>

            <h2>Welcome Back!</h2>

            <p className="description">
              Login to access your account
            </p>

            <div className="role-buttons">

              <button
                className={role === 'Student' ? 'active' : ''}
                onClick={() => setRole('Student')}
              >
                Student
              </button>

              <button
                className={role === 'Admin' ? 'active' : ''}
                onClick={() => setRole('Admin')}
              >
                Admin
              </button>

            </div>

            <form onSubmit={handleLogin}>

              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
              />

              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                required
              />

              <button type="submit" className="login-button">
                Login as {role}
              </button>

            </form>

            {role === 'Student' && (

              <p className="switch-page">
                Don't have an account?

                <button onClick={() => setPage('register')}>
                  Register here
                </button>
              </p>

            )}

          </>

        ) : page === 'register' ? (

          /* Registration Page */
          <>

            <h2>Student Registration</h2>

            <p className="description">
              Create your student account
            </p>

            <form onSubmit={handleRegister}>

              <label>Full Name</label>

              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
              />

              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Create password"
                required
              />

              <label>Confirm Password</label>

              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm password"
                required
              />

              <label>Department</label>

              <select
                name="department"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Select department
                </option>

                <option value="CSE">Computer Science</option>
                <option value="ECE">Electronics</option>
                <option value="EEE">Electrical</option>
                <option value="MECH">Mechanical</option>
                <option value="CIVIL">Civil</option>

              </select>

              <label>Graduation Year</label>

              <input
                type="number"
                name="graduationYear"
                placeholder="Enter graduation year"
                min="2020"
                max="2035"
                required
              />

              <label>CGPA</label>

              <input
                type="number"
                name="cgpa"
                placeholder="Enter your CGPA"
                min="0"
                max="10"
                step="0.01"
                required
              />

              <button type="submit" className="login-button">
                Register
              </button>

            </form>

            <p className="switch-page">
              Already have an account?

              <button onClick={() => setPage('login')}>
                Login here
              </button>
            </p>

          </>

        ) : (

          /* Student Dashboard */
          <>

            <h2>{role === 'Admin' ? 'Admin Dashboard' : 'Student Dashboard'}</h2>

            <p className="description">
              Welcome, {
                role === 'Admin'
                  ? JSON.parse(localStorage.getItem('admin') || 'null')?.name
                  : JSON.parse(localStorage.getItem('student') || 'null')?.fullName
              }!
            </p>

            {/* Dashboard Navigation */}
<div className="dashboard-menu">

  {role === 'Admin' ? (

    <>
      <button onClick={handleAdminDashboard}>
       Dashboard
      </button>

      <button onClick={handleViewStudents}>
        Manage Students
      </button>

      <button onClick={handleViewJobs}>
        Manage Jobs
      </button>
      <button onClick={handleAdminViewApplications}>
        Manage Applications
      </button>
    </>

  ) : (

    <>
      <button onClick={handleDashboard}>
        Dashboard
      </button>

      <button onClick={handleViewProfile}>
        My Profile
      </button>

      <button onClick={handleViewAvailableJobs}>
        Available Jobs
      </button>

      <button onClick={handleViewApplications}>
        My Applications
      </button>

      <button
  onClick={() => setDashboardPage('Resume Analysis')}
>
  Resume Analysis (AI)
</button>

</>

)}

</div>

            {/* Dashboard Content */}
<h3>{dashboardPage}</h3>
{dashboardPage === 'Manage Students' && role === 'Admin' && (

  <div className="profile-details">

    <h3>Registered Students</h3>
    <button
      onClick={handleExportStudents}
      disabled={adminStudents.length === 0}
   >
      Export to Excel
   </button>
    <input
      className="student-search"
      type="text"
      placeholder="Search by student name or email..."
      value={studentSearch}
      onChange={(e) => setStudentSearch(e.target.value)}
    />
    <select
  value={studentDepartmentFilter}
  onChange={(e) => setStudentDepartmentFilter(e.target.value)}
>
  <option value="All">All Departments</option>
  <option value="CSE">CSE</option>
  <option value="ECE">ECE</option>
  <option value="EEE">EEE</option>
  <option value="MECH">MECH</option>
  <option value="CIVIL">CIVIL</option>
</select>

    {adminStudents.length > 0 ? (

      <table className="students-table">

        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Graduation Year</th>
            <th>CGPA</th>
          </tr>
        </thead>

        <tbody>
            {adminStudents
  .filter((student) =>
    (
      student.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.email.toLowerCase().includes(studentSearch.toLowerCase())
    ) &&
    (
      studentDepartmentFilter === 'All' ||
      student.department === studentDepartmentFilter
    )
  )
  .map((student) => (

            <tr key={student._id}>
              <td>{student.fullName}</td>
              <td>{student.email}</td>
              <td>{student.department}</td>
              <td>{student.graduationYear}</td>
              <td>{student.cgpa}</td>
            </tr>

          ))}
        </tbody>

      </table>

    ) : (

      <p>No registered students found.</p>

    )}

  </div>

)}
{/* Admin Manage Jobs */}
{dashboardPage === 'Manage Jobs' && role === 'Admin' && (
  <div className="profile-details">

    <h3>All Job Postings</h3>
    <button
      onClick={handleExportJobs}
      disabled={adminJobs.length === 0}
    >
      Export to Excel
    </button>

  <div className="job-controls">

  <input
    className="job-search"
    type="text"
    placeholder="Search by company name or job role..."
    value={jobSearch}
    onChange={(e) => setJobSearch(e.target.value)}
  />

  <select
    value={jobStatusFilter}
    onChange={(e) => setJobStatusFilter(e.target.value)}
  >
    <option value="All">All Jobs</option>
    <option value="Open">Open Jobs</option>
    <option value="Closed">Closed Jobs</option>
  </select>

  <button onClick={() => {
    setEditingJob(null)
    setShowAddJobForm(true)
  }}>
    Add New Job
  </button>

</div>

{editingJob && (
  <div className="profile-details">

    <h3>Edit Job</h3>

    <form onSubmit={handleUpdateJob}>

      <input
        type="text"
        name="companyName"
        defaultValue={editingJob.companyName}
        required
      />

      <input
        type="text"
        name="jobRole"
        defaultValue={editingJob.jobRole}
        required
      />

      <textarea
        name="description"
        defaultValue={editingJob.description}
        required
      />

      <input
        type="text"
        name="requiredSkills"
        defaultValue={editingJob.requiredSkills.join(', ')}
        required
      />

      <input
        type="number"
        name="package"
        defaultValue={editingJob.package}
        step="0.1"
        required
      />

      <input
        type="text"
        name="eligibleDepartments"
        defaultValue={editingJob.eligibleDepartments.join(', ')}
        required
      />

      <input
        type="number"
        name="minimumCGPA"
        defaultValue={editingJob.minimumCGPA}
        min="0"
        max="10"
        step="0.1"
        required
      />

      <input
        type="number"
        name="graduationYear"
        defaultValue={editingJob.graduationYear}
        required
      />

      <label>Last Date to Apply</label>
      <input
        type="date"
        name="lastDateToApply"
        defaultValue={editingJob.lastDateToApply?.slice(0, 10)}
        required
      />

      <button type="submit">Update Job</button>

      <button
        type="button"
        onClick={() => setEditingJob(null)}
      >
        Cancel
      </button>

    </form>
  </div>
)}
{showAddJobForm && (
  <div className="profile-details">

    <h3>Add New Job</h3>

    <form onSubmit={handleAddJob}>

      <input type="text" name="companyName" placeholder="Company Name" required />

      <input type="text" name="jobRole" placeholder="Job Role" required />

      <textarea name="description" placeholder="Job Description" required />

      <input type="text" name="requiredSkills" placeholder="Required Skills (comma separated)" required />

      <input type="number" name="package" placeholder="Package (LPA)" step="0.1" required />

      <input type="text" name="eligibleDepartments" placeholder="Eligible Departments (comma separated)" required />

      <input type="number" name="minimumCGPA" placeholder="Minimum CGPA" min="0" max="10" step="0.1" required />

      <input type="number" name="graduationYear" placeholder="Graduation Year" required />

      <label>Last Date to Apply</label>
      <input type="date" name="lastDateToApply" required />

      <button type="submit">Save Job</button>

      <button
        type="button"
        onClick={() => setShowAddJobForm(false)}
      >
        Cancel
      </button>

    </form>

  </div>
)}
    {adminJobs.length > 0 ? (

      <table className="students-table admin-jobs-table">

        <thead>
          <tr>
            <th>Company</th>
            <th>Job Role</th>
            <th>Package (LPA)</th>
            <th>Eligible Departments</th>
            <th>Minimum CGPA</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {adminJobs
  .filter((job) =>
    (
      job.companyName.toLowerCase().includes(jobSearch.toLowerCase()) ||
      job.jobRole.toLowerCase().includes(jobSearch.toLowerCase())
    ) &&
    (
      jobStatusFilter === 'All' ||
      job.status === jobStatusFilter
    )
  )
  .map((job) => (
            <tr key={job._id}>
              <td>{job.companyName}</td>
              <td>{job.jobRole}</td>
              <td>{job.package}</td>
              <td>{job.eligibleDepartments.join(', ')}</td>
              <td>{job.minimumCGPA}</td>
              <td>
                <span className={`job-status ${job.status.toLowerCase()}`}>
                  {job.status}
                </span>
              </td>
              <td>
                <button
                  className="job-edit-btn"
                  onClick={() => handleEditJob(job)}
                >
                  Edit
                </button>

                {job.status === 'Open' ? (
                  <button className="job-close-btn" onClick={() => handleCloseJob(job._id)}>
                    Close
                  </button>
                ) : (
                  <button className="job-reopen-btn" onClick={() => handleReopenJob(job._id)}>
                    Reopen
                  </button>
                )}

                <button className="job-delete-btn" onClick={() => handleDeleteJob(job._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>

    ) : (
      <p>No job postings found.</p>
    )}

  </div>
)}
{/* Admin Manage Applications */}
{dashboardPage === 'Manage Applications' && role === 'Admin' && (

  <div className="profile-details">

    <h3>All Student Applications</h3>
    <button
      onClick={handleExportApplications}
      disabled={adminApplications.length === 0}
    >
      Export to Excel
    </button>
    <input
      className="application-search"
      type="text"
      placeholder="Search by student name or company..."
      value={applicationSearch}
      onChange={(e) => setApplicationSearch(e.target.value)}
    />
    <select
  value={applicationStatusFilter}
  onChange={(e) => setApplicationStatusFilter(e.target.value)}
>
  <option value="All">All Statuses</option>
  <option value="Applied">Applied</option>
  <option value="Under Review">Under Review</option>
  <option value="Shortlisted">Shortlisted</option>
  <option value="Rejected">Rejected</option>
  <option value="Selected">Selected</option>
</select>
<button
  onClick={() => {
    setApplicationSearch('')
    setApplicationStatusFilter('All')
  }}
>
  Clear Filters
</button>

    {adminApplications.length > 0 ? (

      <table className="students-table">

        <thead>
          <tr>
            <th>Student Name</th>
            <th>Email</th>
            <th>Company</th>
            <th>Job Role</th>
            <th>Package (LPA)</th>
            <th>Application Status</th>
            <th>Update Status</th>
            <th>Applied Date</th>
          </tr>
        </thead>

        <tbody>

          {filteredApplications.length > 0 ? (
  filteredApplications.map((application) => (

            <tr key={application._id}>

              <td>{application.student?.fullName}</td>

              <td>{application.student?.email}</td>

              <td>{application.job?.companyName}</td>

              <td>{application.job?.jobRole}</td>

              <td>{application.job?.package}</td>

              <td>{application.status}</td>

              <td>
                <select
                  value={application.status}
                  onChange={(e) =>
                    handleUpdateApplicationStatus(application._id, e.target.value)
                  }
                >
                  <option value="Applied">Applied</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Selected">Selected</option>
                </select>
              </td>

              <td>
                {new Date(application.createdAt).toLocaleDateString()}
              </td>

                        </tr>

                    ))
  ) : (
            <tr>
              <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                No matching applications found.
              </td>
            </tr>
          )}

        </tbody>

      </table>

    ) : (

      <p>No student applications found.</p>

    )}

  </div>

)}
{role === 'Admin' && dashboardPage === 'Dashboard' ? (

  <div className="profile-details">
    <h3>Application Statistics</h3>

<div className="dashboard-analytics">

  <div className="job-card">
    <h4>Total Applications</h4>
    <h2>{adminApplications.length}</h2>
  </div>
  <div className="job-card">
  <h4>Applied</h4>
  <h2>
    {adminApplications.filter(app => app.status === 'Applied').length}
  </h2>
</div>
<div className="job-card">
  <h4>Under Review</h4>
  <h2>
    {adminApplications.filter(app => app.status === 'Under Review').length}
  </h2>
</div>

  <div className="job-card">
    <h4>Shortlisted</h4>
    <h2>
      {adminApplications.filter(app => app.status === 'Shortlisted').length}
    </h2>
  </div>

  <div className="job-card">
    <h4>Selected</h4>
    <h2>
      {adminApplications.filter(app => app.status === 'Selected').length}
    </h2>
  </div>

  <div className="job-card">
    <h4>Rejected</h4>
    <h2>
      {adminApplications.filter(app => app.status === 'Rejected').length}
    </h2>
  </div>

</div>
<div className="job-card">
    <h4>Total Registered Students</h4>
    <h2>{adminStudents.length}</h2>
</div>
<div className="job-card">
  <h4>Total Job Postings</h4>
  <h2>{adminJobs.length}</h2>
</div>
<h3>Application Status Chart</h3>

<div style={{ width: '100%', height: 300 }}>
  <ResponsiveContainer>
    <PieChart>
      <Pie
        data={applicationStatusData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={100}
        label
      >
        {applicationStatusData.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={APPLICATION_COLORS[entry.name]}
          />
        ))}
      </Pie>

      <Tooltip />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
</div>

<h3>Job Posting Statistics</h3>

<div style={{ width: '100%', height: 300 }}>
  <ResponsiveContainer>
    <BarChart data={jobStatusData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Legend />
      <Bar dataKey="value" name="Number of Jobs" fill="#3b82f6" />
    </BarChart>
  </ResponsiveContainer>
</div>

<h3>Student Department Analytics</h3>

<div style={{ width: '100%', height: 300 }}>
  <ResponsiveContainer>
    <BarChart data={departmentData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Legend />
      <Bar
        dataKey="value"
        name="Number of Students"
        fill="#16a34a"
      />
    </BarChart>
  </ResponsiveContainer>
</div>

    <h4>Welcome to Admin Dashboard!</h4>

    <p>Manage students, jobs, and placement applications here.</p>

    <div className="dashboard-analytics">

      <div className="job-card">

       <h4>Manage Students</h4>

       <p>View registered students.</p>

       <button onClick={handleViewStudents}>
        View Students
       </button>

      </div>

      <div className="job-card">

      <h4>Manage Jobs</h4>

      <p>Manage job postings.</p>

      <button onClick={handleViewJobs}>
       View Jobs
      </button>

    </div>

      <div className="job-card">
      <h4>Manage Applications</h4>
      <p>Monitor student applications.</p>

      <button onClick={handleAdminViewApplications}>
       View Applications
      </button>
    </div>

    </div>

  </div>

) : dashboardPage === 'Dashboard' ? (

  <div className="profile-details">

    <h4>Welcome to Your Student Dashboard!</h4>

    <p>Track your placement preparation and application progress here.</p>

    <div className="dashboard-analytics">

      <div className="job-card">
        <h4>Total Available Jobs</h4>
        <h2>{jobs.length}</h2>
      </div>

      <div className="job-card">
        <h4>Total Applications</h4>
        <h2>{applications.length}</h2>
      </div>

      <div className="job-card">
        <h4>Job Match Percentage</h4>
        <h2>
          {recommendedJobs && recommendedJobs.length > 0
            ? `${Math.max(...recommendedJobs.map(job => job.matchPercentage))}%`
            : 'Not available'}
        </h2>
      </div>

      <div className="job-card">
        <h4>Placement Readiness</h4>
        <h2>
          {placementPrediction
            ? `${placementPrediction.readiness_score}/100`
            : 'Not checked'}
        </h2>
      </div>

    </div>
    <div className="student-progress">

  <h3>Student Progress Overview</h3>

  <div className="dashboard-analytics">

    <div className="job-card">
      <h4>Total Skills Identified</h4>
      <h2>
        {resumeAnalysis
          ? resumeAnalysis.total_skills
          : 'Not available'}
      </h2>
    </div>

    <div className="job-card">
      <h4>Recommended Jobs</h4>
      <h2>
        {recommendedJobs
          ? recommendedJobs.length
          : 'Not available'}
      </h2>
    </div>

    <div className="job-card">
      <h4>Matched Skills</h4>
      <h2>
        {jobMatchResult
          ? jobMatchResult.matched_skills.length
          : 'Not available'}
      </h2>
    </div>

    <div className="job-card">
      <h4>Missing Skills</h4>
      <h2>
        {jobMatchResult
          ? jobMatchResult.missing_skills.length
          : 'Not available'}
      </h2>
    </div>

  </div>

  <div className="application-status-overview">
    {/* Placement Progress Bar Chart */}
<div className="chart-container">

  <h3>Placement Progress Overview</h3>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={placementProgressData}>

      <CartesianGrid strokeDasharray="3 3" />

      <XAxis dataKey="name" />

      <YAxis domain={[0, 100]} />

      <Tooltip formatter={(value) => `${value}%`} />

      <Legend />

      <Bar
        dataKey="value"
        name="Progress"
        fill="#3b82f6"
      />

    </BarChart>
  </ResponsiveContainer>

</div>

    <h3>Application Status Overview</h3>

    <div className="dashboard-analytics">

      <div className="job-card">
        <h4>Applied</h4>
        <h2>
          {applications.filter(app => app.status === 'Applied').length}
        </h2>
      </div>

      <div className="job-card">
        <h4>Under Review</h4>
        <h2>
          {applications.filter(app => app.status === 'Under Review').length}
        </h2>
      </div>

      <div className="job-card">
        <h4>Shortlisted</h4>
        <h2>
          {applications.filter(app => app.status === 'Shortlisted').length}
        </h2>
      </div>

      <div className="job-card">
        <h4>Rejected</h4>
        <h2>
          {applications.filter(app => app.status === 'Rejected').length}
        </h2>
      </div>

      <div className="job-card">
        <h4>Selected</h4>
        <h2>
          
{applications.filter(app => app.status === 'Selected').length}
        </h2>
      </div>

    </div>

    {/* Application Status Pie Chart */}
    <div className="chart-container">

      <h3>Application Status Distribution</h3>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>

          <Pie
            data={studentApplicationStatusData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {studentApplicationStatusData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index]}
              />
            ))}
          </Pie>

          <Tooltip />
          <Legend />

        </PieChart>
      </ResponsiveContainer>

    </div>

</div>
 </div>
</div>

) : dashboardPage === 'My Profile' ? (


              studentProfile ? (

                <div className="profile-details">

                  {isEditing ? (

                    /* Edit Profile Form */
                    <form onSubmit={handleUpdateProfile}>

                      <label>Full Name</label>

                      <input
                        type="text"
                        name="fullName"
                        defaultValue={studentProfile.fullName}
                        required
                      />

                      <label>Email Address</label>

                      <input
                        type="email"
                        value={studentProfile.email}
                        disabled
                      />

                      <label>Department</label>

                      <select
                        name="department"
                        defaultValue={studentProfile.department}
                        required
                      >
                        <option value="CSE">Computer Science</option>
                        <option value="ECE">Electronics</option>
                        <option value="EEE">Electrical</option>
                        <option value="MECH">Mechanical</option>
                        <option value="CIVIL">Civil</option>
                      </select>

                      <label>Graduation Year</label>

                      <input
                        type="number"
                        name="graduationYear"
                        defaultValue={studentProfile.graduationYear}
                        min="2020"
                        max="2035"
                        required
                      />

                      <label>CGPA</label>

                      <input
                        type="number"
                        name="cgpa"
                        defaultValue={studentProfile.cgpa}
                        min="0"
                        max="10"
                        step="0.01"
                        required
                      />

                      <button
                        type="submit"
                        className="login-button"
                      >
                        Save Changes
                      </button>

                      <button
                        type="button"
                        className="login-button"
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </button>

                    </form>

                  ) : (

                    /* Display Profile Details */
                    <>

                      <p>
                        <strong>Full Name:</strong> {studentProfile.fullName}
                      </p>

                      <p>
                        <strong>Email:</strong> {studentProfile.email}
                      </p>

                      <p>
                        <strong>Department:</strong> {studentProfile.department}
                      </p>

                      <p>
                        <strong>Graduation Year:</strong> {studentProfile.graduationYear}
                      </p>

                      <p>
                        <strong>CGPA:</strong> {studentProfile.cgpa}
                      </p>

                      <button
                        className="login-button"
                        onClick={() => setIsEditing(true)}
                      >
                        Edit Profile
                      </button>

                    </>

                  )}

                </div>

              ) : (

                <p>Loading student profile...</p>

              )

            ) : dashboardPage === 'Available Jobs' ? (

  jobs.length > 0 ? (

    <div className="jobs-list">

      {jobs.map((job) => (

        <div className="job-card" key={job._id}>

          <h4>{job.companyName}</h4>

          <p>
            <strong>Job Role:</strong> {job.jobRole}
          </p>

          <p>
            <strong>Description:</strong> {job.description}
          </p>

          <p>
            <strong>Required Skills:</strong> {job.requiredSkills.join(', ')}
          </p>

          <p>
            <strong>Package:</strong> {job.package} LPA
          </p>

          <p>
            <strong>Eligible Departments:</strong> {job.eligibleDepartments.join(', ')}
          </p>

          <p>
            <strong>Minimum CGPA:</strong> {job.minimumCGPA}
          </p>

          <p>
            <strong>Graduation Year:</strong> {job.graduationYear}
          </p>

          <p>
  <strong>Last Date to Apply:</strong>{' '}
  {new Date(job.lastDateToApply).toLocaleDateString()}
</p>

<button
  className="login-button"
  onClick={() => handleApplyJob(job._id)}
>
  Apply Now
</button>

        </div>

      ))}

    </div>

  ) : (

    <p>No available jobs found.</p>

  )

) : dashboardPage === 'My Applications' ? (

  applications.length > 0 ? (

    <div className="jobs-list">

      {applications.map((application) => (

        <div className="job-card" key={application._id}>

          <h4>{application.job.companyName}</h4>

          <p>
            <strong>Job Role:</strong> {application.job.jobRole}
          </p>

          <p>
            <strong>Package:</strong> {application.job.package} LPA
          </p>

          <p>
            <strong>Application Status:</strong> {application.status}
          </p>

          <p>
            <strong>Applied Date:</strong>{' '}
            {new Date(application.createdAt).toLocaleDateString()}
          </p>

        </div>

      ))}

    </div>

  ) : (

    <p>You have not applied for any jobs yet.</p>

  )

) : dashboardPage === 'Resume Analysis' ? (

  <div className="profile-details">

    <h4>Upload Your Resume</h4>

    <p>
      Upload your resume in PDF or DOCX format.
      Maximum file size: 5 MB.
    </p>

    <form onSubmit={handleUploadResume}>

      <label>Select Resume</label>

      <input
        type="file"
        accept=".pdf,.docx"
        onChange={(e) => setResumeFile(e.target.files[0])}
        required
      />

      <button
        type="submit"
        className="login-button"
      >
        Upload Resume
      </button>

    </form>

    {/* Display AI Resume Analysis Results */}
    {resumeAnalysis && (

      <div className="profile-details">

        <h4>Resume Analysis Results</h4>

        <p>
          <strong>Total Characters:</strong>{' '}
          {resumeAnalysis.total_characters}
        </p>

        <p>
          <strong>Total Skills Detected:</strong>{' '}
          {resumeAnalysis.total_skills}
        </p>

        <h4>Detected Skills</h4>

        <div className="skills-list">

          {resumeAnalysis.skills.map((skill, index) => (

            <span className="skill-item" key={index}>
              {skill}
            </span>

          ))}

                </div>

        <h4>AI Job Description Matching</h4>

        <form onSubmit={handleJobMatch}>

          <label>Paste Job Description</label>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows="6"
            required
          />

          <button
            type="submit"
            className="login-button"
          >
            Check Job Match
          </button>

        </form>
        {jobMatchResult && (

  <div className="profile-details">

    <h4>Job Matching Results</h4>

    <p>
      <strong>Match Percentage:</strong>{' '}
      {jobMatchResult.match_percentage}%
    </p>

    <p>
      <strong>Required Skills:</strong>{' '}
      {jobMatchResult.required_skills.join(', ')}
    </p>

    <p>
      <strong>Matched Skills:</strong>{' '}
      {jobMatchResult.matched_skills.join(', ')}
    </p>

    <p>
      <strong>Missing Skills:</strong>{' '}
      {jobMatchResult.missing_skills.length > 0
        ? jobMatchResult.missing_skills.join(', ')
        : 'None'}
    </p>

  </div>

)}


{jobMatchResult && jobMatchResult.missing_skills.length > 0 && (

  <button
    className="login-button"
    onClick={handleSkillGap}
  >
    Analyze Skill Gaps
  </button>

)}

{skillGapResult && (

  <div className="profile-details">

    <h4>Skill Gap Analysis Results</h4>

    {Object.entries(skillGapResult).map(([skill, topics]) => (

      <div className="job-card" key={skill}>

        <h4>{skill}</h4>

        <p>
          <strong>Recommended Topics to Learn:</strong>
        </p>

        <ul>
          {topics.map((topic, index) => (
            <li key={index}>{topic}</li>
          ))}
        </ul>

      </div>

    ))}

  </div>

)}

<button
  className="login-button"
  onClick={handleJobRecommendations}
>
  Get AI Job Recommendations
</button>
<button
  className="login-button"
  onClick={handlePlacementPrediction}
>
  Check Placement Readiness
</button>
{recommendedJobs && (

  <div className="profile-details">

    <h4>AI Recommended Jobs</h4>

    {recommendedJobs.map((job, index) => (

      <div className="job-card" key={index}>

        <h4>{job.companyName}</h4>

        <p>
          <strong>Job Role:</strong> {job.jobRole}
        </p>

        <p>
          <strong>Package:</strong> {job.package} LPA
        </p>

        <p>
          <strong>Match Percentage:</strong> {job.matchPercentage}%
        </p>

        <p>
  <strong>Matched Skills:</strong>{' '}
  {job.matchedSkills.join(', ')}
</p>

<p>
  <strong>Missing Skills:</strong>{' '}
  {job.requiredSkills
    .filter(skill => !job.matchedSkills.includes(skill))
    .join(', ') || 'None'}
</p>

      </div>

    ))}

  </div>

)}
{placementPrediction && (

  <div className="profile-details">

    <h4>Placement Readiness Results</h4>

    <p>
      <strong>Readiness Score:</strong>{' '}
      {placementPrediction.readiness_score}/100
    </p>

    <p>
      <strong>Readiness Level:</strong>{' '}
      {placementPrediction.readiness_level}
    </p>
    
<h4>Score Breakdown</h4>

<div className="profile-details">

  <p>
    <strong>CGPA Score:</strong>{' '}
    {placementPrediction.cgpa_score}/40
  </p>

  <div style={{
    backgroundColor: '#ddd',
    height: '10px',
    borderRadius: '5px'
  }}>
    <div style={{
      backgroundColor: '#2196F3',
      width: `${(placementPrediction.cgpa_score / 40) * 100}%`,
      height: '10px',
      borderRadius: '5px'
    }}></div>
  </div>

  <p>
    <strong>Technical Skills Score:</strong>{' '}
    {placementPrediction.skills_score}/40
  </p>

  <div style={{
    backgroundColor: '#ddd',
    height: '10px',
    borderRadius: '5px'
  }}>
    <div style={{
      backgroundColor: '#4CAF50',
      width: `${(placementPrediction.skills_score / 40) * 100}%`,
      height: '10px',
      borderRadius: '5px'
    }}></div>
  </div>

  <p>
    <strong>Resume Score:</strong>{' '}
    {placementPrediction.resume_score}/20
  </p>

  <div style={{
    backgroundColor: '#ddd',
    height: '10px',
    borderRadius: '5px'
  }}>
    <div style={{
      backgroundColor: '#FF9800',
      width: `${(placementPrediction.resume_score / 20) * 100}%`,
      height: '10px',
      borderRadius: '5px'
    }}></div>
  </div>

</div>

    <h4>Suggestions</h4>

    {placementPrediction.suggestions.length > 0 ? (

      placementPrediction.suggestions.map((suggestion, index) => (
        <p key={index}>{suggestion}</p>
      ))

    ) : (

      <p>No improvement suggestions. Keep learning!</p>

    )}

  </div>

)}
      </div>

    )}

  </div>

) : (

  role === 'Admin' &&
  (dashboardPage === 'Manage Students' ||
  dashboardPage === 'Manage Jobs' ||
  dashboardPage === 'Manage Applications') ? null : (

    <p>
      Welcome to the {dashboardPage} section.
    </p>

  )

)}


            {/* Logout Button */}
            <button
              className="login-button"
              onClick={handleLogout}
            >
              Logout
            </button>

          </>

        )}

        <p className="footer">
          AI-Powered Campus Placement Management System
        </p>

      </div>

    </div>
  )
}

export default App
