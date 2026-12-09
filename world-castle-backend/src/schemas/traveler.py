import pydantic

from datetime import datetime


class TravelerRead(pydantic.BaseModel):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime