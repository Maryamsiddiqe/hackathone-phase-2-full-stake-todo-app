# Todo Application - Project Structure

A full-stack todo application with secure authentication and responsive UI.

## Project Structure

```
├── backend/              # Backend API and services
│   ├── main.py          # Main application entry point
│   ├── api/             # API route definitions
│   ├── app/             # Application components (middleware, utils, etc.)
│   ├── models/          # Data models
│   ├── schemas/         # Pydantic schemas
│   ├── database/        # Database configuration
│   ├── tests/           # Backend tests
│   └── requirements.txt # Backend dependencies
├── frontend/            # Frontend application
│   ├── src/             # Source code
│   ├── public/          # Static assets
│   ├── package.json     # Frontend dependencies
│   ├── tests/           # Frontend tests
│   └── docs/            # Frontend documentation
├── specs/               # Project specifications
├── history/             # Development history
├── CLAUDE.md            # Project instructions
└── PROJECT_STRUCTURE.md # This file
```

## Backend (Python/FastAPI)

The backend provides a secure REST API for todo management with JWT authentication and user isolation.

### Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## Frontend (Next.js/React)

The frontend is a responsive React application that consumes the backend API.

### Setup
```bash
cd frontend
npm install
npm run dev
```