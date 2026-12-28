
import re

# Skills our system can identify
SKILLS = [
    "Python",
    "Java",
    "C",
    "C++",
    "JavaScript",
    "HTML",
    "CSS",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "SQL",
    "MySQL",
    "PostgreSQL",
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "NLP",
    "Data Science",
    "Pandas",
    "NumPy",
    "TensorFlow",
    "PyTorch",
    "FastAPI",
    "Django",
    "Flask",
    "REST API",
    "Git",
    "GitHub",
    "AWS",
    "Docker",
    "Bootstrap",
    "Streamlit"
]


def extract_skills(resume_text):

    found_skills = []

    text = resume_text.lower()

    for skill in SKILLS:

        pattern = r'(?<![a-z0-9])' + re.escape(skill.lower()) + r'(?![a-z0-9])'

        if re.search(pattern, text):
            found_skills.append(skill)

    return found_skills
