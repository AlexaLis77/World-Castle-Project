from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from typing import Sequence

from schemas.comment import CommentCreate, CommentUpdate, CommentGetResponse
from models import Comment, User

class CommentRepo:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_comments_by_location_id(self, location_id: int) -> Sequence[CommentGetResponse]:
        statement = select(Comment).options(joinedload(Comment.user).load_only(User.profile_image_path, User.username)).where(Comment.location_id == location_id)
        res = await self.db.execute(statement)
        return res.scalars().all()

    async def get_comment(self, comment_id: int) -> Comment:
        statement = select(Comment).where(Comment.id == comment_id)
        res = await self.db.execute(statement)
        received_comment = res.scalar_one_or_none()
        return received_comment

    async def create_comment(self, comment_data: CommentCreate, user_id: int, location_id: int) -> Comment:
        new_comment = Comment(
            **comment_data.model_dump(),
            user_id=user_id,
            location_id=location_id
        )

        self.db.add(new_comment)
        await self.db.commit()
        await self.db.refresh(new_comment)
        return new_comment

    async def update_comment(self, received_comment: Comment, updated_comment_data: CommentUpdate) -> Comment | None:
        if received_comment:
            received_comment.content = updated_comment_data.content
            await self.db.commit()
            await self.db.refresh(received_comment)
            return received_comment

    async def delete_comment(self, received_comment: Comment):
        if received_comment:
            await self.db.delete(received_comment)
            await self.db.commit()
        return None