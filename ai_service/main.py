from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File, HTTPException
from resume_parser import analyze_resume
from job_matcher import match_job_description
from skill_gap_analyzer import analyze_skill_gap
from job_recommender import recommend_jobs
from placement_predictor import predict_placement_readiness
import os
import shutil
import tempfile

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ai-campus-placement-system-pied.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "AI Campus Placement Service is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "service": "AI Resume Analysis"
    }

@app.post("/analyze-resume")
async def analyze_uploaded_resume(file: UploadFile = File(...)):

    file_extension = os.path.splitext(file.filename or "")[1].lower()

    if file_extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed!"
        )

    temp_file = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=file_extension
        ) as buffer:

            temp_file = buffer.name
            shutil.copyfileobj(file.file, buffer)

        result = analyze_resume(temp_file)

        return {
            "message": "Resume analyzed successfully!",
            "analysis": result
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume analysis failed."
        )

    finally:
        if temp_file and os.path.exists(temp_file):
            os.remove(temp_file)

        await file.close()

        
@app.post("/match-job")
async def match_resume_with_job(data: dict):

    resume_skills = data.get("resume_skills", [])
    job_description = data.get("job_description", "")

    if not resume_skills or not job_description:
        raise HTTPException(
            status_code=400,
            detail="Resume skills and job description are required!"
        )

    result = match_job_description(
        resume_skills,
        job_description
    )

    return {
        "message": "Job matching completed successfully!",
        "analysis": result
    }

from pydantic import BaseModel


class SkillGapRequest(BaseModel):
    missing_skills: list[str]


@app.post("/skill-gap")
async def skill_gap(request: SkillGapRequest):

    recommendations = analyze_skill_gap(
        request.missing_skills
    )

    return {
        "message": "Skill gap analysis completed successfully!",
        "recommendations": recommendations
    }
class JobRecommendationRequest(BaseModel):

    resume_skills: list[str]

    jobs: list[dict]


@app.post("/recommend-jobs")
async def get_job_recommendations(request: JobRecommendationRequest):

    recommendations = recommend_jobs(
        request.resume_skills,
        request.jobs
    )

    return {
        "message": "Job recommendations generated successfully!",
        "recommendations": recommendations
    }

from pydantic import BaseModel


class PlacementPredictionRequest(BaseModel):
    cgpa: float
    total_skills: int
    resume_uploaded: bool


@app.post("/predict-placement")
async def predict_placement(request: PlacementPredictionRequest):

    result = predict_placement_readiness(
        request.cgpa,
        request.total_skills,
        request.resume_uploaded
    )

    return {
        "message": "Placement readiness calculated successfully!",
        "prediction": result
    }
