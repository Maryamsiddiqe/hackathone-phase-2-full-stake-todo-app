# Full-Stack Todo Application

A complete full-stack todo application featuring a secure backend API and responsive frontend UI.

## 📁 Directory Structure

- [`backend/`](./backend/) - Python FastAPI backend with authentication and data management
- [`frontend/`](./frontend/) - Next.js/React frontend with responsive UI and authentication
- [`specs/`](./specs/) - Project specifications and requirements
- [`history/`](./history/) - Development history and prompts

## 🚀 Quick Start

### Backend Setup
1. Navigate to the backend: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Start the server: `uvicorn main:app --reload`

### Frontend Setup
1. Navigate to the frontend: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

## ✨ Features

- **Secure Authentication**: JWT-based authentication with user isolation
- **Responsive UI**: Mobile-first design that works on all devices
- **Full CRUD Operations**: Complete task management functionality
- **Real-time Updates**: Live task status updates
- **Performance Optimized**: Efficient data loading and caching
- **Accessible**: WCAG 2.1 AA compliant interface

## 🛠️ Tech Stack

**Backend:**
- Python
- FastAPI
- SQLModel
- PostgreSQL (Neon)

**Frontend:**
- Next.js 16
- React
- TypeScript
- Tailwind CSS

## 📝 Documentation

- Backend API documentation: [backend/README.md](./backend/README.md)
- Frontend documentation: [frontend/README.md](./frontend/README.md)
- Specifications: [specs/](./specs/)