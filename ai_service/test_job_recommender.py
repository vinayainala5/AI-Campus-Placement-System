
from job_recommender import recommend_jobs

resume_skills = [
    "Python",
    "React",
    "SQL",
    "MongoDB"
]

jobs = [

    {
        "companyName": "TCS",
        "jobRole": "Python Developer",
        "package": 4.5,
        "requiredSkills": [
            "Python",
            "SQL",
            "Django"
        ]
    },

    {
        "companyName": "Infosys",
        "jobRole": "Full Stack Developer",
        "package": 5.0,
        "requiredSkills": [
            "Python",
            "React",
            "SQL",
            "MongoDB"
        ]
    },

    {
        "companyName": "Wipro",
        "jobRole": "Java Developer",
        "package": 4.0,
        "requiredSkills": [
            "Java",
            "Spring Boot",
            "SQL"
        ]
    }

]

result = recommend_jobs(resume_skills, jobs)

print("Recommended Jobs")

for job in result:

    print("\nCompany:", job["companyName"])

    print("Job Role:", job["jobRole"])

    print("Match Percentage:", job["matchPercentage"], "%")

    print("Matched Skills:", job["matchedSkills"])
