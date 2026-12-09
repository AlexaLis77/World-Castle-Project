import pydantic
from pydantic import Field

from datetime import datetime


class BaseTravelPhoto(pydantic.BaseModel):
    photo_url: str = Field(max_length=500)

class TravelPhotoCreate(BaseTravelPhoto):
    pass

class TravelPhotoRead(BaseTravelPhoto):
    id: int
    travel_id: int
    traveler_id: int
    created_at: datetime
    updated_at: datetime