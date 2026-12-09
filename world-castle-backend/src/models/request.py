from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, Date, func, ForeignKey
from datetime import datetime, date

from .base import Base

class TourRequest(Base):
    __tablename__ = "tour_requests"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    message: Mapped[str] = mapped_column(String(1000))
    status: Mapped[str] = mapped_column(String(64))
    type: Mapped[str] = mapped_column(String(50))
    individual_location_name: Mapped[str] = mapped_column(String(250))

    location_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("locations.id", ondelete="CASCADE"), nullable=True)
    location = relationship("Location", back_populates="requests")

    traveler_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("travelers.id", ondelete="CASCADE"))
    traveler = relationship("Traveler", back_populates="sent_requests")

    tour_operator_id: Mapped[int | None] = mapped_column(BigInteger, ForeignKey("tour_operators.id", ondelete="SET NULL"), nullable=True)
    tour_operator = relationship("TourOperator", back_populates="received_requests")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())