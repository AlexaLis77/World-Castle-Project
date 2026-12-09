import pydantic
from pydantic import Field, model_validator

from datetime import datetime, date

class BaseTravel(pydantic.BaseModel):
    title: str = Field(max_length=125)
    impressions: str = Field(max_length=400)
    date_from: date
    date_to: date
    template: str
    location_id: int

class TravelCreate(BaseTravel):
    pass

class TravelRead(BaseTravel):
    id: int
    traveler_id: int
    created_at: datetime
    updated_at: datetime

class TravelGetResponse(TravelRead):
    location_name: str

    @model_validator(mode="before")
    @classmethod
    def get_location_data(cls, data):
        if hasattr(data, "location") and data.location is not None:
            data.location_name = data.location.name
        return data