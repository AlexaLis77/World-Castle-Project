from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, Date, func, ForeignKey
from datetime import datetime, date

from .base import Base


class Travel(Base):
    __tablename__ = "travels"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    title: Mapped[str] = mapped_column(String(125))
    impressions: Mapped[str] = mapped_column(String(400))
    date_from: Mapped[date] = mapped_column(Date)
    date_to: Mapped[date] = mapped_column(Date)
    template: Mapped[str] = mapped_column(String(20))

    travel_photos = relationship("TravelPhoto", back_populates="travel", passive_deletes=True)

    location_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("locations.id", ondelete="CASCADE"))
    location = relationship("Location", back_populates="travels")

    traveler_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("travelers.id", ondelete="CASCADE"))
    traveler = relationship("Traveler", back_populates="travels")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())