from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func, ForeignKey
from datetime import datetime

from .base import Base


class TravelPhoto(Base):
    __tablename__ = "travel_photos"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    photo_url: Mapped[str] = mapped_column(String(500))

    traveler_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("travelers.id", ondelete="CASCADE"))
    traveler = relationship("Traveler", back_populates="travel_photos")

    travel_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("travels.id", ondelete="CASCADE"))
    travel = relationship("Travel", back_populates="travel_photos")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())