# tests/conftest.py
import os, sys, tempfile
# Ensure backend dir is on sys.path
BACKEND_DIR = os.path.dirname(os.path.dirname(__file__))  # .../backend
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base
from app.deps import get_db

# Use a temporary FILE-BASED SQLite DB so all sessions see the same database
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
TEST_DB_URL = f"sqlite:///{_tmp_db.name}"

# Single engine and sessionmaker for the entire test session
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session", autouse=True)
def setup_db():
    # Create tables once for the test DB
    Base.metadata.create_all(bind=engine)
    yield
    # Teardown: drop tables and remove temp file
    Base.metadata.drop_all(bind=engine)
    try:
        os.unlink(_tmp_db.name)
    except FileNotFoundError:
        pass

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

# Apply the override before creating TestClient
app.dependency_overrides[get_db] = override_get_db

@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c
