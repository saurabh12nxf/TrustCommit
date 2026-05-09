import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface LoginResponse {
  message: string;
  token: string;
  user: {
    username: string;
    role: string;
  };
}

class AuthService {
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username,
      password,
    });
    
    return response.data;
  }

  async validateToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem('trustcommit-token');
      if (!token) return false;

      const response = await axios.get(`${API_BASE_URL}/api/auth/validate`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data.valid;
    } catch (error) {
      return false;
    }
  }

  getAuthHeader() {
    const token = localStorage.getItem('trustcommit-token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

export const authService = new AuthService();