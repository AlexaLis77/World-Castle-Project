from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func, ForeignKey
from datetime import datetime

from .base import Base


class TourPhoto(Base):
    __tablename__ = "tour_photos"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    photo_url: Mapped[str] = mapped_column(String(500))

    tour_operator_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("tour_operators.id", ondelete="CASCADE"))
    tour_operator = relationship("TourOperator", back_populates="tour_photos")

    tour_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("tours.id", ondelete="CASCADE"))
    tour = relationship("Tour", back_populates="tour_photos")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())