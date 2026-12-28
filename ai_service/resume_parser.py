
import pymupdf
from docx import Document


# Extract text from PDF
def extract_pdf_text(file_path):

    text = ""

    pdf = pymupdf.open(file_path)

    for page in pdf:
        text += page.get_text()

    pdf.close()

    return text


# Extract text from DOCX
def extract_docx_text(file_path):

    document = Document(file_path)

    text = ""

    for paragraph in document.paragraphs:
        text += paragraph.text + "\n"

    return text


# Select extraction method based on file type
def extract_resume_text(file_path):

    if file_path.lower().endswith(".pdf"):
        return extract_pdf_text(file_path)

    elif file_path.lower().endswith(".docx"):
        return extract_docx_text(file_path)

    else:
        raise ValueError("Only PDF and DOCX files are supported!")

from skill_extractor import extract_skills


def analyze_resume(file_path):

    resume_text = extract_resume_text(file_path)

    skills = extract_skills(resume_text)

    return {
        "total_characters": len(resume_text),
        "total_skills": len(skills),
        "skills": skills
    }
