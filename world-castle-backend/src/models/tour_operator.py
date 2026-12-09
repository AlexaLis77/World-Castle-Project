from .base import Base

from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func, ForeignKey
from datetime import datetime


class TourOperator(Base):
    __tablename__="tour_operators"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    company_name: Mapped[str] = mapped_column(String(125), nullable=True)
    phone: Mapped[str] = mapped_column(String(16), nullable=True)
    specialty: Mapped[str] = mapped_column(String(125), nullable=True)

    tours = relationship("Tour", back_populates="tour_operator", passive_deletes=True)
    tour_photos = relationship("TourPhoto", back_populates="tour_operator", passive_deletes=True)

    received_requests = relationship("TourRequest", back_populates="tour_operator", passive_deletes=True)

    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    user = relationship("User", back_populates="tour_operator_profile")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())