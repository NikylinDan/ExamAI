"""FR-1: Регистрация и авторизация."""
import base64
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException
from models.schemas import UserRegister, UserLogin, UserResponse
from services.storage import get_users, save_users

router = APIRouter()

# Простое хранилище сессий (в памяти)
sessions = {}

def _hash(password: str) -> str:
    return base64.b64encode(password.encode()).decode()

@router.post("/register", response_model=UserResponse)
def register(data: UserRegister):
    if not data.email or not data.password:
        raise HTTPException(400, "Заполните все поля")
    if len(data.password) < 4:
        raise HTTPException(400, "Пароль должен быть не короче 4 символов")
    if not data.consent:
        raise HTTPException(400, "Необходимо согласие на обработку ПД (152-ФЗ)")
    if "@" not in data.email:
        raise HTTPException(400, "Некорректный email")

    users = get_users()
    if any(u["email"] == data.email for u in users):
        raise HTTPException(400, "Пользователь с таким email уже существует")

    users.append({
        "email": data.email,
        "passwordHash": _hash(data.password),
        "role": "student",
        "consent": True,
        "createdAt": datetime.utcnow().isoformat(),
    })
    save_users(users)
    return UserResponse(email=data.email, role="student")

@router.post("/login")
def login(data: UserLogin):
    users = get_users()
    user = next((u for u in users if u["email"] == data.email
                 and u["passwordHash"] == _hash(data.password)), None)
    if not user:
        raise HTTPException(401, "Неверный email или пароль")
    token = str(uuid.uuid4())
    sessions[token] = user["email"]
    return {"token": token, "email": user["email"], "role": user["role"]}

@router.post("/logout")
def logout(token: str):
    sessions.pop(token, None)
    return {"ok": True}

@router.get("/me")
def me(token: str):
    email = sessions.get(token)
    if not email:
        raise HTTPException(401, "Не авторизован")
    users = get_users()
    user = next((u for u in users if u["email"] == email), None)
    if not user:
        raise HTTPException(404, "Пользователь не найден")
    return UserResponse(email=user["email"], role=user["role"])