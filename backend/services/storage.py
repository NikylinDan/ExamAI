"""Работа с файловым хранилищем JSON/CSV (п. 5.4, 5.6)."""
import json
from pathlib import Path
from config import DATA_DIR, USERS_FILE, SUBJECTS_FILE, QUESTIONS_FILE, HISTORY_FILE

# Fallback-данные (NFR-2: резервный режим при отсутствии файлов)
FALLBACK_SUBJECTS = [
    {"id": 1, "name": "Базы данных и SQL",
     "topics": ["Нормализация отношений (1НФ, 2НФ, 3НФ) и индексы",
                "Транзакции, уровни изоляции и ACID",
                "Сложные SQL-запросы и JOIN"]},
    {"id": 2, "name": "Операционные системы",
     "topics": ["Процессы и потоки", "Управление памятью", "Файловые системы"]},
    {"id": 3, "name": "Программная инженерия",
     "topics": ["Жизненный цикл разработки", "Методологии (Agile, Scrum)", "Тестирование ПО"]},
    {"id": 4, "name": "Информационная безопасность",
     "topics": ["Криптография", "Сетевая безопасность", "Аутентификация и авторизация"]},
]

def ensure_dirs():
    """Создаёт папку data, если её нет."""
    DATA_DIR.mkdir(exist_ok=True)
    print(f"✅ Папка {DATA_DIR} существует или создана")

def read_json(path: Path, default=None):
    """Читает JSON-файл, возвращает default при ошибке."""
    if default is None:
        default = []
    if not path.exists():
        print(f"⚠️ Файл {path.name} не найден, используется fallback")
        return default
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        if not data:
            print(f"⚠️ Файл {path.name} пустой, используется fallback")
            return default
        return data
    except Exception as e:
        print(f"❌ Ошибка чтения {path.name}: {e}, используется fallback")
        return default

def write_json(path: Path, data):
    """Записывает данные в JSON-файл."""
    try:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"✅ Данные сохранены в {path.name}")
    except Exception as e:
        print(f"❌ Ошибка записи {path.name}: {e}")

# ---------- Пользователи ----------
def get_users(): return read_json(USERS_FILE, [])
def save_users(users): write_json(USERS_FILE, users)

# ---------- Предметы (с fallback) ----------
def get_subjects():
    """Возвращает список предметов. При отсутствии файла — fallback."""
    subjects = read_json(SUBJECTS_FILE, [])
    if not subjects:
        print("⚠️ Предметы не найдены в файле, используется fallback-режим (NFR-2)")
        return FALLBACK_SUBJECTS
    return subjects

def save_subjects(subjects): write_json(SUBJECTS_FILE, subjects)

# ---------- Вопросы ----------
def get_questions(): return read_json(QUESTIONS_FILE, {})
def save_questions(q): write_json(QUESTIONS_FILE, q)

# ---------- История ----------
def get_history(): return read_json(HISTORY_FILE, [])
def save_history(h): write_json(HISTORY_FILE, h)
def append_history(record):
    h = get_history()
    h.append(record)
    save_history(h)

# ---------- Инициализация ----------
def init_storage():
    """Создаёт файлы данных при первом запуске."""
    ensure_dirs()

    # Инициализация пользователей
    if not USERS_FILE.exists():
        import base64
        write_json(USERS_FILE, [{
            "email": "admin@edu.ru",
            "passwordHash": base64.b64encode(b"admin").decode(),
            "role": "admin",
            "consent": True
        }])
        print("✅ Файл users.json создан")

    # Инициализация предметов
    if not SUBJECTS_FILE.exists():
        write_json(SUBJECTS_FILE, FALLBACK_SUBJECTS)
        print("✅ Файл subjects.json создан с fallback-данными")

    # Инициализация вопросов
    if not QUESTIONS_FILE.exists():
        write_json(QUESTIONS_FILE, _default_questions())
        print("✅ Файл questions.json создан")

    # Инициализация истории
    if not HISTORY_FILE.exists():
        write_json(HISTORY_FILE, [])
        print("✅ Файл history.json создан")

def _default_questions():
    """Резервный банк вопросов (NFR-2: fallback)."""
    return {
        "Базы данных и SQL": {
            "Нормализация отношений (1НФ, 2НФ, 3НФ) и индексы": [
                {"q": "Что такое первая нормальная форма (1НФ)?",
                 "opts": ["Все атрибуты атомарны", "Есть функциональные зависимости",
                          "Нет транзитивных зависимостей", "Есть составные ключи"],
                 "correct": 0, "topic": "Нормализация",
                 "explanation": "1НФ требует, чтобы все атрибуты отношения были атомарными."},
                {"q": "Какая нормальная форма устраняет транзитивные зависимости?",
                 "opts": ["1НФ", "2НФ", "3НФ", "НФБК"],
                 "correct": 2, "topic": "Нормализация",
                 "explanation": "3НФ требует отсутствия транзитивных зависимостей."},
                {"q": "Что такое B-дерево?",
                 "opts": ["Структура данных для индексов", "Тип SQL-запроса",
                          "Метод нормализации", "Тип транзакции"],
                 "correct": 0, "topic": "Индексы",
                 "explanation": "B-дерево — сбалансированная древовидная структура для индексов."},
                {"q": "Какой индекс создаётся на PRIMARY KEY?",
                 "opts": ["Уникальный кластерный", "Полнотекстовый",
                          "Составной", "Хешированный"],
                 "correct": 0, "topic": "Индексы",
                 "explanation": "На PRIMARY KEY автоматически создаётся уникальный индекс."},
            ],
            "Транзакции, уровни изоляции и ACID": [
                {"q": "Что означает A в ACID?",
                 "opts": ["Atomicity", "Availability", "Authentication", "Acceleration"],
                 "correct": 0, "topic": "ACID",
                 "explanation": "A — Atomicity: транзакция выполняется целиком или не выполняется."},
                {"q": "Какой уровень изоляции допускает фантомное чтение?",
                 "opts": ["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"],
                 "correct": 1, "topic": "Уровни изоляции",
                 "explanation": "Read Committed защищает от грязного, но допускает фантомное чтение."},
                {"q": "Что такое rollback?",
                 "opts": ["Отмена изменений транзакции", "Сохранение изменений",
                          "Блокировка таблицы", "Создание копии"],
                 "correct": 0, "topic": "Транзакции",
                 "explanation": "ROLLBACK отменяет все изменения текущей транзакции."},
                {"q": "Какое свойство ACID гарантирует сохранность после COMMIT?",
                 "opts": ["Атомарность", "Согласованность", "Изолированность", "Долговечность"],
                 "correct": 3, "topic": "ACID",
                 "explanation": "Durability — после COMMIT изменения сохраняются даже при сбое."},
            ],
            "Сложные SQL-запросы и JOIN": [
                {"q": "Какой JOIN возвращает все строки из левой таблицы?",
                 "opts": ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "CROSS JOIN"],
                 "correct": 1, "topic": "JOIN",
                 "explanation": "LEFT JOIN возвращает все строки левой таблицы."},
                {"q": "Что делает GROUP BY?",
                 "opts": ["Группирует строки", "Сортирует", "Фильтрует", "Объединяет"],
                 "correct": 0, "topic": "GROUP BY",
                 "explanation": "GROUP BY группирует строки для агрегатных функций."},
                {"q": "Какая агрегатная функция игнорирует NULL?",
                 "opts": ["COUNT(*)", "COUNT(column)", "SUM", "Все перечисленные"],
                 "correct": 3, "topic": "Агрегатные функции",
                 "explanation": "Все агрегатные функции (кроме COUNT(*)) игнорируют NULL."},
                {"q": "Что такое подзапрос?",
                 "opts": ["SELECT внутри SELECT", "Тип индекса",
                          "Вид транзакции", "Оператор JOIN"],
                 "correct": 0, "topic": "Подзапросы",
                 "explanation": "Подзапрос — SELECT, вложенный в другой SQL-запрос."},
            ],
        },
    }
