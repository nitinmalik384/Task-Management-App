# app/schemas.py
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from enum import Enum

class StatusEnum(str, Enum):
    Pending = "Pending"
    InProgress = "In Progress"
    Completed = "Completed"

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=150)
    password: str = Field(min_length=6, max_length=128)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: Optional[StatusEnum] = StatusEnum.Pending
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[StatusEnum] = None
    due_date: Optional[datetime] = None

class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: StatusEnum
    due_date: Optional[datetime]
    assigned_to: int

    class Config:
        from_attributes = True
