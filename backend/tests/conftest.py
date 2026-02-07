import pytest
import os
from sqlmodel import create_engine, SQLModel
from sqlmodel.pool import StaticPool
from app.database.session import Session, engine
from main import app
from fastapi.testclient import TestClient


@pytest.fixture(name="session")
def session_fixture():
    # Create an in-memory SQLite engine for testing
    test_engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    SQLModel.metadata.create_all(bind=test_engine)
    with Session(test_engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session):
    # Set testing mode
    os.environ["TESTING"] = "true"

    # Override the database session in the app
    from app.database import session as app_session

    def get_test_session():
        yield session

    app.dependency_overrides[app_session.get_session] = get_test_session
    client = TestClient(app)
    yield client

    # Clean up
    if "TESTING" in os.environ:
        del os.environ["TESTING"]

    app.dependency_overrides.clear()