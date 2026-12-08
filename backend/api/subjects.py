"""FR-2, FR-9: Справочники предметов и администрирование."""
from fastapi import APIRouter, HTTPException, Query
from models.schemas import Subject
from services.storage import get_subjects, save_subjects

router = APIRouter()

@router.get("/", response_model=list[Subject])
def list_subjects():
    return get_subjects()

@router.post("/", response_model=Subject)
def add_subject(subject: Subject):
    subjects = get_subjects()
    new_id = max((s["id"] for s in subjects), default=0) + 1
    new_subject = {"id": new_id, "name": subject.name, "topics": subject.topics}
    subjects.append(new_subject)
    save_subjects(subjects)
    return Subject(**new_subject)

@router.delete("/{subject_id}")
def delete_subject(subject_id: int):
    subjects = get_subjects()
    new_subjects = [s for s in subjects if s["id"] != subject_id]
    if len(new_subjects) == len(subjects):
        raise HTTPException(404, "Предмет не найден")
    save_subjects(new_subjects)
    return {"ok": True}