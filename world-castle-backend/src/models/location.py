from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, Date, func, ForeignKey, SmallInteger
from datetime import datetime, date

from .base import Base


class Location(Base):
    __tablename__ = "locations"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    name: Mapped[str] = mapped_column(String(125))
    description: Mapped[str] = mapped_column(String)
    country: Mapped[str] = mapped_column(String(125))
    built_year: Mapped[int] = mapped_column(SmallInteger)
    location_status: Mapped[str] = mapped_column(String(64))
    title_image_path: Mapped[str] = mapped_column(String(255))

    creator_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    creator = relationship("User", back_populates="created_locations")

    comments = relationship("Comment", back_populates="location", passive_deletes=True)

    travels = relationship("Travel", back_populates="location", passive_deletes=True)
    tours = relationship("Tour", back_populates="location", passive_deletes=True)
    requests = relationship("TourRequest", back_populates="location", passive_deletes=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())