import pydantic
from pydantic import Field

from datetime import datetime
from typing import Optional

class BaseTourOperator(pydantic.BaseModel):
    company_name: Optional[str] = Field(None)
    phone: Optional[str] = Field(None)
    specialty: Optional[str] = Field(None)

class TourOperatorRead(BaseTourOperator):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime