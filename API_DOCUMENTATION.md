# 📡 TrustCommit API Documentation

Complete API reference for the TrustCommit GPG Signature Verification Tool.

## 🔗 Base URL

```
http://localhost:5000
```

## 🔐 Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```bash
Authorization: Bearer <your-jwt-token>
```

### Get Authentication Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "trustcommit2024"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "username": "admin",
    "role": "admin"
  }
}
```

## 📋 Endpoints

### Health Check

#### GET /health
Check if the API is running.

**No authentication required**

```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "status": "ok",
  "message": "TrustCommit API is running",
  "timestamp": "2024-01-07T10:30:00.000Z",
  "version": "1.0.0"
}
```

---

### Repository Scanning

#### POST /api/scan-repository
Scan a local Git repository for GPG signature verification.

**Authentication required**

**Request Body:**
```json
{
  "repoPath": "/path/to/repository",
  "repoName": "my-project"
}
```

**Response:**
```json
{
  "message": "Scan completed successfully",
  "repository": "my-project",
  "stats": {
    "total": 150,
    "valid": 120
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/scan-repository \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "repoPath": "/home/user/my-project",
    "repoName": "my-project"
  }'
```

#### POST /api/scan-github
Scan a GitHub repository by URL.

**Authentication required**

**Request Body:**
```json
{
  "githubUrl": "https://github.com/username/repository",
  "repoName": "repository"
}
```

**Response:**
```json
{
  "message": "Scan completed successfully",
  "repository": "repository",
  "stats": {
    "total": 89,
    "valid": 67
  }
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/scan-github \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "githubUrl": "https://github.com/octocat/Hello-World",
    "repoName": "Hello-World"
  }'
```

---

### Commit Verification

#### POST /api/verify-commit
Verify a specific commit's GPG signature.

**Authentication required**

**Request Body:**
```json
{
  "repoPath": "/path/to/repository",
  "commitHash": "abc123def456"
}
```

**Response:**
```json
{
  "commit": {
    "hash": "abc123def456",
    "message": "Add new feature",
    "author": "John Doe",
    "email": "john@example.com",
    "date": "2024-01-07T10:30:00.000Z"
  },
  "verification": {
    "isSigned": true,
    "isValid": true,
    "status": "G",
    "keyId": "ABCD1234EFGH5678"
  }
}
```

**Signature Status Codes:**
- `G`: Good signature (valid)
- `B`: Bad signature (invalid)
- `U`: Untrusted signature
- `X`: Expired signature
- `Y`: Signature from expired key
- `R`: Signature from revoked key
- `E`: Signature verification error
- `N`: No signature

**Example:**
```bash
curl -X POST http://localhost:5000/api/verify-commit \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "repoPath": "/home/user/my-project",
    "commitHash": "abc123def456"
  }'
```

---

### Reports

#### GET /api/trust-report/:repoId
Get trust report for a repository.

**Authentication required**

**Parameters:**
- `repoId` (string): Repository ID

**Response:**
```json
{
  "repository": {
    "id": "repo-uuid",
    "name": "my-project",
    "url": "local:///home/user/my-project",
    "createdAt": "2024-01-07T10:30:00.000Z"
  },
  "stats": {
    "totalCommits": 150,
    "signedCommits": 140,
    "validCommits": 120,
    "trustPercentage": 80.0
  }
}
```

**Example:**
```bash
curl http://localhost:5000/api/trust-report/repo-uuid \
  -H "Authorization: Bearer <token>"
```

#### GET /api/contributors/:repoId
Get contributors and their trust scores for a repository.

**Authentication required**

**Parameters:**
- `repoId` (string): Repository ID

**Response:**
```json
{
  "contributors": [
    {
      "id": "contributor-uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "trustScore": 85.5,
      "_count": {
        "commits": 45
      }
    },
    {
      "id": "contributor-uuid-2",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "trustScore": 92.1,
      "_count": {
        "commits": 32
      }
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:5000/api/contributors/repo-uuid \
  -H "Authorization: Bearer <token>"
```

---

### Authentication

#### POST /api/auth/login
Authenticate user and get JWT token.

**No authentication required**

**Request Body:**
```json
{
  "username": "admin",
  "password": "trustcommit2024"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "username": "admin",
    "role": "admin"
  }
}
```

#### GET /api/auth/validate
Validate JWT token.

**Authentication required**

**Response:**
```json
{
  "valid": true,
  "message": "Token is valid"
}
```

---

## 🚨 Error Responses

### Standard Error Format

```json
{
  "error": "Error message",
  "details": "Additional error details (optional)"
}
```

### Common HTTP Status Codes

- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

### Example Error Responses

#### Validation Error (400)
```json
{
  "error": "Validation Error",
  "details": [
    {
      "code": "invalid_type",
      "expected": "string",
      "received": "undefined",
      "path": ["repoPath"],
      "message": "Repository path is required"
    }
  ]
}
```

#### Authentication Error (401)
```json
{
  "error": "Access token required"
}
```

#### Rate Limit Error (429)
```json
{
  "error": "Too many requests",
  "retryAfter": 900
}
```

---

## 🔄 Rate Limiting

### Limits

- **General API**: 100 requests per 15 minutes
- **Scan endpoints**: 10 requests per 15 minutes

### Headers

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2024-01-07T10:45:00.000Z
```

---

## 📝 Request/Response Examples

### Complete Workflow Example

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"trustcommit2024"}' \
  | jq -r '.token')

# 2. Scan repository
SCAN_RESULT=$(curl -s -X POST http://localhost:5000/api/scan-repository \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"repoPath":"/path/to/repo","repoName":"my-project"}')

# 3. Get repository ID (you'd extract this from your database)
REPO_ID="your-repo-uuid"

# 4. Get trust report
curl -s http://localhost:5000/api/trust-report/$REPO_ID \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.'

# 5. Get contributors
curl -s http://localhost:5000/api/contributors/$REPO_ID \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.'
```

### JavaScript/Node.js Example

```javascript
const axios = require('axios');

const API_BASE = 'http://localhost:5000';

class TrustCommitAPI {
  constructor() {
    this.token = null;
    this.client = axios.create({
      baseURL: API_BASE,
      timeout: 30000,
    });
    
    // Add auth header to requests
    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });
  }

  async login(username, password) {
    const response = await this.client.post('/api/auth/login', {
      username,
      password,
    });
    this.token = response.data.token;
    return response.data;
  }

  async scanRepository(repoPath, repoName) {
    const response = await this.client.post('/api/scan-repository', {
      repoPath,
      repoName,
    });
    return response.data;
  }

  async verifyCommit(repoPath, commitHash) {
    const response = await this.client.post('/api/verify-commit', {
      repoPath,
      commitHash,
    });
    return response.data;
  }

  async getTrustReport(repoId) {
    const response = await this.client.get(`/api/trust-report/${repoId}`);
    return response.data;
  }
}

// Usage
async function example() {
  const api = new TrustCommitAPI();
  
  // Login
  await api.login('admin', 'trustcommit2024');
  
  // Scan repository
  const scanResult = await api.scanRepository('/path/to/repo', 'my-project');
  console.log('Scan result:', scanResult);
  
  // Verify specific commit
  const verification = await api.verifyCommit('/path/to/repo', 'abc123');
  console.log('Verification:', verification);
}
```

### Python Example

```python
import requests
import json

class TrustCommitAPI:
    def __init__(self, base_url='http://localhost:5000'):
        self.base_url = base_url
        self.token = None
        self.session = requests.Session()
    
    def login(self, username, password):
        response = self.session.post(f'{self.base_url}/api/auth/login', json={
            'username': username,
            'password': password
        })
        response.raise_for_status()
        data = response.json()
        self.token = data['token']
        self.session.headers.update({'Authorization': f'Bearer {self.token}'})
        return data
    
    def scan_repository(self, repo_path, repo_name):
        response = self.session.post(f'{self.base_url}/api/scan-repository', json={
            'repoPath': repo_path,
            'repoName': repo_name
        })
        response.raise_for_status()
        return response.json()
    
    def verify_commit(self, repo_path, commit_hash):
        response = self.session.post(f'{self.base_url}/api/verify-commit', json={
            'repoPath': repo_path,
            'commitHash': commit_hash
        })
        response.raise_for_status()
        return response.json()

# Usage
api = TrustCommitAPI()
api.login('admin', 'trustcommit2024')
result = api.scan_repository('/path/to/repo', 'my-project')
print(json.dumps(result, indent=2))
```

---

## 🔧 Development

### Adding New Endpoints

1. **Create controller function** in `backend/src/controllers/`
2. **Add route** in `backend/src/routes/`
3. **Add validation middleware** if needed
4. **Update this documentation**

### Testing API Endpoints

Use the provided Postman collection or create tests:

```javascript
// Example test with Jest
describe('API Tests', () => {
  test('should scan repository', async () => {
    const response = await request(app)
      .post('/api/scan-repository')
      .set('Authorization', `Bearer ${token}`)
      .send({
        repoPath: '/test/repo',
        repoName: 'test-repo'
      });
    
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Scan completed successfully');
  });
});
```

---

## 📚 Additional Resources

- **OpenAPI/Swagger**: Available at `/api/docs` (when implemented)
- **Postman Collection**: Import the provided collection for easy testing
- **SDK Libraries**: Official SDKs for popular languages (planned)

---

**Questions? Open an issue on GitHub or check our documentation!**