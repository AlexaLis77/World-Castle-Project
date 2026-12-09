from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, distinct

from typing import Sequence, Optional

from schemas.location import LocationCreateDB, LocationUpdate

from models import Location


class LocationRepo:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_all_locations(self) -> Sequence[Location]:
        res = await self.db.execute(select(Location))
        return res.scalars().all()

    async def get_location_by_id(self, location_id: int) -> Location | None:
        statement = select(Location).where(Location.id == location_id)
        res = await self.db.execute(statement)
        received_location = res.scalar_one_or_none()
        return received_location

    async def create_location(self, location_data: LocationCreateDB, user_id: int) -> Location:
        new_location = Location(
            **location_data.model_dump(),
            creator_id = user_id
        )
        self.db.add(new_location)
        await self.db.commit()
        await self.db.refresh(new_location)
        return new_location

    async def update_location(self, received_location: Location, updated_location_data: LocationUpdate) -> Location | None:
        if received_location:
            if updated_location_data.name:
                received_location.name = updated_location_data.name
            if updated_location_data.description:
                received_location.description = updated_location_data.description
            if updated_location_data.country:
                received_location.country = updated_location_data.country
            if updated_location_data.built_year:
                received_location.built_year = updated_location_data.built_year
            if updated_location_data.location_status:
                received_location.location_status = updated_location_data.location_status
            await self.db.commit()
            await self.db.refresh(received_location)
            return received_location
        return None

    async def delete_location(self, received_location: Location):
        if received_location:
            await self.db.delete(received_location)
            await self.db.commit()
        return None
    
    async def search_locations(self, search_query: Optional[str], country: Optional[list[str]], location_status: Optional[list[str]]) -> Sequence[Location]:
        conditions = []
        if search_query:
            conditions.append(
                Location.name.ilike(f"%{search_query}%"),
            )
        if country:
            conditions.append(
                Location.country.in_(country)
            )
        if location_status:
            conditions.append(
                Location.location_status.in_(location_status)
            )

        if conditions:
            statement = select(Location).where(*conditions)
            res = await self.db.execute(statement)
            return res.scalars().all()
        else:
            res = await self.db.execute(select(Location))
            return res.scalars().all()
    
    async def get_filters(self) -> dict[str, Sequence[str]]:
        countries_statement = select(Location.country).distinct().where(Location.country.is_not(None))
        countries_res = await self.db.execute(countries_statement)
        countries = countries_res.scalars().all()

        statuses_statement = select(Location.location_status).distinct().where(Location.location_status.is_not(None))
        statuses_res = await self.db.execute(statuses_statement)
        statuses = statuses_res.scalars().all()

        return {
            "countries": countries,
            "statuses": statuses
        }