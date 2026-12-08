"""FR-5: Проверка ответов и FR-7: формирование рекомендаций."""
from typing import List, Optional

def check_answers(questions: list, user_answers: List[Optional[int]]) -> dict:
    """Проверка ответов закрытого типа (FR-5)."""
    correct = 0
    details = []
    topic_errors = {}

    for i, q in enumerate(questions):
        user_ans = user_answers[i] if i < len(user_answers) else None
        is_correct = user_ans == q["correct"]
        if is_correct:
            correct += 1
        else:
            topic_errors[q["topic"]] = topic_errors.get(q["topic"], 0) + 1
        details.append({
            "q": q["q"],
            "opts": q["opts"],
            "correct": q["correct"],
            "userAnswer": user_ans,
            "isCorrect": is_correct,
            "topic": q["topic"],
            "explanation": q["explanation"],
        })

    total = len(questions)
    percent = round((correct / total) * 100) if total > 0 else 0
    # FR-7: слабые темы, отсортированные по количеству ошибок
    weak_topics = [t for t, _ in sorted(topic_errors.items(), key=lambda x: -x[1])]

    return {
        "correct": correct,
        "total": total,
        "percent": percent,
        "weak_topics": weak_topics,
        "details": details,
    }