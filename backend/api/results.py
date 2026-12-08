"""FR-6, FR-7: История и агрегированная статистика."""
from fastapi import APIRouter
from services.storage import get_history

router = APIRouter()

@router.get("/history")
def user_history(email: str):
    """История попыток пользователя."""
    all_h = get_history()
    return [h for h in all_h if h.get("email") == email]

@router.get("/stats")
def aggregated_stats():
    """FR-9: Агрегированная статистика для администратора."""
    all_h = get_history()
    total = len(all_h)
    if total == 0:
        return {"total": 0, "avg_percent": 0, "pass_rate": 0}
    avg_percent = round(sum(h["percent"] for h in all_h) / total)
    pass_rate = round(sum(1 for h in all_h if h["passed"]) / total * 100)
    return {
        "total_attempts": total,
        "avg_percent": avg_percent,
        "pass_rate": pass_rate,
    }