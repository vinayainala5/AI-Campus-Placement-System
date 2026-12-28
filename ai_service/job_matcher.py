
from skill_extractor import SKILLS
import re


def match_job_description(resume_skills, job_description):

    job_text = job_description.lower()

    required_skills = []

    # Find skills mentioned in the job description
    for skill in SKILLS:

        pattern = (
            r'(?<![a-z0-9])'
            + re.escape(skill.lower())
            + r'(?![a-z0-9])'
        )

        if re.search(pattern, job_text):
            required_skills.append(skill)

    # Find matching skills
    matched_skills = []

    for skill in required_skills:

        if skill.lower() in [
            item.lower() for item in resume_skills
        ]:
            matched_skills.append(skill)

    # Find missing skills
    missing_skills = []

    for skill in required_skills:

        if skill not in matched_skills:
            missing_skills.append(skill)

    # Calculate match percentage
    if len(required_skills) > 0:

        match_percentage = (
            len(matched_skills) / len(required_skills)
        ) * 100

    else:
        match_percentage = 0

    return {
        "required_skills": required_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_percentage": round(match_percentage, 2)
    }
