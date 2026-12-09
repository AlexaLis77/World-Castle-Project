from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, Date, func, ForeignKey, Numeric
from datetime import datetime, date

from .base import Base


class Tour(Base):
    __tablename__ = "tours"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    title: Mapped[str] = mapped_column(String(125))
    description: Mapped[str] = mapped_column(String)
    price: Mapped[float] = mapped_column(Numeric(10, 2))

    tour_photos = relationship("TourPhoto", back_populates="tour", passive_deletes=True)

    location_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("locations.id", ondelete="CASCADE"))
    location = relationship("Location", back_populates="tours")

    tour_operator_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("tour_operators.id", ondelete="CASCADE"))
    tour_operator = relationship("TourOperator", back_populates="tours")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())