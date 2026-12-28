
def predict_placement_readiness(cgpa, total_skills, resume_uploaded):

    score = 0
    suggestions = []

    # CGPA score (maximum 40)
    if cgpa >= 9:
        cgpa_score = 40
    elif cgpa >= 8:
        cgpa_score = 35
    elif cgpa >= 7:
        cgpa_score = 30
    elif cgpa >= 6:
        cgpa_score = 20
    else:
        cgpa_score = 10
        suggestions.append("Improve your academic CGPA.")

    # Technical skills score (maximum 40)
    if total_skills >= 15:
        skills_score = 40
    elif total_skills >= 10:
        skills_score = 30
    elif total_skills >= 5:
        skills_score = 20
    else:
        skills_score = 10
        suggestions.append("Learn more technical skills.")

    # Resume score (maximum 20)
    if resume_uploaded:
        resume_score = 20
    else:
        resume_score = 0
        suggestions.append("Upload your resume.")

    # Calculate total score
    score = cgpa_score + skills_score + resume_score

    # Readiness category
    if score >= 80:
        readiness = "High"
    elif score >= 60:
        readiness = "Medium"
    else:
        readiness = "Low"

    return {
        "readiness_score": score,
        "readiness_level": readiness,
        "cgpa_score": cgpa_score,
        "skills_score": skills_score,
        "resume_score": resume_score,
        "suggestions": suggestions
    }
