from .base import Base

from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    username: Mapped[str] = mapped_column(String(64))
    email: Mapped[str] = mapped_column(String, unique=True)
    password_hash: Mapped[str] = mapped_column(String)
    profile_image_path: Mapped[str | None] = mapped_column(String(255), nullable=True)

    role: Mapped[str] = mapped_column(String(64))
    traveler_profile = relationship("Traveler", back_populates="user", uselist=False, passive_deletes=True)
    tour_operator_profile = relationship("TourOperator", back_populates="user", uselist=False, passive_deletes=True)

    comments = relationship("Comment", back_populates="user", passive_deletes=True)
    chat_messages = relationship("ChatMessage", back_populates="sender", passive_deletes=True)
    created_locations = relationship("Location", back_populates="creator", passive_deletes=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
