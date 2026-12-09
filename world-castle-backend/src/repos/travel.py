from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from typing import Sequence

from schemas.travel import TravelGetResponse, TravelCreate

from models import Travel, Location

class TravelRepo:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_travels(self, traveler_id: int) -> Sequence[TravelGetResponse]:
        statement = select(Travel).options(joinedload(Travel.location).load_only(Location.name)).where(Travel.traveler_id == traveler_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_travel_by_id(self, travel_id: int) -> Travel:
        statement = select(Travel).where(Travel.id == travel_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none()

    async def create_travel(self, travel_data: TravelCreate, traveler_id: int) -> Travel:
        new_travel = Travel(
            **travel_data.model_dump(),
            traveler_id=traveler_id
        )
        self.db.add(new_travel)
        await self.db.flush()
        await self.db.refresh(new_travel)
        return new_travel

    async def delete_travel(self, travel: Travel):
        if travel:
            await self.db.delete(travel)
            await self.db.commit()
        return None