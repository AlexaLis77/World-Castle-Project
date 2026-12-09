from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from typing import Sequence

from schemas.tour import TourGetResponse, TourCreate

from models import Tour, Location, TourOperator, User

class TourRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_tours(self) -> Sequence[TourGetResponse]:
        statement = select(Tour).options(
            joinedload(Tour.location).load_only(Location.name),
            joinedload(Tour.tour_operator).joinedload(TourOperator.user).load_only(User.username)
        )
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_tours_per_operator(self, tour_operator_id: int) -> Sequence[TourGetResponse]:
        statement = select(Tour).options(
            joinedload(Tour.location).load_only(Location.name),
            joinedload(Tour.tour_operator).joinedload(TourOperator.user).load_only(User.username)
            ).where(Tour.tour_operator_id == tour_operator_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_tour_by_id(self, tour_id: int) -> Tour:
        statement = select(Tour).where(Tour.id == tour_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none()

    async def create_tour(self, tour_data: TourCreate, tour_operator_id: int) -> Tour:
        new_tour = Tour(
            **tour_data.model_dump(),
            tour_operator_id=tour_operator_id
        )
        self.db.add(new_tour)
        await self.db.flush()
        await self.db.refresh(new_tour)
        return new_tour

    async def delete_tour(self, tour: Tour):
        if tour:
            await self.db.delete(tour)
            await self.db.commit()
        return None