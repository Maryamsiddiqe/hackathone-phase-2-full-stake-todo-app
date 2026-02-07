import { NextRequest, NextResponse } from 'next/server'

// Middleware to protect routes that require authentication
export function middleware(request: NextRequest) {
  // Define public routes that don't require authentication
  const publicPaths = ['/auth/login', '/auth/signup', '/']

  // Check if the current path is a public route
  const isPublicPath = publicPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  // Get the authentication token from cookies or localStorage
  // In a real app, you would check for the actual token
  const token = request.cookies.get('token')?.value || getTokenFromLocalStorage()

  // If user is not authenticated and trying to access a protected route
  if (!token && !isPublicPath) {
    // Redirect to login page
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // If user is authenticated and trying to access auth pages, redirect to tasks
  if (token && (request.nextUrl.pathname === '/auth/login' || request.nextUrl.pathname === '/auth/signup')) {
    if (request.nextUrl.pathname.includes('/auth')) {
      return NextResponse.redirect(new URL('/tasks', request.url))
    }
  }

  // Continue with the request
  return NextResponse.next()
}

// Helper function to get token from localStorage (for client-side)
function getTokenFromLocalStorage() {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem('token')
  }
  return null
}

// Define which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}