# AI-Powered Campus Placement Management System

A full-stack web application designed to simplify campus placement activities by connecting students, administrators, and job opportunities in one platform.

## Project Overview

The AI-Powered Campus Placement Management System helps students manage their profiles, explore job opportunities, apply for jobs, and analyze their resumes. Administrators can manage students, job postings, and applications through a dedicated dashboard.

## Technologies Used

- **Frontend:** React.js, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **AI Service:** Python, FastAPI

## Key Features

### Student Module
- Student registration and login
- Student profile management
- Browse available job opportunities
- Apply for eligible jobs
- Track application status
- Upload resumes in PDF and DOCX formats
- Resume parsing and skill extraction
- Job description matching
- Skill gap analysis with learning recommendations
- Placement readiness score

### Admin Module
- Admin login and dashboard
- Manage student records
- Add, edit, close, reopen, and manage job postings
- View and manage student applications
- Update application statuses
- Search and filter records
- Dashboard analytics and charts
- Export reports to Excel

### Resume Analysis
- Extract skills from uploaded resumes
- Compare resume skills with job requirements
- Identify missing skills
- Recommend topics to improve technical skills
- Calculate a placement readiness score using rule-based criteria

## Project Structure

```text
AI_Campus_Placement/
│
├── frontend/
│   ├── public/
│   └── src/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── ai_service/
│   ├── main.py
│   ├── resume_parser.py
│   ├── skill_extractor.py
│   ├── job_matcher.py
│   ├── job_recommender.py
│   ├── skill_gap_analyzer.py
│   └── placement_predictor.py
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vinayainala5/AI-Campus-Placement-System.git
cd AI-Campus-Placement-System
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Configure the required environment variables in a `.env` file before starting the backend. Refer to the backend configuration for the required variable names and start command.

### 4. AI Service Setup

```bash
cd ai_service
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages and start the FastAPI service:

```bash
pip install fastapi uvicorn pymupdf python-docx python-multipart
python -m uvicorn main:app --reload --port 8000
```

## Application URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- AI Service: http://127.0.0.1:8000
- FastAPI Documentation: http://127.0.0.1:8000/docs

## Project Purpose

This project demonstrates full-stack web development, REST API integration, database management, authentication, role-based access, resume processing, and rule-based AI-assisted career analysis.

## Author

Developed as a portfolio project to demonstrate practical software development skills.