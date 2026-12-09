from fastapi import APIRouter, Depends, HTTPException
from typing import Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import get_current_user

from schemas.request import (
    RequestGetResponse,
    RequestRead,
    RequestCreateDB,
)
from schemas.user import UserRead

from repos.request import RequestRepo
from repos.traveler import TravelerRepo
from repos.tour_operator import TourOperatorRepo
from repos.location import LocationRepo

router = APIRouter()


@router.get("/available")
async def get_available_requests(
    user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)
) -> Sequence[RequestGetResponse]:
    """Получает заявки, доступные для принятия."""
    return await RequestRepo(db).get_available_requests()


@router.get("/sent")
async def get_sent_requests(user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[RequestGetResponse]:
    """Получает заявки, созданные путешественником."""
    traveler = await TravelerRepo(db).get_traveler(user.id)
    if not traveler:
        raise HTTPException(status_code=403, detail="Просмотр отправленных заявок доступен только путешественникам!")
    return await RequestRepo(db).get_sent_requests(traveler.id)


@router.get("/accepted")
async def get_accepted_requests(user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[RequestGetResponse]:
    """Получает заявки, принятые туроператором."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user.id)
    if not tour_operator:
        raise HTTPException(status_code=403, detail="Просмотр принятых заявок доступен только соответствующему туроператору!")
    return await RequestRepo(db).get_accepted_requests(tour_operator.id)


@router.post("/create")
async def create_request(request_data: RequestCreateDB, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> RequestRead:
    """Создает новую заявку."""
    traveler = await TravelerRepo(db).get_traveler(user.id)
    if not traveler:
        raise HTTPException(status_code=403, detail="Создание заявок доступно только путешественникам!")
    
    user_requests = await RequestRepo(db).get_sent_requests(traveler.id)
    pending_requests = [request for request in user_requests if request.status == "pending"]

    if len(pending_requests) >= 10:
        raise HTTPException(status_code=403, detail="Десять или более заявок находятся на рассмотрении. Создание новых заявок недоступно!")

    request_dict = request_data.model_dump()
    if request_data.location_id:
        location = await LocationRepo(db).get_location_by_id(request_data.location_id)
        if not location:
            raise HTTPException(status_code=404, detail="Локация не найдена!")
        request_dict["individual_location_name"] = location.name

    request_db_object = RequestCreateDB.model_validate(request_dict)
    if not request_data.tour_operator_id:
        request_dict["tour_operator_id"] = None
        
    return await RequestRepo(db).create_request(request_db_object, traveler.id)


@router.put("/{request_id}/accept")
async def accept_request(request_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> RequestRead:
    """Позволяет принять заявку как туроператор."""
    tour_operator = await TourOperatorRepo(db).get_tour_operator(user.id)
    if not tour_operator:
        raise HTTPException(status_code=403, detail="Только туроператор может принять заявку!")
    
    accepted_request = await RequestRepo(db).accept_request(request_id, tour_operator.id)
    if not accepted_request:
        raise HTTPException(status_code=404, detail="Заявка не найдена или не доступна для принятия!")
    return accepted_request

@router.put("/{request_id}/cancel")
async def cancel_request(request_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> RequestRead:
    """Позволяет отменить созданную заявку."""
    canceled_request = await RequestRepo(db).cancel_request(request_id)
    if not canceled_request:
        raise HTTPException(status_code=404, detail="Заявка не найдена или не может быть отменена!")
    return canceled_request

@router.put("/{request_id}/complete")
async def complete_request(request_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> RequestRead:
    """Позволяет закрыть заявку."""
    completed_request = await RequestRepo(db).complete_request(request_id)
    if not completed_request:
        raise HTTPException(status_code=404, detail="Заявка не найдена или не может быть завершена!")
    return completed_request
