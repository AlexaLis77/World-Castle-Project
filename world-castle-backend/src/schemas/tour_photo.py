import pydantic
from pydantic import Field

from datetime import datetime


class BaseTourPhoto(pydantic.BaseModel):
    photo_url: str = Field(max_length=500)

class TourPhotoCreate(BaseTourPhoto):
    pass

class TourPhotoRead(BaseTourPhoto):
    id: int
    tour_id: int
    tour_operator_id: int
    created_at: datetime
    updated_at: datetime