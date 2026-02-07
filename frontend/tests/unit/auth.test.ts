import { describe, it, expect, vi, beforeEach } from 'vitest'
import { authService } from '@/services/authService'
import apiClient from '@/lib/api'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock the API client
vi.mock('@/lib/api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  }
}))

describe('Authentication Service', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorageMock.getItem.mockClear()
    localStorageMock.setItem.mockClear()
    localStorageMock.removeItem.mockClear()
  })

  describe('login', () => {
    it('should log in user and store token and user data', async () => {
      const loginData = { email: 'test@example.com', password: 'password123' }
      const mockResponse = {
        token: 'mock-jwt-token',
        user: { id: 1, email: 'test@example.com', name: 'Test User' }
      }

      vi.mocked(apiClient.post).mockResolvedValueOnce({ data: mockResponse })

      const result = await authService.login(loginData.email, loginData.password)

      expect(apiClient.post).toHaveBeenCalledWith('/auth/login', loginData)
      expect(result).toEqual(mockResponse)
      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-jwt-token')
      expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockResponse.user))
    })
  })

  describe('signup', () => {
    it('should sign up user and store token and user data', async () => {
      const signupData = { name: 'Test User', email: 'test@example.com', password: 'password123' }
      const mockResponse = {
        token: 'mock-jwt-token',
        user: { id: 1, email: 'test@example.com', name: 'Test User' }
      }

      vi.mocked(apiClient.post).mockResolvedValueOnce({ data: mockResponse })

      const result = await authService.signup(signupData.name, signupData.email, signupData.password)

      expect(apiClient.post).toHaveBeenCalledWith('/auth/signup', signupData)
      expect(result).toEqual(mockResponse)
      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-jwt-token')
      expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockResponse.user))
    })
  })

  describe('logout', () => {
    it('should clear authentication data from localStorage', async () => {
      await authService.logout()

      expect(localStorage.removeItem).toHaveBeenCalledWith('token')
      expect(localStorage.removeItem).toHaveBeenCalledWith('user')
    })
  })

  describe('getToken', () => {
    it('should return token from localStorage', () => {
      localStorageMock.getItem.mockReturnValueOnce('mock-jwt-token')

      const token = authService.getToken()

      expect(localStorage.getItem).toHaveBeenCalledWith('token')
      expect(token).toBe('mock-jwt-token')
    })

    it('should return null if no token exists', () => {
      localStorageMock.getItem.mockReturnValueOnce(null)

      const token = authService.getToken()

      expect(localStorage.getItem).toHaveBeenCalledWith('token')
      expect(token).toBeNull()
    })
  })

  describe('setToken', () => {
    it('should store token in localStorage', () => {
      authService.setToken('new-jwt-token')

      expect(localStorage.setItem).toHaveBeenCalledWith('token', 'new-jwt-token')
    })
  })

  describe('isAuthenticated', () => {
    it('should return true if token exists', () => {
      localStorageMock.getItem.mockReturnValueOnce('mock-jwt-token')

      const result = authService.isAuthenticated()

      expect(result).toBe(true)
    })

    it('should return false if no token exists', () => {
      localStorageMock.getItem.mockReturnValueOnce(null)

      const result = authService.isAuthenticated()

      expect(result).toBe(false)
    })
  })
})