from fastapi import APIRouter, Depends, UploadFile, Form, File, HTTPException
from typing import Sequence, Optional
from sqlalchemy.ext.asyncio import AsyncSession
import os
import shutil
import json

from database import get_db
from security import get_current_user

from schemas.user import UserRead
from schemas.travel import TravelGetResponse, TravelCreate, TravelRead
from schemas.travel_photo import TravelPhotoRead
from repos.travel import TravelRepo
from repos.traveler import TravelerRepo
from repos.travel_photo import TravelPhotoRepo


router = APIRouter()

UPLOAD_DIR = "uploads/travel_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("/{user_id}")
async def get_travels_per_traveler(user_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[TravelGetResponse]:
    """Получает путешествия, созданные пользователем."""
    traveler = await TravelerRepo(db).get_traveler(user_id)
    if not traveler:
        raise HTTPException(status_code=404, detail="Путешественник не найден!")
    return await TravelRepo(db).get_travels(traveler.id)

@router.get("/{user_id}/photos")
async def get_travel_photos(user_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[TravelPhotoRead]:
    """Возвращает фото, загруженные пользователем к постам о путешествиях."""
    traveler = await TravelerRepo(db).get_traveler(user_id)
    if not traveler:
        raise HTTPException(status_code=404, detail="Путешественник не найден!")
    return await TravelPhotoRepo(db).get_all_travel_photos(traveler.id)

@router.post("/create")
async def create_travel(travel_data: str = Form(...), photos: Optional[list[UploadFile]] = File(None), user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> TravelRead:
    """Создает новое путешествие."""
    travel_data_obj = TravelCreate(**json.loads(travel_data))
    
    traveler = await TravelerRepo(db).get_traveler(user.id)
    if not traveler:
        raise HTTPException(status_code=404, detail="Путешественник не найден!")

    saved_files = []
    try:
        new_travel = await TravelRepo(db).create_travel(travel_data_obj, traveler.id)
        if photos:
            for photo in photos:
                if photo.filename:
                    destination = os.path.join(UPLOAD_DIR, photo.filename)
                    with open (destination, "wb") as dir:
                        shutil.copyfileobj(photo.file, dir)
                    saved_files.append(destination)
                    photo_url = f"uploads/travel_images/{photo.filename}"
                    await TravelPhotoRepo(db).add_photo_to_travel(new_travel.id, traveler.id, photo_url)
                    
        
        await db.commit()
        await db.refresh(new_travel)
        return new_travel

    except Exception as e:
        print(f"Ошибка при создании путешествия: {e}")
        await db.rollback()
        for file_path in saved_files:
            if os.path.exists(file_path):
                os.remove(file_path)
        raise HTTPException(status_code=500, detail="Не удалось создать путешествие!")

@router.delete("/{travel_id}/delete")
async def delete_travel(travel_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Удаляет существующее путешествие."""
    travel = await TravelRepo(db).get_travel_by_id(travel_id)
    if not travel:
        raise HTTPException(status_code=404, detail="Путешествие не найдено.")
    return await TravelRepo(db).delete_travel(travel)

