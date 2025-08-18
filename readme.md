# Task Manager

> FastAPI + React + SQLite task management app with JWT authentication

## Features

- JWT authentication (signup/login)
- Task CRUD operations
- Filter tasks by status
- React UI
- Test coverage with pytest

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
echo "VITE_API_BASE=http://127.0.0.1:8000" > .env
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/signup` | Register new user |
| POST | `/token` | Login user |
| GET | `/me` | Get current user |
| GET | `/tasks` | List tasks |
| POST | `/tasks` | Create task |
| PUT | `/tasks/{id}` | Update task |
| DELETE | `/tasks/{id}` | Delete task |

## Tech Stack

**Backend:**
- FastAPI
- SQLAlchemy + SQLite
- JWT (python-jose)
- bcrypt (passlib)

**Frontend:**
- React + Vite
- Axios
- dayjs

## Testing

```bash
cd backend
pytest -q
```

## Environment Variables

```bash
# Backend
SECRET_KEY=your-secret-key

# Frontend  
VITE_API_BASE=http://127.0.0.1:8000
```

## Status Values

- `Pending`
- `In Progress` 
- `Completed`
