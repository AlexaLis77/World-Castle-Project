from fastapi import APIRouter, Depends, UploadFile, Form, File, HTTPException
from typing import Sequence, Optional
from sqlalchemy.ext.asyncio import AsyncSession
import os
import shutil
import json

from database import get_db
from security import get_current_user

from schemas.user import UserRead
from schemas.tour import TourGetResponse, TourRead, TourCreate
from schemas.tour_photo import TourPhotoRead

from repos.tour import TourRepo
from repos.tour_operator import TourOperatorRepo
from repos.tour_photo import TourPhotoRepo


router = APIRouter()

UPLOAD_DIR = "uploads/tour_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("")
async def get_tours(db: AsyncSession = Depends(get_db)) -> Sequence[TourGetResponse]:
    """Получает все доступные туры."""
    return await TourRepo(db).get_all_tours()

@router.get("/photos")
async def get_all_tour_photos(db: AsyncSession = Depends(get_db)) -> Sequence[TourPhotoRead]:
    """Получает фото, загруженные к турам."""
    return await TourPhotoRepo(db).get_all_tour_photos()

@router.get("/{user_id}")
async def get_tours_per_tour_operator(user_id: int, db: AsyncSession = Depends(get_db)) -> Sequence[TourGetResponse]:
    """Получает туры, созданные определенным туроператором."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user_id)
    if not tour_operator:
        raise HTTPException(status_code=404, detail="Туроператор не найден!")
    return await TourRepo(db).get_tours_per_operator(tour_operator.id)

@router.get("/{user_id}/photos")
async def get_tour_photos_per_tour_operator(user_id: int, db: AsyncSession = Depends(get_db)) -> Sequence[TourPhotoRead]:
    """Возвращает фото, загруженные пользователем к турам."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user_id)
    if not tour_operator:
        raise HTTPException(status_code=404, detail="Туроператор не найден!")
    return await TourPhotoRepo(db).get_all_tour_photos_per_operator(tour_operator.id)

@router.post("/{user_id}")
async def create_tour(user_id: int, tour_data: str = Form(...), photos: Optional[list[UploadFile]] = File(None), user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> TourRead | None:
    """Создает новый тур."""
    tour_data_obj = TourCreate(**json.loads(tour_data))
    
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user_id)
    if not tour_operator:
        raise HTTPException(status_code=404, detail="Туроператор не найден!")

    saved_files = []
    try:
        new_tour = await TourRepo(db).create_tour(tour_data_obj, tour_operator.id)
        if photos:
            for photo in photos:
                if photo.filename:
                    destination = os.path.join(UPLOAD_DIR, photo.filename)
                    with open (destination, "wb") as dir:
                        shutil.copyfileobj(photo.file, dir)
                    saved_files.append(destination)
                    photo_url = f"uploads/tour_images/{photo.filename}"
                    await TourPhotoRepo(db).add_photo_to_tour(new_tour.id, tour_operator.id, photo_url)
        
        await db.commit()
        await db.refresh(new_tour)
        return new_tour
    
    except Exception:
        await db.rollback()
        for file_path in saved_files:
            if os.path.exists(file_path):
                os.remove(file_path)
        raise HTTPException(status_code=500, detail="Не удалось создать тур!")
    
@router.delete("/{tour_id}/delete")
async def delete_tour(tour_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Удаляет существующий тур."""
    tour = await TourRepo(db).get_tour_by_id(tour_id)
    if not tour:
        raise HTTPException(status_code=404, detail="Тур не найден.")
    return await TourRepo(db).delete_tour(tour)
