import os
import shutil

from fastapi import APIRouter, Depends, Query, Form, HTTPException
from typing import Sequence, Optional, Annotated
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.location import LocationRead, LocationUpdate, LocationCreateDB, LocationCreate
from schemas.comment import CommentCreate, CommentRead, CommentGetResponse
from schemas.user import UserRead
from repos.location import LocationRepo
from repos.comment import CommentRepo
from security import get_current_user


router = APIRouter()

UPLOAD_DIR = "uploads/location_title_images"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.get("")
async def get_all_locations(db: AsyncSession = Depends(get_db)) -> Sequence[LocationRead]:
    """Возвращает все локации."""
    return await LocationRepo(db).get_all_locations()

@router.get("/search")
async def search_locations(search_query: Optional[str] = None, country: Optional[list[str]] = Query(None), location_status: Optional[list[str]] = Query(None), db: AsyncSession = Depends(get_db)) -> Sequence[LocationRead]:
    """Поиск локаций по заданным параметрам."""
    found_locations = await LocationRepo(db).search_locations(search_query, country, location_status)
    return found_locations

@router.get("/filters")
async def get_filters(db: AsyncSession = Depends(get_db)):
    """Возвращает фильтры для поиска."""
    return await LocationRepo(db).get_filters()

@router.post("")
async def create_location(location: Annotated[LocationCreate, Form()], user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> LocationRead:
    """Создает новую локацию."""
    location_data = location.model_dump()
    location_data.pop("title_image")

    saved_file = ""
    if location.title_image.filename:
        destination = os.path.join(UPLOAD_DIR, location.title_image.filename)
        with open(destination, "wb") as dir:
            shutil.copyfileobj(location.title_image.file, dir)
        saved_file = destination
        title_image_path = f"uploads/location_title_images/{location.title_image.filename}"
        location_data["title_image_path"] = title_image_path
    else:
        location_data["title_image_path"] = ""

    try:
        location_db_object = LocationCreateDB.model_validate(location_data)
        return await LocationRepo(db).create_location(location_db_object, user.id)
    except Exception:
        if saved_file and os.path.exists(saved_file):
            os.remove(saved_file)
        raise HTTPException(status_code=500, detail="Не удалось создать локацию!")

@router.get("/{location_id}")
async def get_location_by_id(location_id: int, db: AsyncSession = Depends(get_db)) -> LocationRead:
    """Возвращает определенную локацию по ID."""
    location = await LocationRepo(db).get_location_by_id(location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Локация не найдена!")
    return location

@router.put("/{location_id}")
async def update_location(location_id: int, updated_location: LocationUpdate, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> LocationRead:
    """Обновляет информацию о локации."""
    received_location = await LocationRepo(db).get_location_by_id(location_id)
    if not received_location:
        raise HTTPException(status_code=404, detail="Локация не найдена!")
    if received_location.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Только пользователь, добавивший локацию может изменять данные!")
    return await LocationRepo(db).update_location(received_location, updated_location)

@router.delete("/{location_id}")
async def delete_location(location_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Удаляет локацию."""
    received_location = await LocationRepo(db).get_location_by_id(location_id)
    if not received_location:
        raise HTTPException(status_code=404, detail="Локация не найдена!")
    if received_location.creator_id != user.id:
        raise HTTPException(status_code=403, detail="Только пользователь, добавивший локацию может удалить её!")
    await LocationRepo(db).delete_location(received_location)

@router.get("/{location_id}/comments")
async def get_comments_to_location(location_id: int, db: AsyncSession = Depends(get_db)) -> Sequence[CommentGetResponse]:
    """Возвращает комментарии к локации."""
    location = await LocationRepo(db).get_location_by_id(location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Локация не найдена!")
    return await CommentRepo(db).get_comments_by_location_id(location_id)

@router.post("/{location_id}/comments")
async def create_comment(location_id: int, comment_data: CommentCreate, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> CommentRead:
    """Создает комментарий к локации."""
    location = await LocationRepo(db).get_location_by_id(location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Локация не найдена!")
    return await CommentRepo(db).create_comment(comment_data, user_id=user.id, location_id=location_id)

@router.delete("/comments/{comment_id}")
async def delete_comment(comment_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Удаляет комментарий к локации."""
    received_comment = await CommentRepo(db).get_comment(comment_id)
    if not received_comment:
        raise HTTPException(status_code=404, detail="Комментарий не найден.")
    return await CommentRepo(db).delete_comment(received_comment)