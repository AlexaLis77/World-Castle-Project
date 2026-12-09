import pydantic
from pydantic import Field

from fastapi import UploadFile

from typing import Optional

from datetime import datetime, date


class BaseLocation(pydantic.BaseModel):
    name: str = Field(max_length=125)
    description: str = Field()
    country: str = Field(max_length=125)
    built_year: int
    location_status: str = Field(max_length=64)

class LocationCreate(BaseLocation):
    title_image: UploadFile

class LocationCreateDB(BaseLocation):
    title_image_path: str = Field(max_length=255)

class LocationRead(BaseLocation):
    id: int
    creator_id: Optional[int] = Field(None)
    title_image_path: str = Field(max_length=255)
    created_at: datetime
    updated_at: datetime

class LocationUpdate(pydantic.BaseModel):
    name: Optional[str] = Field(None, max_length=125)
    description: Optional[str] = Field(None)
    country: Optional[str] = Field(None, max_length=125)
    built_year: Optional[int] = Field(None)
    location_status: Optional[str] = Field(max_length=64)
    title_image_path: str = Field(max_length=255)
