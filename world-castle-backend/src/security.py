from datetime import datetime, timedelta
from typing import Optional
from pwdlib import PasswordHash
import jwt
from os import getenv
from dotenv import load_dotenv

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy.ext.asyncio import AsyncSession

from repos.user import UserRepo
from database import get_db

# Password context for hashing
pwd_context = PasswordHash.recommended()
load_dotenv()
SECRET_KEY = getenv("SECRET_KEY")
security_schema = HTTPBearer() # Схема авторизации

class Security:
    """Security utilities."""

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash."""
        return pwd_context.verify(plain_password, hashed_password)

    @staticmethod
    def get_password_hash(password: str) -> str:
        """Get the hash of a password."""
        return pwd_context.hash(password)

    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Create an access token."""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=120)
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm="HS256")
        return encoded_jwt

    @staticmethod
    def decode_token(token: str) -> dict:
        """Decode a JWT token."""
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload

async def get_current_user(token: HTTPAuthorizationCredentials = Depends(security_schema), db: AsyncSession = Depends(get_db)):
    """Получение текущего пользователя из JWT токена"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )
    try:
        payload = jwt.decode(token.credentials, SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("user_id")
        if user_id is None:
            raise credentials_exception
    except ValueError:
        raise credentials_exception

    user_repo = UserRepo(db)
    user = await user_repo.get_by_id(user_id)
    if user is None:
        raise credentials_exception
    return user