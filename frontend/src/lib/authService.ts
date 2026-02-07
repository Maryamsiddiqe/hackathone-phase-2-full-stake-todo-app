import { User } from './types';
import apiClient from './api';

interface LoginResponse {
  token: string;
  user: User;
}

interface SignupResponse {
  token: string;
  user: User;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post('/auth/login', {
      email,
      password,
    });
    const { access_token, user_id, email: userEmail, name } = response.data;

    // Create user object from response
    const user = { id: user_id, email: userEmail, name };

    // Store token and user data
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token: access_token, user };
  },

  async signup(name: string, email: string, password: string): Promise<SignupResponse> {
    const response = await apiClient.post('/auth/signup', {
      name,
      email,
      password,
    });
    const { access_token, user_id, email: userEmail, name: userName } = response.data;

    // Create user object from response
    const user = { id: user_id, email: userEmail, name: userName };

    // Store token and user data
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token: access_token, user };
  },

  async logout(): Promise<void> {
    // Clear authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // In a real app, you might also want to make a server-side logout call
    // await apiClient.post('/auth/logout');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  setToken(token: string): void {
    localStorage.setItem('token', token);
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined' && userStr !== 'null') {
      try {
        return JSON.parse(userStr);
      } catch (err) {
        console.error('Failed to parse stored user:', err);
        localStorage.removeItem('user');
        return null;
      }
    }
    return null;
  },

  isAuthenticated(): boolean {
    const token = this.getToken();
    // In a real application, you might want to validate the token as well
    // For now, just check if a token exists
    return !!token;
  },

  // Method to validate token with backend (optional)
  async validateToken(): Promise<boolean> {
    try {
      // Make a request to a protected endpoint to validate the token
      await apiClient.get('/auth/validate');
      return true;
    } catch (error) {
      // If the request fails, the token might be invalid
      return false;
    }
  }
};