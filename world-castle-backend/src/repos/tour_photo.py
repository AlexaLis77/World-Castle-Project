from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from typing import Sequence

from models import TourPhoto, TourOperator, User
from schemas.tour_photo import TourPhotoRead


class TourPhotoRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_tour_photos(self) -> Sequence[TourPhotoRead]:
        statement = select(TourPhoto)
        res = await self.db.execute(statement)
        return res.scalars().all()
    
    async def get_all_tour_photos_per_operator(self, tour_operator_id: int) -> Sequence[TourPhotoRead]:
        statement = select(TourPhoto).where(TourPhoto.tour_operator_id == tour_operator_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def add_photo_to_tour(self, tour_id: int, tour_operator_id: int, tour_photo: str):
        new_photo = TourPhoto(
            photo_url = tour_photo,
            tour_id = tour_id,
            tour_operator_id = tour_operator_id
        )
        self.db.add(new_photo)
        await self.db.flush()
        await self.db.refresh(new_photo)
        return new_photo
