from sqlalchemy import Column, String, Text, Boolean, Enum
import enum
from app.models.base import BaseModel


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    DEVELOPER = "developer"
    USER = "user"
    GUEST = "guest"


class User(BaseModel):
    __tablename__ = "users"
    
    username = Column(String(128), unique=True, nullable=False)
    email = Column(String(256), unique=True, nullable=False)
    hashed_password = Column(String(256), nullable=False)
    full_name = Column(String(256))
    role = Column(Enum(UserRole), default=UserRole.USER)
    is_active = Column(Boolean, default=True)
    avatar_url = Column(Text)