# app/main.py
from fastapi import FastAPI, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app import schemas, crud, models
from app.auth import create_access_token, get_current_user
from app.deps import get_db

def create_tables():
    Base.metadata.create_all(bind=engine)

app = FastAPI(title="Task Manager API", version="0.3.0")

origins = [
    # "http://localhost:5173",
    # "http://127.0.0.1:5173",
    "https://task-management-app-git-main-nitinmalik384-7207s-projects.vercel.app/"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # use ["*"] only for development if needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_tables()

@app.get("/health")
def health():
    return {"status": "ok"}

#  Auth endpoints
@app.post("/signup", response_model=schemas.Token, status_code=201, tags=["auth"])
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = crud.get_user_by_username(db, payload.username)
    print("payload: ", payload)
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken")
    user = crud.create_user(db, username=payload.username, password=payload.password)
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/token", response_model=schemas.Token, tags=["auth"])
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = crud.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username or password")
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/me", tags=["auth"])
def read_me(current_user: models.User = Depends(get_current_user)):
    return {"id": current_user.id, "username": current_user.username}

# Tasks enpoints
@app.get("/tasks", response_model=list[schemas.TaskOut], tags=["tasks"])
def list_tasks(
    status: schemas.StatusEnum | None = Query(default=None, description="Filter by status"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    tasks = crud.get_tasks(db, owner_id=current_user.id, status=status)
    return tasks

@app.post("/tasks", response_model=schemas.TaskOut, status_code=201, tags=["tasks"])
def create_task(
    payload: schemas.TaskCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = crud.create_task(db, owner_id=current_user.id, payload=payload)
    return task

@app.put("/tasks/{task_id}", response_model=schemas.TaskOut, tags=["tasks"])
def update_task(
    task_id: int,
    payload: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = crud.get_task_by_id(db, owner_id=current_user.id, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task = crud.update_task(db, task, payload)
    return task

@app.delete("/tasks/{task_id}", status_code=204, tags=["tasks"])
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = crud.get_task_by_id(db, owner_id=current_user.id, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    crud.delete_task(db, task)
    return
