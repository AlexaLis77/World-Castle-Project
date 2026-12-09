from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from typing import Sequence

from schemas.request import RequestGetResponse, RequestCreateDB
from models import TourRequest, TourOperator, Traveler, User

class RequestRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_request_by_id(self, request_id: int) -> RequestGetResponse | None:
        statement = select(TourRequest).options(
            joinedload(TourRequest.tour_operator).joinedload(TourOperator.user).load_only(User.username, User.id),
            joinedload(TourRequest.traveler).joinedload(Traveler.user).load_only(User.username, User.id),
        ).where(TourRequest.id == request_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none()

    async def get_sent_requests(self, traveler_id: int) -> Sequence[RequestGetResponse]:
        statement = select(TourRequest).options(
            joinedload(TourRequest.tour_operator).joinedload(TourOperator.user).load_only(User.username, User.id),
            joinedload(TourRequest.traveler).joinedload(Traveler.user).load_only(User.username, User.id),
        ).where(TourRequest.traveler_id == traveler_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_accepted_requests(self, tour_operator_id: int) -> Sequence[RequestGetResponse]:
        statement = select(TourRequest).options(
            joinedload(TourRequest.tour_operator).joinedload(TourOperator.user).load_only(User.username, User.id),
            joinedload(TourRequest.traveler).joinedload(Traveler.user).load_only(User.username, User.id),
        ).where(TourRequest.tour_operator_id == tour_operator_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_available_requests(self) -> Sequence[RequestGetResponse]:
        statement = select(TourRequest).options(
            joinedload(TourRequest.tour_operator).joinedload(TourOperator.user).load_only(User.username, User.id),
            joinedload(TourRequest.traveler).joinedload(Traveler.user).load_only(User.username, User.id),
        ).where(TourRequest.status == "pending", TourRequest.tour_operator_id.is_(None))
        res = await self.db.execute(statement)
        return res.scalars().all()
    
    async def create_request(self, request_data: RequestCreateDB, traveler_id: int) -> TourRequest:
        new_request = TourRequest(
            **request_data.model_dump(),
            traveler_id=traveler_id,
            status="pending"
        )

        if request_data.tour_operator_id:
            new_request.status = "accepted"

        self.db.add(new_request)
        await self.db.commit()
        await self.db.refresh(new_request)
        return new_request

    async def accept_request(self, request_id: int, tour_operator_id: int):
        statement = select(TourRequest).where(TourRequest.id == request_id)
        res = await self.db.execute(statement)
        received_request = res.scalar_one_or_none()
        if received_request:
            if received_request.tour_operator_id is None and received_request.status == "pending":
                received_request.status = "accepted"
                received_request.tour_operator_id = tour_operator_id
                await self.db.commit()
                await self.db.refresh(received_request)
                return received_request

    async def cancel_request(self, request_id: int):
        statement = select(TourRequest).where(TourRequest.id == request_id)
        res = await self.db.execute(statement)
        received_request = res.scalar_one_or_none()
        if received_request and received_request.status in ("accepted", "pending"):
            received_request.status = "canceled"
            await self.db.commit()
            await self.db.refresh(received_request)
            return received_request

    async def complete_request(self, request_id: int):
        statement = select(TourRequest).where(TourRequest.id == request_id)
        res = await self.db.execute(statement)
        received_request = res.scalar_one_or_none()
        if received_request and received_request.status == "accepted":
            received_request.status = "completed"
            await self.db.commit()
            await self.db.refresh(received_request)
            return received_request