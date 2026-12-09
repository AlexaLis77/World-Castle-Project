from .base import Base

from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func, ForeignKey
from datetime import datetime


class Traveler(Base):
    __tablename__="travelers"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)

    travels = relationship("Travel", back_populates="traveler", passive_deletes=True)
    travel_photos = relationship("TravelPhoto", back_populates="traveler", passive_deletes=True)

    sent_requests = relationship("TourRequest", back_populates="traveler", passive_deletes=True)

    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    user = relationship("User", back_populates="traveler_profile")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())