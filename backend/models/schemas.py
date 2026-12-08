"""Pydantic-схемы данных."""
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from enum import Enum

class Role(str, Enum):
    student = "student"
    admin = "admin"

class UserRegister(BaseModel):
    email: str
    password: str
    consent: bool

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    email: str
    role: Role

class Subject(BaseModel):
    id: int
    name: str
    topics: List[str]

class Question(BaseModel):
    q: str
    opts: List[str]
    correct: int
    topic: str
    explanation: str

class ExamStart(BaseModel):
    subject_id: int
    exam_type: str  # 'exam' или 'zachet'
    topic: Optional[str] = None
    source: str = "topic"  # 'topic' или 'file'

class ExamSubmit(BaseModel):
    session_id: str
    answers: List[Optional[int]]
    time_spent: int

class ExamResult(BaseModel):
    percent: int
    correct: int
    total: int
    time_spent: int
    passed: bool
    weak_topics: List[str]
    details: List[dict]