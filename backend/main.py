from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.tasks import router as tasks_router
from api.auth import router as auth_router
from app.database.init_db import create_db_and_tables
from app.logging_config import setup_logging
from app.middleware.auth_middleware import jwt_auth_middleware

# Setup logging
setup_logging()

# Create database tables on import to ensure they exist
create_db_and_tables()

app = FastAPI(
    title="Todo Backend API",
    description="API for managing user-specific todo tasks",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add authentication middleware
app.middleware("http")(jwt_auth_middleware)

# Include the routers
app.include_router(tasks_router)
app.include_router(auth_router)

@app.on_event("startup")
def on_startup():
    # Still run on startup for when the app is run as a server
    create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Todo Backend API"}

# Additional endpoints will be added via the API router
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)