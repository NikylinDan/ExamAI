"""Служба интеграции с ИИ (п. 5.4, NFR-2: fallback-режим)."""
import random
from services.question_bank import QUESTIONS_BANK

def generate_questions(subject: str, topic: str, source_text: str = None) -> list:
    """
    FR-3: Генерация вопросов.
    В MVP используется встроенный банк (fallback по NFR-2).
    В полной версии здесь будет вызов внешнего ИИ-API с таймаутом.
    """
    # TODO (полная версия): запрос к внешнему AI_API_URL с таймаутом AI_TIMEOUT.
    # При недоступности API — падаем в _fallback ниже (NFR-2).
    return _fallback(subject, topic)

def _fallback(subject: str, topic: str) -> list:
    """Резервный режим: берём вопросы из встроенного банка (NFR-2)."""
    subject_bank = QUESTIONS_BANK.get(subject, {})
    questions = subject_bank.get(topic, [])

    # Если точной темы нет — берём любые вопросы по предмету
    if not questions:
        all_qs = []
        for t_qs in subject_bank.values():
            all_qs.extend(t_qs)
        questions = all_qs

    # Если предмета нет в банке — берём всё подряд (крайний fallback)
    if not questions:
        for s_bank in QUESTIONS_BANK.values():
            for t_qs in s_bank.values():
                all_qs = t_qs
                if all_qs:
                    questions = list(all_qs)
                    break
            if questions:
                break

    random.shuffle(questions)
    return questions[:4]