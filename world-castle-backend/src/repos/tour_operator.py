from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from typing import Optional

from models import TourOperator

from schemas.tour_operator import BaseTourOperator


class TourOperatorRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_tour_operator(self, user_id: int) -> TourOperator:
        new_tour_operator = TourOperator(
            user_id = user_id
        )
        self.db.add(new_tour_operator)
        await self.db.flush()
        await self.db.refresh(new_tour_operator)
        return new_tour_operator

    async def get_tour_operator(self, user_id: int) -> Optional[TourOperator]:
        statement = select(TourOperator).where(TourOperator.user_id == user_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none() 

    async def update_tour_operator(self, tour_operator: TourOperator, new_info: BaseTourOperator) -> Optional[TourOperator]:
        if tour_operator:
            if new_info.company_name:
                tour_operator.company_name = new_info.company_name
            if new_info.phone:
                tour_operator.phone = new_info.phone
            if new_info.specialty:
                tour_operator.specialty = new_info.specialty
            await self.db.commit()
            await self.db.refresh(tour_operator)
            return tour_operator
        return None
