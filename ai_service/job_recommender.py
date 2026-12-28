
def recommend_jobs(resume_skills, jobs):

    recommendations = []

    for job in jobs:

        required_skills = job.get("requiredSkills", [])

        matched_skills = []

        for skill in required_skills:

            if skill.lower() in [
                item.lower() for item in resume_skills
            ]:
                matched_skills.append(skill)

        if len(required_skills) > 0:

            match_percentage = (
                len(matched_skills) / len(required_skills)
            ) * 100

        else:
            match_percentage = 0

        recommendations.append({
            "companyName": job.get("companyName"),
            "jobRole": job.get("jobRole"),
            "package": job.get("package"),
            "requiredSkills": required_skills,
            "matchedSkills": matched_skills,
            "matchPercentage": round(match_percentage, 2)
        })

    recommendations.sort(
        key=lambda item: item["matchPercentage"],
        reverse=True
    )

    return recommendations
