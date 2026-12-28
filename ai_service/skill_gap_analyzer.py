
def analyze_skill_gap(missing_skills):

    learning_recommendations = {

        "Python": [
            "Python basics",
            "Functions and modules",
            "OOP concepts",
            "File handling"
        ],

        "Java": [
            "Java basics",
            "OOP concepts",
            "Collections",
            "Exception handling"
        ],

        "SQL": [
            "SQL queries",
            "Joins",
            "Group By and Having",
            "Subqueries"
        ],

        "React": [
            "React components",
            "Props and State",
            "React Hooks",
            "API integration"
        ],

        "REST API": [
            "HTTP methods",
            "HTTP status codes",
            "JSON",
            "REST API development"
        ],

        "MongoDB": [
            "MongoDB basics",
            "CRUD operations",
            "Collections and Documents",
            "Mongoose"
        ],

        "Machine Learning": [
            "Machine Learning basics",
            "Supervised Learning",
            "Unsupervised Learning",
            "Model evaluation"
        ]
    }

    recommendations = {}

    for skill in missing_skills:

        if skill in learning_recommendations:

            recommendations[skill] = learning_recommendations[skill]

        else:

            recommendations[skill] = [
                "Learn " + skill + " fundamentals",
                "Practice with small projects"
            ]

    return recommendations
