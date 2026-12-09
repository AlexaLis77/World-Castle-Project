import pydantic
from pydantic import Field, model_validator

from typing import Annotated
from decimal import Decimal
from datetime import datetime
    
class BaseTour(pydantic.BaseModel):
    title: str = Field(max_length=125)
    description: str
    price: Annotated[Decimal, Field(max_digits=10, decimal_places=2)]
    location_id: int

class TourCreate(BaseTour):
    pass

class TourRead(BaseTour):
    id: int
    tour_operator_id: int
    created_at: datetime
    updated_at: datetime

class TourGetResponse(TourRead):
    location_name: str
    username: str

    @model_validator(mode="before")
    @classmethod
    def get_location_data(cls, data):
        if hasattr(data, "location") and data.location is not None:
            data.location_name = data.location.name
        if hasattr(data, "tour_operator") and data.tour_operator is not None:
            if hasattr(data.tour_operator, "user") and data.tour_operator.user is not None:
                data.username = data.tour_operator.user.username
        return data