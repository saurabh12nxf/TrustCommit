import axios, { AxiosInstance } from 'axios';

export class ApiService {
  private static createClient(baseURL: string): AxiosInstance {
    return axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Scan a local repository via API
   */
  static async scanRepository(repoPath: string, repoName: string, apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    const response = await client.post('/api/scan-repository', {
      repoPath,
      repoName
    });
    
    return response.data;
  }

  /**
   * Scan a GitHub repository via API
   */
  static async scanGithubRepository(githubUrl: string, apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    // Extract repo name from GitHub URL
    const repoName = githubUrl.split('/').pop()?.replace('.git', '') || 'unknown';
    
    const response = await client.post('/api/scan-github', {
      githubUrl,
      repoName
    });
    
    return response.data;
  }

  /**
   * Verify a specific commit via API
   */
  static async verifyCommit(repoPath: string, commitHash: string, apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    const response = await client.post('/api/verify-commit', {
      repoPath,
      commitHash
    });
    
    return response.data;
  }

  /**
   * Get trust report for a repository
   */
  static async getTrustReport(repoId: string, apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    const response = await client.get(`/api/trust-report/${repoId}`);
    
    return response.data;
  }

  /**
   * Get contributors for a repository
   */
  static async getContributors(repoId: string, apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    const response = await client.get(`/api/contributors/${repoId}`);
    
    return response.data;
  }

  /**
   * Check API health
   */
  static async checkHealth(apiUrl: string) {
    const client = this.createClient(apiUrl);
    
    const response = await client.get('/health');
    
    return response.data;
  }
}