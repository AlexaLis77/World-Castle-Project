# 3 этап. Описывает как изменить данные в БД.
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import Optional, Sequence

from schemas.user import UserCreateDB, UserRead
from models import User

class UserRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_users(self) -> Sequence[UserRead]:
        statement = select(User)
        res = await self.db.execute(statement)
        return res.scalars().all()
    
    async def create_user(self, user_data: UserCreateDB) -> User:
        new_user = User(
            username = user_data.username,
            email = user_data.email,
            password_hash = user_data.password_hash,
            role = user_data.role
        )
        self.db.add(new_user)
        await self.db.flush()
        await self.db.refresh(new_user)
        return new_user

    async def get_by_id(self, user_id: int) -> Optional[User]:
        statement = select(User).where(User.id == user_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none() 

    async def get_user_by_email(self, email: str) -> Optional[User]:
        statement = select(User).where(User.email == email)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none()

    async def delete_user(self, user_id: int):
        statement = delete(User).where(User.id == user_id)
        await self.db.execute(statement)
        await self.db.commit()

    async def add_photo(self, user: UserRead, profile_image_path: str) -> UserRead:
        user.profile_image_path = profile_image_path
        await self.db.commit()
        await self.db.refresh(user)
        return user