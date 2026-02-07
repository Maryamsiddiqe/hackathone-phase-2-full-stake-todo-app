# Todo Application - Running Instructions

## Overview
The full-stack Todo application consists of:
- **Backend**: FastAPI server running on port 8000
- **Frontend**: Next.js application running on port 3005

## Running the Application

### Prerequisites
- Python 3.11+
- Node.js and npm
- PostgreSQL database (configured in .env file)

### Setup Steps

1. **Install Backend Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Install Frontend Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

3. **Configure Environment Variables**:
   - Backend: Ensure `.env` file contains database configuration
   - Frontend: Ensure `.env.local` has `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`

4. **Start the Servers**:
   - Terminal 1 (Backend):
     ```bash
     cd backend
     python -m uvicorn main:app --host 0.0.0.0 --port 8000
     ```

   - Terminal 2 (Frontend):
     ```bash
     cd frontend
     npm run dev
     ```

### Current Status
- ✅ Backend server running on: http://localhost:8000
- ✅ Frontend server running on: http://localhost:3000
- ✅ Backend API test successful: {"message": "Todo Backend API is running!"}
- ✅ Frontend server accessible on port 3000

### Accessing the Application
1. Open your browser
2. Navigate to: http://localhost:3000
3. The Todo application should load and connect to the backend API

### Available Routes
- Main Dashboard: http://localhost:3000
- Login Page (redirect): http://localhost:3000/login → redirects to http://localhost:3000/auth/login
- Signup Page (redirect): http://localhost:3000/signup → redirects to http://localhost:3000/auth/signup
- Direct Auth Routes:
  - Login: http://localhost:3000/auth/login
  - Signup: http://localhost:3000/auth/signup
- Tasks Page: http://localhost:3000/tasks

### Troubleshooting
- If backend port 8000 is busy, change it in the uvicorn command
- If frontend port 3005 is busy, Next.js will automatically find an available port
- Ensure the backend is running before starting the frontend
- Check that the API base URL in frontend/.env.local matches the backend URL