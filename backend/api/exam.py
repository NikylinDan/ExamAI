"""FR-3, FR-4: Генерация вопросов и симуляция экзамена."""
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException
from models.schemas import ExamStart, ExamSubmit, ExamResult
from services.storage import get_subjects, get_history, append_history
from services.ai_generator import generate_questions
from services.checker import check_answers
from config import EXAM_SETTINGS

router = APIRouter()

# Активные сессии экзаменов (в памяти; в полной версии — в Redis/БД)
active_sessions = {}


@router.post("/start")
def start_exam(data: ExamStart, email: str = "student@edu.ru"):
    """FR-3: Генерация вопросов по теме/конспекту."""
    print(f"📥 Запрос на генерацию: subject_id={data.subject_id}, topic={data.topic}")

    subjects = get_subjects()
    subject = next((s for s in subjects if s["id"] == data.subject_id), None)

    if not subject:
        print(f"❌ Предмет не найден: {data.subject_id}")
        raise HTTPException(404, f"Предмет с ID {data.subject_id} не найден")

    # FR-3: ИИ-генерация (с fallback по NFR-2)
    topic = data.topic or (subject["topics"][0] if subject["topics"] else None)

    if not topic:
        raise HTTPException(400, "Не указана тема для генерации вопросов")

    print(f"🤖 Генерация вопросов для темы: {topic}")
    questions = generate_questions(subject["name"], topic)

    if not questions:
        print(f"❌ Вопросы не найдены для темы: {topic}")
        raise HTTPException(400, f"Для темы '{topic}' нет вопросов в банке. Выберите другую тему.")

    settings = EXAM_SETTINGS.get(data.exam_type, EXAM_SETTINGS["exam"])
    session_id = str(uuid.uuid4())

    active_sessions[session_id] = {
        "email": email,
        "subject": subject["name"],
        "topic": topic,
        "exam_type": data.exam_type,
        "questions": questions,
        "time_limit": settings["time"],
        "fixes_limit": settings["fixes"],
        "started_at": datetime.utcnow().isoformat(),
    }

    print(f"✅ Создана сессия {session_id} с {len(questions)} вопросами")

    return {
        "session_id": session_id,
        "subject": subject["name"],
        "topic": topic,
        "time_limit": settings["time"],
        "fixes_limit": settings["fixes"],
        "questions": [{
            "id": i,
            "q": q["q"],
            "opts": q["opts"],
            "topic": q["topic"],
        } for i, q in enumerate(questions)],
    }


@router.post("/submit", response_model=ExamResult)
def submit_exam(data: ExamSubmit):
    """FR-5, FR-6, FR-7: Проверка и результаты."""
    session = active_sessions.get(data.session_id)
    if not session:
        raise HTTPException(404, "Сессия не найдена или истекла")

    result = check_answers(session["questions"], data.answers)
    passed = result["percent"] >= (60 if session["exam_type"] == "exam" else 50)

    # Сохраняем в историю
    append_history({
        "email": session["email"],
        "date": datetime.utcnow().isoformat(),
        "subject": session["subject"],
        "topic": session["topic"],
        "exam_type": session["exam_type"],
        "percent": result["percent"],
        "correct": result["correct"],
        "total": result["total"],
        "time_spent": data.time_spent,
        "passed": passed,
    })

    # Очищаем сессию
    active_sessions.pop(data.session_id, None)

    return ExamResult(
        percent=result["percent"],
        correct=result["correct"],
        total=result["total"],
        time_spent=data.time_spent,
        passed=passed,
        weak_topics=result["weak_topics"],
        details=result["details"],
    )