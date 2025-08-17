# app/crud.py
from sqlalchemy.orm import Session
from typing import Optional, List
from app import models, schemas
from app.auth import get_password_hash, verify_password

# ---------- User ----------
def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, username: str, password: str) -> models.User:
    user = models.User(username=username, hashed_password=get_password_hash(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def authenticate_user(db: Session, username: str, password: str) -> Optional[models.User]:
    user = get_user_by_username(db, username)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

# ---------- Tasks ----------
def create_task(db: Session, owner_id: int, payload: schemas.TaskCreate) -> models.Task:
    task = models.Task(
        title=payload.title,
        description=payload.description,
        status=models.TaskStatus(payload.status.value if payload.status else models.TaskStatus.Pending.value),
        due_date=payload.due_date,
        assigned_to=owner_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task

def get_tasks(db: Session, owner_id: int, status: Optional[schemas.StatusEnum] = None) -> List[models.Task]:
    q = db.query(models.Task).filter(models.Task.assigned_to == owner_id)
    if status:
        q = q.filter(models.Task.status == models.TaskStatus(status.value))
    return q.order_by(models.Task.due_date.is_(None), models.Task.due_date.asc()).all()

def get_task_by_id(db: Session, owner_id: int, task_id: int) -> Optional[models.Task]:
    return (
        db.query(models.Task)
        .filter(models.Task.id == task_id, models.Task.assigned_to == owner_id)
        .first()
    )

def update_task(db: Session, task: models.Task, payload: schemas.TaskUpdate) -> models.Task:
    if payload.title is not None:
        task.title = payload.title
    if payload.description is not None:
        task.description = payload.description
    if payload.status is not None:
        task.status = models.TaskStatus(payload.status.value)
    if payload.due_date is not None:
        task.due_date = payload.due_date
    db.commit()
    db.refresh(task)
    return task

def delete_task(db: Session, task: models.Task) -> None:
    db.delete(task)
    db.commit()
