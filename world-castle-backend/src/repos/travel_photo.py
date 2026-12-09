from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from typing import Sequence

from models.travel_photo import TravelPhoto


class TravelPhotoRepo:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_all_travel_photos(self, traveler_id: int) -> Sequence[TravelPhoto]:
        statement = select(TravelPhoto).where(TravelPhoto.traveler_id == traveler_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def add_photo_to_travel(self, travel_id: int, traveler_id: int, travel_photo: str):
        new_photo = TravelPhoto(
            photo_url = travel_photo,
            travel_id = travel_id,
            traveler_id = traveler_id
        )
        self.db.add(new_photo)
        await self.db.flush()
        await self.db.refresh(new_photo)
        return new_photo


        