# Todo App Frontend Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Getting Started](#getting-started)
4. [Components](#components)
5. [API Integration](#api-integration)
6. [Authentication](#authentication)
7. [Accessibility](#accessibility)
8. [Performance](#performance)
9. [Testing](#testing)

## Overview
The Todo App frontend is a responsive Next.js 16 application built with TypeScript and Tailwind CSS. It provides a complete task management interface with authentication, CRUD operations, and responsive design.

## Architecture
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Build Tool**: Next.js

### Directory Structure
```
src/
├── app/                 # Next.js App Router pages
│   ├── (auth)/         # Authentication routes
│   ├── dashboard/      # Dashboard pages
│   └── tasks/          # Task management pages
├── components/         # Reusable UI components
├── hooks/             # Custom React hooks
├── lib/               # Shared utilities and services
├── services/          # API service modules
├── styles/            # Global styles
└── types/             # Type definitions
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies: `npm install`
3. Set environment variables in `.env.local`:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```
4. Run the development server: `npm run dev`

### Environment Variables
- `NEXT_PUBLIC_API_BASE_URL`: Backend API base URL

## Components

### Layout Component
The main layout provides:
- Responsive sidebar navigation
- Mobile-friendly drawer menu
- Authentication-aware user controls
- Accessibility features

### Task Components
- `TaskItem`: Displays individual task with status indicators
- `TaskForm`: Handles task creation and editing
- `Notification`: Toast notifications for user feedback

### Form Components
- `Input`: Accessible input fields
- `Textarea`: Accessible text areas
- `Button`: Accessible buttons with loading states

## API Integration

### Service Modules
API calls are abstracted through service modules:

#### Task Service
Handles all task-related API operations:
- `getTasks(userId, params)`: Fetch user tasks with pagination/filtering
- `getTaskById(userId, taskId)`: Fetch specific task
- `createTask(userId, taskData)`: Create new task
- `updateTask(userId, taskId, taskData)`: Update task
- `deleteTask(userId, taskId)`: Delete task
- `toggleTaskCompletion(userId, taskId, completed)`: Toggle completion

#### Auth Service
Handles authentication operations:
- `login(email, password)`: User login
- `signup(name, email, password)`: User registration
- `logout()`: User logout
- `getToken()`: Get stored token
- `isAuthenticated()`: Check auth status

### Error Handling
- Global error handling via Axios interceptors
- Automatic token refresh
- User-friendly error messages
- Unauthorized request handling

## Authentication

### Auth Provider
The `AuthProvider` manages:
- User session state
- Token storage and retrieval
- Login/logout functionality
- Authentication status

### Protected Routes
Middleware ensures only authenticated users can access:
- Task management pages
- User-specific data

### Security Features
- JWT token validation
- Secure token storage
- Automatic logout on token expiration
- User data isolation

## Accessibility

### Features Implemented
- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus management
- Screen reader announcements
- Color contrast compliance (WCAG AA)

### Accessibility Utilities
- Focus trap for modals
- Keyboard navigation for lists
- Screen reader announcements
- Color contrast checker

## Performance

### Optimizations
- Image lazy loading
- Component memoization
- Virtual scrolling for large lists
- Debounced API calls
- Efficient state updates

### Performance Monitoring
- Function execution timing
- Web vitals tracking
- Performance bottleneck identification

## Testing

### Test Strategy
- Unit tests for components
- Integration tests for API flows
- End-to-end tests for user journeys
- Accessibility tests

### Test Commands
- `npm test`: Run all tests
- `npm test:unit`: Run unit tests
- `npm test:integration`: Run integration tests
- `npm test:e2e`: Run end-to-end tests

## Deployment

### Build
- `npm run build`: Create production build
- `npm run start`: Start production server

### Environment Configuration
Production builds support:
- Environment-specific API URLs
- Analytics integration
- Performance monitoring