# Security Configuration Guide

## Authentication & Security Setup

This guide provides instructions for configuring the authentication and security features of the Todo application.

### Environment Variables

To configure the authentication system, update your `.env` file with the following variables:

```env
# JWT Configuration for Better Auth
BETTER_AUTH_SECRET=your-super-secret-jwt-key-here
BETTER_AUTH_JWT_EXPIRES_IN=24h

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/todo_app

# Environment (set to "production" in production)
ENVIRONMENT=development
```

### Secret Key Generation

For security, generate a strong secret key for JWT signing:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Or use any other secure random string generator.

### Production Considerations

1. **Secret Management**: Store `BETTER_AUTH_SECRET` in a secure vault in production, not in environment variables directly
2. **HTTPS Required**: Ensure all authentication traffic happens over HTTPS in production
3. **Token Expiration**: Adjust `BETTER_AUTH_JWT_EXPIRES_IN` based on your security requirements (shorter for higher security)
4. **Logging**: Monitor authentication-related logs for potential security incidents

### Middleware Configuration

The authentication middleware is automatically applied to all protected endpoints. Public endpoints like `/docs`, `/redoc`, and `/openapi.json` are exempt from authentication requirements.

### Error Handling

Authentication errors return standard HTTP status codes:
- `401 Unauthorized`: Invalid or missing token
- `403 Forbidden`: Valid token but insufficient permissions
- `404 Not Found`: Attempt to access resources that don't belong to the user (returned instead of 403 to prevent user enumeration)

### Security Headers

The application automatically includes security headers:
- `WWW-Authenticate` for 401 responses
- Proper CORS configuration (if enabled)
- Content Security Policy headers (configurable)

### User Isolation

The system enforces user isolation at the API level:
- Users can only access their own tasks
- Attempting to access another user's data returns 401/404
- All data queries are filtered by the authenticated user ID