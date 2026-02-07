import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '@/lib/authService';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock the API client
vi.mock('@/lib/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should store token and user data on successful login', async () => {
      const mockResponse = {
        data: {
          token: 'mock-jwt-token',
          user: { id: 1, email: 'test@example.com', username: 'testuser' },
        },
      };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.post).mockResolvedValue(mockResponse);

      const result = await authService.login('test@example.com', 'password123');

      expect(apiClient.default.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });

      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-jwt-token');
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'user',
        JSON.stringify({ id: 1, email: 'test@example.com', username: 'testuser' })
      );

      expect(result).toEqual({
        token: 'mock-jwt-token',
        user: { id: 1, email: 'test@example.com', username: 'testuser' },
      });
    });
  });

  describe('signup', () => {
    it('should store token and user data on successful signup', async () => {
      const mockResponse = {
        data: {
          token: 'mock-jwt-token',
          user: { id: 1, email: 'new@example.com', username: 'newuser', name: 'New User' },
        },
      };

      const apiClient = await import('@/lib/api');
      vi.mocked(apiClient.default.post).mockResolvedValue(mockResponse);

      const result = await authService.signup('New User', 'new@example.com', 'password123');

      expect(apiClient.default.post).toHaveBeenCalledWith('/auth/signup', {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
      });

      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-jwt-token');
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'user',
        JSON.stringify({ id: 1, email: 'new@example.com', username: 'newuser', name: 'New User' })
      );

      expect(result).toEqual({
        token: 'mock-jwt-token',
        user: { id: 1, email: 'new@example.com', username: 'newuser', name: 'New User' },
      });
    });
  });

  describe('logout', () => {
    it('should clear stored authentication data', async () => {
      await authService.logout();

      expect(localStorage.removeItem).toHaveBeenCalledWith('token');
      expect(localStorage.removeItem).toHaveBeenCalledWith('user');
    });
  });

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorageMock.getItem.mockReturnValue('mock-token');

      const token = authService.getToken();

      expect(token).toBe('mock-token');
      expect(localStorage.getItem).toHaveBeenCalledWith('token');
    });

    it('should return null if no token exists', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const token = authService.getToken();

      expect(token).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      localStorageMock.getItem.mockReturnValue('mock-token');

      const authenticated = authService.isAuthenticated();

      expect(authenticated).toBe(true);
    });

    it('should return false when no token exists', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const authenticated = authService.isAuthenticated();

      expect(authenticated).toBe(false);
    });
  });

  describe('getUser', () => {
    it('should return parsed user object from localStorage', () => {
      const mockUser = { id: 1, email: 'test@example.com', username: 'testuser' };
      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockUser));

      const user = authService.getUser();

      expect(user).toEqual(mockUser);
      expect(localStorage.getItem).toHaveBeenCalledWith('user');
    });

    it('should return null when no user data exists', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const user = authService.getUser();

      expect(user).toBeNull();
    });

    it('should return null when user data is invalid JSON', () => {
      localStorageMock.getItem.mockReturnValue('invalid-json');

      const user = authService.getUser();

      expect(user).toBeNull();
    });
  });
});