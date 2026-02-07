# Todo App Frontend

A responsive task management application built with Next.js, TypeScript, and Tailwind CSS.

This is the frontend component of a full-stack todo application. For the complete application setup, see the root directory README.

## Features

- 📱 **Fully Responsive**: Works on mobile, tablet, and desktop
- 🔐 **Secure Authentication**: JWT-based authentication with user isolation
- ✅ **Task Management**: Complete CRUD operations for tasks
- 🎨 **Modern UI**: Clean, intuitive interface with Tailwind CSS
- ♿ **Accessible**: WCAG 2.1 AA compliant
- ⚡ **Performant**: Optimized for speed and efficiency

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Icons**: Heroicons (via inline SVG)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API URL
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Visit `http://localhost:3000` in your browser

## Environment Variables

Create a `.env.local` file in the root directory:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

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

## API Integration

The frontend communicates with the backend API at `/api/users/{user_id}/tasks` endpoints. All API calls are authenticated using JWT tokens stored in localStorage.

### Available Endpoints

- `GET /api/users/{user_id}/tasks` - Get user's tasks
- `POST /api/users/{user_id}/tasks` - Create a new task
- `GET /api/users/{user_id}/tasks/{task_id}` - Get specific task
- `PUT /api/users/{user_id}/tasks/{task_id}` - Update task
- `DELETE /api/users/{user_id}/tasks/{task_id}` - Delete task
- `PATCH /api/users/{user_id}/tasks/{task_id}/complete` - Toggle completion

## Authentication Flow

1. User registers or logs in
2. JWT token is stored in localStorage
3. Token is attached to all API requests as `Authorization: Bearer {token}`
4. Backend validates token and extracts user ID
5. User can only access their own tasks

## Testing

Tests cover:
- Component functionality
- API integration
- Authentication flows
- Responsive behavior
- Accessibility

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT