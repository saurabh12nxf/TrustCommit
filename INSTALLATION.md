# 📦 TrustCommit Installation Guide

This guide will walk you through setting up TrustCommit on your system.

## 🎯 Quick Start (Docker - Recommended)

The fastest way to get TrustCommit running is using Docker:

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/trustcommit.git
cd trustcommit

# 2. Start all services
docker-compose up -d

# 3. Wait for services to start (about 30 seconds)
docker-compose logs -f

# 4. Access the application
# Dashboard: http://localhost:3000
# API: http://localhost:5000
# Login: admin / trustcommit2024
```

## 🛠️ Manual Installation

### Prerequisites

Ensure you have the following installed:

- **Node.js 18+**: [Download here](https://nodejs.org/)
- **PostgreSQL 13+**: [Download here](https://www.postgresql.org/download/)
- **Git**: [Download here](https://git-scm.com/downloads)
- **npm or yarn**: Comes with Node.js

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/trustcommit.git
cd trustcommit
```

### Step 2: Database Setup

1. **Create PostgreSQL database:**
   ```sql
   CREATE DATABASE trustcommit;
   CREATE USER trustcommit WITH PASSWORD 'trustcommit_password';
   GRANT ALL PRIVILEGES ON DATABASE trustcommit TO trustcommit;
   ```

2. **Or use Docker for just the database:**
   ```bash
   docker run -d \
     --name trustcommit-db \
     -e POSTGRES_DB=trustcommit \
     -e POSTGRES_USER=trustcommit \
     -e POSTGRES_PASSWORD=trustcommit_password \
     -p 5432:5432 \
     postgres:15-alpine
   ```

### Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Setup environment
cp ../.env.example .env

# Edit .env file with your database credentials
# DATABASE_URL="postgresql://trustcommit:trustcommit_password@localhost:5432/trustcommit"

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Start development server
npm run dev
```

The backend will be available at `http://localhost:5000`

### Step 4: Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Step 5: CLI Setup (Optional)

```bash
cd ../cli

# Install dependencies
npm install

# Build the CLI
npm run build

# Link globally (makes 'trustcommit' command available)
npm link

# Test the CLI
trustcommit --help
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```bash
# Database Configuration
DATABASE_URL="postgresql://trustcommit:trustcommit_password@localhost:5432/trustcommit"

# JWT Secret (change this in production!)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"
```

### Frontend Configuration

Create a `.env` file in the frontend directory:

```bash
# API URL
VITE_API_URL=http://localhost:5000
```

## 🚀 Production Deployment

### Option 1: Docker Production

1. **Create production environment file:**
   ```bash
   cp .env.example .env.production
   # Edit with production values
   ```

2. **Deploy with Docker Compose:**
   ```bash
   docker-compose -f docker-compose.yml up -d
   ```

### Option 2: Manual Production

1. **Backend Production:**
   ```bash
   cd backend
   npm ci --only=production
   npm run build
   NODE_ENV=production npm start
   ```

2. **Frontend Production:**
   ```bash
   cd frontend
   npm ci
   npm run build
   # Serve dist/ folder with nginx or similar
   ```

### Option 3: Cloud Deployment

#### Heroku
```bash
# Install Heroku CLI
# Create Heroku apps
heroku create trustcommit-backend
heroku create trustcommit-frontend

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev -a trustcommit-backend

# Deploy backend
cd backend
git subtree push --prefix=backend heroku main

# Deploy frontend
cd ../frontend
# Configure build pack and deploy
```

#### AWS/DigitalOcean
- Use Docker images with container services
- Set up RDS for PostgreSQL
- Configure load balancer and SSL

## 🧪 Verification

### Test Backend
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","message":"TrustCommit API is running"}
```

### Test Frontend
Open `http://localhost:3000` in your browser and login with:
- Username: `admin`
- Password: `trustcommit2024`

### Test CLI
```bash
trustcommit --version
trustcommit --help
```

## 🔍 Troubleshooting

### Common Issues

#### Database Connection Error
```
Error: Can't reach database server
```
**Solution:**
- Check PostgreSQL is running: `pg_ctl status`
- Verify connection string in `.env`
- Check firewall settings

#### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:**
- Kill process using port: `lsof -ti:5000 | xargs kill -9`
- Or change PORT in `.env`

#### Prisma Migration Error
```
Error: Migration failed
```
**Solution:**
```bash
npx prisma migrate reset
npx prisma migrate dev
```

#### Frontend Build Error
```
Error: Module not found
```
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

#### CLI Command Not Found
```
trustcommit: command not found
```
**Solution:**
```bash
cd cli
npm link
# Or use: npx ts-node src/index.ts
```

### Debug Mode

Enable debug logging:
```bash
# Backend
DEBUG=* npm run dev

# Frontend
VITE_DEBUG=true npm run dev
```

### Log Files

Check application logs:
```bash
# Docker logs
docker-compose logs backend
docker-compose logs frontend

# PM2 logs (if using PM2)
pm2 logs trustcommit-backend
```

## 🔒 Security Setup

### Production Security Checklist

1. **Change Default Credentials:**
   - Update JWT_SECRET
   - Change default admin password
   - Use strong database passwords

2. **Enable HTTPS:**
   - Get SSL certificate (Let's Encrypt)
   - Configure reverse proxy (nginx)
   - Update CORS settings

3. **Database Security:**
   - Enable SSL connections
   - Restrict database access
   - Regular backups

4. **Server Security:**
   - Keep dependencies updated
   - Enable firewall
   - Monitor logs

### Environment-Specific Settings

#### Development
```bash
NODE_ENV=development
DEBUG=true
LOG_LEVEL=debug
```

#### Staging
```bash
NODE_ENV=staging
DEBUG=false
LOG_LEVEL=info
```

#### Production
```bash
NODE_ENV=production
DEBUG=false
LOG_LEVEL=error
ENABLE_MONITORING=true
```

## 📊 Monitoring Setup

### Health Checks
```bash
# Add to crontab for monitoring
*/5 * * * * curl -f http://localhost:5000/health || echo "Backend down"
```

### Log Rotation
```bash
# Setup logrotate for application logs
sudo nano /etc/logrotate.d/trustcommit
```

### Performance Monitoring
- Use tools like New Relic, DataDog, or Prometheus
- Monitor database performance
- Track API response times

## 🆘 Getting Help

If you encounter issues:

1. **Check the logs** first
2. **Search existing issues** on GitHub
3. **Create a new issue** with:
   - Operating system
   - Node.js version
   - Error messages
   - Steps to reproduce

## 📚 Next Steps

After installation:

1. **Read the User Guide** for usage instructions
2. **Configure GPG keys** for signature verification
3. **Set up your first repository scan**
4. **Explore the API documentation**
5. **Customize the dashboard** for your needs

---

**Need help? Open an issue on GitHub or check our documentation!**