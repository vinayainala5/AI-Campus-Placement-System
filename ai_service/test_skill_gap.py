
from skill_gap_analyzer import analyze_skill_gap

missing_skills = ["Java", "REST API"]

result = analyze_skill_gap(missing_skills)

print("Skill Gap Analysis Results")

for skill, topics in result.items():

    print("\nMissing Skill:", skill)

    print("Recommended Topics:")

    for topic in topics:
        print("-", topic)
