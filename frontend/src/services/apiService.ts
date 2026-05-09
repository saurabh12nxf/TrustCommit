import axios, { AxiosInstance } from 'axios';
import { authService } from './authService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
    });

    // Add auth header to all requests
    this.client.interceptors.request.use((config) => {
      const authHeaders = authService.getAuthHeader();
      if (config.headers) {
        Object.assign(config.headers, authHeaders);
      }
      return config;
    });

    // Handle auth errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('trustcommit-token');
          localStorage.removeItem('trustcommit-user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Health check
  async checkHealth() {
    const response = await this.client.get('/health');
    return response.data;
  }

  // Repository scanning
  async scanRepository(repoPath: string, repoName: string) {
    const response = await this.client.post('/api/scan-repository', {
      repoPath,
      repoName,
    });
    return response.data;
  }

  async scanGithubRepository(githubUrl: string, repoName: string) {
    const response = await this.client.post('/api/scan-github', {
      githubUrl,
      repoName,
    });
    return response.data;
  }

  // Commit verification
  async verifyCommit(repoPath: string, commitHash: string) {
    const response = await this.client.post('/api/verify-commit', {
      repoPath,
      commitHash,
    });
    return response.data;
  }

  // Reports
  async getTrustReport(repoId: string) {
    const response = await this.client.get(`/api/trust-report/${repoId}`);
    return response.data;
  }

  async getContributors(repoId: string) {
    const response = await this.client.get(`/api/contributors/${repoId}`);
    return response.data;
  }

  // Dashboard data
  async getDashboardStats() {
    const response = await this.client.get('/api/dashboard/stats');
    return response.data;
  }

  async getRepositories() {
    const response = await this.client.get('/api/dashboard/repositories');
    return response.data;
  }

  // Scan history
  async getScanHistory() {
    const response = await this.client.get('/api/scan-history');
    return response.data;
  }
}

export const apiService = new ApiService();