import json
import re

from groq import Groq
from config import GROQ_API_KEY, GROQ_MODEL


class RecommendationEngine:

    LESSONS = {
        "python loops": [
            "Introduction to Loops",
            "For Loops in Python",
            "While Loops in Python",
            "Break and Continue Statements",
            "Nested Loops"
        ],
        "python functions": [
            "Introduction to Functions",
            "Function Parameters and Arguments",
            "Return Statements",
            "Lambda Functions"
        ],
        "python variables": [
            "Python Variables",
            "Data Types",
            "Type Conversion",
            "Variable Scope"
        ],
        "python conditions": [
            "Conditional Statements",
            "If and Else",
            "Elif Statements",
            "Logical Operators"
        ],
        "python lists": [
            "Introduction to Lists",
            "List Indexing and Slicing",
            "List Methods",
            "List Iteration"
        ]
    }

    def __init__(self):
        self.client = (
            Groq(api_key=GROQ_API_KEY)
            if GROQ_API_KEY else None
        )
        self.model = GROQ_MODEL

    def _get_learning_level(self, average_score: float) -> str:
        if average_score < 40:
            return "beginner"
        elif average_score < 75:
            return "intermediate"
        return "advanced"

    def _generate_lessons(
        self,
        topic: str,
        average_score: float
    ) -> list:

        if not self.client:
            raise ValueError("Groq API is unavailable.")

        level = self._get_learning_level(average_score)

        prompt = f"""
You are an intelligent personalized learning assistant.

Generate exactly five lesson recommendations.

Student topic: {topic}
Student average score: {average_score}%
Learning level: {level}

Requirements:
1. Recommend lessons directly related to the given topic.
2. Support Python, C, C++, Java, SQL and non-programming subjects.
3. Identify the subject and programming language from the topic.
4. For beginners, focus on fundamentals and basic examples.
5. For intermediate learners, focus on practical applications.
6. For advanced learners, focus on complex concepts and applications.
7. Avoid unrelated lessons and repeated titles.
8. Arrange lessons in a logical learning sequence.
9. Do not assume the topic is Python.

Return only valid JSON in this format:

{{
    "lessons": [
        "Lesson 1",
        "Lesson 2",
        "Lesson 3",
        "Lesson 4",
        "Lesson 5"
    ]
}}
"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": "You generate accurate, personalized learning paths."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2,
            max_completion_tokens=800
        )

        content = response.choices[0].message.content or ""

        match = re.search(r"\{.*\}", content, re.DOTALL)

        if not match:
            raise ValueError("Invalid recommendation response.")

        data = json.loads(match.group())

        lessons = data.get("lessons", [])

        if (
            not isinstance(lessons, list)
            or len(lessons) != 5
            or not all(
                isinstance(item, str) and item.strip()
                for item in lessons
            )
        ):
            raise ValueError("Invalid lesson recommendations.")

        return [lesson.strip() for lesson in lessons]

    def recommend_lessons(self, weak_topics: list) -> list:
        recommendations = []

        for item in weak_topics:
            topic = item["topic"].strip().lower()
            average_score = item["average_score"]

            fallback_lessons = self.LESSONS.get(
                topic,
                [
                    f"Introduction to {topic.title()}",
                    f"Fundamentals of {topic.title()}"
                ]
            )

            try:
                lessons = self._generate_lessons(
                    topic,
                    average_score
                )
            except Exception:
                lessons = fallback_lessons

            recommendations.append({
                "topic": topic,
                "average_score": average_score,
                "recommended_lessons": lessons
            })

        return recommendations