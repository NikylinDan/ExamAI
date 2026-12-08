"""Конфигурация приложения."""
from pathlib import Path

BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"

# Файлы хранилища (п. 5.4, 5.6)
USERS_FILE = DATA_DIR / "users.json"
SUBJECTS_FILE = DATA_DIR / "subjects.json"
QUESTIONS_FILE = DATA_DIR / "questions.json"
HISTORY_FILE = DATA_DIR / "history.json"

# Настройки ИИ-API (NFR-2: fallback при недоступности)
AI_API_URL = "https://api.example.com/v1/generate"
AI_API_KEY = "test-key"
AI_TIMEOUT = 10

# Настройки экзаменов
EXAM_SETTINGS = {
    "exam": {"time": 15 * 60, "fixes": 2},
    "zachet": {"time": 10 * 60, "fixes": 1},
}