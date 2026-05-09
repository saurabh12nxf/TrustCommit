# 🔐 TrustCommit - GPG Signature Verification Tool

A production-level full-stack application for verifying GPG signatures on Git commits and repositories to ensure commits are authentic and trusted.

## 🚀 Features

### Core Functionality
- **GPG Signature Verification**: Verify commit signatures using GPG public keys
- **Repository Scanning**: Scan local and GitHub repositories for signature verification
- **Trust Score Calculation**: Calculate contributor trust scores based on verified commits
- **Batch Processing**: Verify entire repository history efficiently
- **Real-time Dashboard**: Modern web interface with charts and statistics

### Security Features
- **Input Validation**: Comprehensive validation and sanitization
- **Rate Limiting**: Prevent abuse with configurable rate limits
- **Authentication**: JWT-based authentication system
- **Security Headers**: Helmet middleware for security headers
- **Path Traversal Protection**: Prevent directory traversal attacks

### Advanced Features
- **CLI Tool**: Command-line interface for automation
- **GitHub Integration**: Direct GitHub repository scanning
- **Export Capabilities**: JSON and PDF report generation
- **Dark Mode**: Professional dark/light theme support
- **Responsive Design**: Mobile-friendly interface

## 🏗️ Architecture

### Tech Stack
- **Backend**: Node.js, Express, TypeScript
- **Frontend**: React, TailwindCSS, Vite
- **Database**: PostgreSQL with Prisma ORM
- **CLI**: Commander.js with Chalk for colored output
- **Cryptography**: OpenPGP.js for signature verification
- **Git Integration**: simple-git for repository operations

### Project Structure
```
trustcommit/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   └── index.ts         # Server entry point
│   ├── prisma/              # Database schema
│   └── Dockerfile
├── frontend/                # React dashboard
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts
│   │   ├── services/        # API services
│   │   └── main.tsx         # App entry point
│   └── Dockerfile
├── cli/                     # Command-line tool
│   ├── src/
│   │   ├── commands/        # CLI commands
│   │   ├── services/        # CLI services
│   │   └── index.ts         # CLI entry point
│   └── package.json
└── docker-compose.yml       # Docker orchestration
```

## 📋 Prerequisites

- **Node.js** 18+ 
- **PostgreSQL** 13+
- **Git** (for repository operations)
- **Docker** (optional, for containerized deployment)

## 🛠️ Installation

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/trustcommit.git
   cd trustcommit
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Dashboard: http://localhost:3000
   - API: http://localhost:5000
   - Login: `admin` / `trustcommit2024`

### Option 2: Manual Installation

1. **Clone and setup**
   ```bash
   git clone https://github.com/yourusername/trustcommit.git
   cd trustcommit
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp ../.env.example .env
   # Edit .env with your database credentials
   npx prisma migrate dev
   npx prisma generate
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Setup CLI (Optional)**
   ```bash
   cd ../cli
   npm install
   npm run build
   npm link  # Makes 'trustcommit' command available globally
   ```

## 🎯 Usage

### Web Dashboard

1. **Login**: Use `admin` / `trustcommit2024`
2. **Scan Repository**: Click "Scan Repository" and choose local path or GitHub URL
3. **View Results**: Check dashboard for trust scores and verification status
4. **Explore Data**: Navigate through repositories, contributors, and scan history

### CLI Tool

```bash
# Scan a local repository
trustcommit scan /path/to/repo --output results.json

# Scan a GitHub repository
trustcommit scan --github https://github.com/user/repo

# Verify a specific commit
trustcommit verify /path/to/repo abc123def

# Generate trust report
trustcommit report --repo-id 123 --output report.json

# Show help
trustcommit --help
```

### API Endpoints

```bash
# Health check
GET /health

# Scan local repository
POST /api/scan-repository
{
  "repoPath": "/path/to/repo",
  "repoName": "my-project"
}

# Scan GitHub repository
POST /api/scan-github
{
  "githubUrl": "https://github.com/user/repo",
  "repoName": "my-project"
}

# Verify single commit
POST /api/verify-commit
{
  "repoPath": "/path/to/repo",
  "commitHash": "abc123def"
}

# Get trust report
GET /api/trust-report/:repoId

# Get contributors
GET /api/contributors/:repoId
```

## 🔧 Configuration

### Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/trustcommit"

# Security
JWT_SECRET="your-super-secret-jwt-key"

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### Database Schema

The application uses PostgreSQL with the following main entities:
- **Repository**: Stores repository information
- **Contributor**: Stores contributor data and trust scores
- **Commit**: Stores commit details and signature verification results
- **ScanHistory**: Tracks scan operations and results

## 🧪 GPG Signature Concepts

### What are GPG Signatures?

GPG (GNU Privacy Guard) signatures provide:
- **Authenticity**: Proves the commit was made by the claimed author
- **Integrity**: Ensures the commit hasn't been tampered with
- **Non-repudiation**: The author can't deny making the commit

### Signature Status Codes

- **G**: Good signature (valid and trusted)
- **B**: Bad signature (invalid)
- **U**: Untrusted signature (valid but from untrusted key)
- **X**: Expired signature
- **Y**: Signature from expired key
- **R**: Signature from revoked key
- **E**: Signature verification error
- **N**: No signature

### Trust Score Calculation

Trust Score = (Valid Signed Commits / Total Commits) × 100

- **80-100%**: High trust (green)
- **50-79%**: Medium trust (yellow)
- **0-49%**: Low trust (red)

## 🔒 Security Considerations

### Input Validation
- Path traversal prevention
- Commit hash format validation
- GitHub URL format validation
- SQL injection prevention (Prisma ORM)

### Rate Limiting
- API endpoints: 100 requests per 15 minutes
- Scan endpoints: 10 scans per 15 minutes
- Configurable per endpoint

### Authentication
- JWT-based authentication
- Token expiration (24 hours)
- Secure password handling (in production, use proper hashing)

## 🚀 Deployment

### Production Checklist

1. **Environment Variables**
   - Set strong JWT_SECRET
   - Configure production DATABASE_URL
   - Set NODE_ENV=production

2. **Database**
   - Run migrations: `npx prisma migrate deploy`
   - Backup strategy in place

3. **Security**
   - Enable HTTPS
   - Configure proper CORS origins
   - Set up monitoring and logging

4. **Performance**
   - Enable gzip compression
   - Set up CDN for static assets
   - Configure database connection pooling

### Docker Production

```bash
# Build and deploy
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Scale services
docker-compose up -d --scale backend=3
```

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# CLI tests
cd cli
npm test

# Integration tests
npm run test:integration
```

## 📊 Monitoring

### Health Checks
- Backend: `GET /health`
- Database connectivity check
- Docker health checks configured

### Metrics
- Request rate and response times
- Database query performance
- Scan success/failure rates
- Trust score trends

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open an issue on GitHub
- **Security**: Report security issues privately

## 🎯 Roadmap

- [ ] Advanced GPG key management
- [ ] Webhook support for CI/CD integration
- [ ] SAML/OAuth authentication
- [ ] Advanced reporting and analytics
- [ ] Mobile app
- [ ] Slack/Teams notifications
- [ ] Custom trust score algorithms
- [ ] Multi-tenant support

---

**Built with ❤️ for secure software development**