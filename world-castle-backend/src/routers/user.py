import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Sequence

from database import get_db
from schemas.user import UserRead, UserCreate, UserLogin, UserLoginResponse, UserCreateDB
from schemas.tour_operator import TourOperatorRead, BaseTourOperator
from repos.user import UserRepo
from repos.traveler import TravelerRepo
from repos.tour_operator import TourOperatorRepo
from security import Security, get_current_user

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

router = APIRouter()
security_schema = HTTPBearer()

UPLOAD_DIR = "uploads/profile_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/me")
async def get_me(user: UserRead = Depends(get_current_user), token: HTTPAuthorizationCredentials = Depends(security_schema)):
    """Получает активного пользователя."""
    return {"user": user, "access_token": token.credentials}

@router.post("/register")
async def create_user(user: UserCreate, db: AsyncSession = Depends(get_db)) -> UserRead:
    """Создает нового пользователя."""
    existing_user = await UserRepo(db).get_user_by_email(user.email)
    if existing_user:
        raise HTTPException(status_code=409, detail="Пользователь с таким e-mail уже существует!")

    hashed_password = Security.get_password_hash(user.password)
    user_data = user.model_dump()
    user_data.pop("password")
    user_data["password_hash"] = hashed_password
    user_data["profile-image-path"] = None
    user_db_object = UserCreateDB.model_validate(user_data)

    created_user = await UserRepo(db).create_user(user_db_object)
    
    try:
        if user.role == "traveler":
            await TravelerRepo(db).create_traveler(created_user.id)
        elif user.role == "tour operator":
            await TourOperatorRepo(db).create_tour_operator(created_user.id)
    except Exception:
        await db.rollback()
        await UserRepo(db).delete_user(created_user.id)
        raise HTTPException(status_code=500, detail="Не удалось завершить регистрацию пользователя.")

    await db.commit()
    await db.refresh(created_user)
    return created_user

@router.post("/login")
async def login_user(login_data: UserLogin, db: AsyncSession = Depends(get_db)) -> UserLoginResponse:
    """Выполнение входа в учетную запись."""
    found_user = await UserRepo(db).get_user_by_email(login_data.email)
    if not found_user or not Security.verify_password(login_data.password, found_user.password_hash):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль!")
    
    user_access_token = Security.create_access_token({"user_id": found_user.id})

    return UserLoginResponse(
        email = found_user.email,
        id = found_user.id,
        username = found_user.username,
        profile_image_path = found_user.profile_image_path,
        role = found_user.role,
        access_token = user_access_token,
        token_type = ""
    )

@router.get("")
async def get_all_users(db: AsyncSession = Depends(get_db)) -> Sequence[UserRead]:
    """Получает всех существующих пользователей."""
    return await UserRepo(db).get_all_users()

@router.post("/photo")
async def add_photo(profile_image: UploadFile, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> UserRead:
    """Добавляет фото профиля."""
    if not profile_image.filename:
        raise HTTPException(status_code=400, detail="Файл не выбран!")
    
    destination = os.path.join(UPLOAD_DIR, profile_image.filename)
    with open(destination, "wb") as dir:
        shutil.copyfileobj(profile_image.file, dir)
    profile_image_path = f"uploads/profile_images/{profile_image.filename}"

    return await UserRepo(db).add_photo(user, profile_image_path)

@router.get("/{user_id}")
async def get_user_by_id(user_id: int, db: AsyncSession = Depends(get_db)) -> UserRead:
    """Получает пользователя по ID."""
    user = await UserRepo(db).get_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден!")
    return user

@router.get("/tour-operator/{user_id}")
async def get_tour_operator_info(user_id: int, db: AsyncSession = Depends(get_db)) -> TourOperatorRead:
    """Возвращает информацию о туроператоре."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user_id)
    if not tour_operator:
        raise HTTPException(status_code=404, detail="Туроператор не найден!")
    return tour_operator

@router.put("/tour-operator/update")
async def update_tour_operator_info(new_info: BaseTourOperator, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> TourOperatorRead:
    """Позволяет изменить информацию о туроператоре."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user.id)
    if not tour_operator:
        raise HTTPException(status_code=404, detail="Туроператор не найден!")
    return await TourOperatorRepo(db).update_tour_operator(tour_operator, new_info)
