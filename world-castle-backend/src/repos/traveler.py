from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from typing import Optional

from models import Traveler

class TravelerRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_traveler(self, user_id: int) -> Traveler:
        new_traveler = Traveler(
            user_id = user_id
        )
        self.db.add(new_traveler)
        await self.db.flush()
        await self.db.refresh(new_traveler)
        return new_traveler

    async def get_traveler(self, user_id: int) -> Optional[Traveler]:
        statement = select(Traveler).where(Traveler.user_id == user_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none() 

