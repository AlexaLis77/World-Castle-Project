from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import BigInteger, String, DateTime, func, ForeignKey
from datetime import datetime

from .base import Base

class ChatRoom(Base):
    __tablename__ = "chat_rooms"
    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)

    messages = relationship("ChatMessage", back_populates="chat_room")

    user1_id = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    user1 = relationship("User", foreign_keys=[user1_id])

    user2_id = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    user2 = relationship("User", foreign_keys=[user2_id])

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())