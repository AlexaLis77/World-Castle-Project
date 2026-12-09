import pydantic
from pydantic import Field, model_validator

from typing import Optional
from datetime import datetime

class BaseRequest(pydantic.BaseModel):
    model_config = pydantic.ConfigDict(from_attributes=True)

    message: str = Field(max_length=1000)
    location_id: Optional[int] = Field(None)
    type: str = Field("Existing location request", max_length=50)
    individual_location_name: Optional[str] = Field(None, max_length=250)

class RequestCreate(BaseRequest):
    tour_operator_user_id: Optional[int] = Field(None)

class RequestCreateDB(BaseRequest):
    tour_operator_id: Optional[int] = Field(None)
    
class RequestRead(BaseRequest):
    id: int
    status: str
    traveler_id: int
    tour_operator_id: Optional[int] = Field(None)
    created_at: datetime
    updated_at: datetime

class RequestGetResponse(RequestRead):
    tour_operator_name: Optional[str] = Field(None)
    traveler_name: str
    tour_operator_user_id: Optional[int] = Field(None)
    traveler_user_id: int

    @model_validator(mode="before")
    @classmethod
    def get_users_names_and_ids(cls, data):
        if hasattr(data, "traveler") and data.traveler is not None:
            if hasattr(data.traveler, "user") and data.traveler.user is not None:
                data.traveler_name = data.traveler.user.username
                data.traveler_user_id = data.traveler.user.id
        
        if hasattr(data, "tour_operator") and data.tour_operator is not None:
            if hasattr(data.tour_operator, "user") and data.tour_operator.user is not None:
                data.tour_operator_name = data.tour_operator.user.username
                data.tour_operator_user_id = data.tour_operator.user.id

        return data
