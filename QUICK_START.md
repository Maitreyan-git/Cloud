# Quick Start Guide - Cloud App Development Setup

## 🚀 Getting Started (5 minutes)

### Prerequisites
- Node.js 18+ and npm
- MySQL Server (local or RDS)
- AWS S3 bucket (optional for local development)
- Git

### 1. Clone Repository
```bash
git clone https://github.com/DIVAKAR-0110/CLOUD-COMPUTING-PROJECT .
cd CLOUD-COMPUTING-PROJECT
```

### 2. Backend Setup

#### 2.1 Install Dependencies
```bash
cd backend
npm install
```

#### 2.2 Create Environment File
```bash
cp .env.example .env
```

#### 2.3 Edit .env File
```
# For local development with MySQL
DB_HOST=localhost
DB_PORT=3306
DB_NAME=cloud_app
DB_USER=root
DB_PASSWORD=your_password

# JWT Secret (generate with: openssl rand -hex 32)
JWT_SECRET=your_generated_secret_here

# AWS Configuration (optional for local dev)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
S3_BUCKET_NAME=your-bucket-name
```

#### 2.3 Create Database
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE cloud_app;
EXIT;
```

#### 2.4 Run Database Migration
```bash
npm run migrate
```

This creates tables and a sample user:
- Email: `demo@example.com`
- Password: `demo123456`

#### 2.5 Start Backend Server
```bash
npm run dev
```

Server runs on: `http://localhost:5000`

### 3. Frontend Setup

#### 3.1 Install Dependencies
```bash
cd ../frontend
npm install
```

#### 3.2 Start Development Server
```bash
npm run dev
```

Frontend runs on: `http://localhost:5000` (or `http://localhost:5173` depending on Vite config)

### 4. Test the Application
```
1. Open http://localhost:5173 (or 3000)
2. Login with:
   - Email: demo@example.com
   - Password: demo123456
3. Try uploading a file (will require S3 credentials for external storage)
4. Check out the monitoring dashboard
```

---

## 📚 Project Structure

```
CLOUD-COMPUTING-PROJECT/
├── backend/                    # Node.js Express API
│   ├── config/                 # Database configuration
│   ├── models/                 # Sequelize models (User, File, Metric, Alert)
│   ├── routes/                 # API endpoints
│   ├── middleware/             # Auth, file upload
│   ├── tests/                  # Testing scripts
│   ├── migrations/             # Database setup
│   ├── server.js               # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/                   # Vite/Vue Frontend
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── scripts/                    # Deployment scripts
│   ├── setup-ec2.sh
│   └── load-test.sh
├── AWS_DEPLOYMENT_GUIDE.md     # AWS setup instructions
├── CPU_MONITORING_ANALYSIS.md  # Performance monitoring guide
└── README.md
```

---

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Files
- `POST /api/files/upload` - Upload file to S3
- `GET /api/files` - List user's files
- `GET /api/files/:id` - Get file details
- `DELETE /api/files/:id` - Delete file
- `GET /api/files/download/:id` - Get download link

### Monitoring
- `GET /api/metrics` - Get CPU/Memory metrics
- `GET /api/metrics/summary` - Get summary stats
- `GET /api/metrics/spikes` - Get CPU spikes only

### Alerts
- `GET /api/alerts` - List all alerts
- `GET /api/alerts/active` - Get unresolved alerts
- `POST /api/alerts` - Create alert
- `PATCH /api/alerts/:id/resolve` - Mark resolved

### Health
- `GET /api/health` - API health check

---

## 🧪 Testing

### Run API Tests
```bash
cd backend
npm run test
```

This tests:
- User registration and login
- File upload and retrieval
- Metrics collection
- Alert system

### Run Stress/Load Tests
```bash
# Using custom Node.js script
npm run stress-test

# Or with Apache Bench (if installed)
ab -n 1000 -c 50 http://localhost:5000/api/health
```

**Analyze Results:**
- Requests/sec: Should be > 100
- Avg Response Time: Should be < 200ms
- Success Rate: Should be 100%

---

## 🔧 Available Commands

### Backend
```bash
npm start              # Run production server
npm run dev           # Run development server with auto-reload
npm run migrate       # Create/update database tables
npm run test          # Run API tests
npm run stress-test   # Run load testing
```

### Frontend
```bash
npm run dev           # Start dev server with HMR
npm run build         # Build for production
npm run preview       # Preview production build
```

---

## 📊 Real-Time Monitoring

The app includes real-time CPU/Memory monitoring via WebSocket:

1. Navigate to **Monitoring** tab in the app
2. Click **Start Monitoring**
3. Watch live CPU and memory graphs
4. System will auto-alert if CPU > 80%

### WebSocket Events
- `start-monitoring` - Begin collecting metrics
- `stop-monitoring` - Stop collecting
- `metrics` - Real-time metric data
- `error` - Connection errors

---

## 🔒 Security Best Practices

### Local Development
1. Keep `.env` file local (never commit to git)
2. Change default password after registration
3. Use strong JWT_SECRET

### Production
1. Enable HTTPS/SSL
2. Use RDS Multi-AZ for database redundancy
3. Enable S3 encryption
4. Setup AWS WAF (Web Application Firewall)
5. Use AWS Secrets Manager for credentials
6. Regular security audits
7. Enable VPC for private networking

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

### Database Connection Error
```bash
# Check MySQL is running
mysql -u root -p -e "SELECT 1"

# Verify .env credentials
cat backend/.env | grep DB_
```

### File Upload Problems
```bash
# Check S3 credentials
aws s3 ls s3://your-bucket-name

# Verify IAM permissions
aws iam get-user
```

### Frontend Not Loading
```bash
# Clear cache and rebuild
rm -rf frontend/node_modules frontend/dist
cd frontend
npm install
npm run build
```

---

## 📈 Performance Targets

| Metric | Target | How to Monitor |
|--------|--------|----------------|
| API Response Time | < 200ms | DevTools Network tab |
| CPU Usage | < 70% | Monitoring dashboard |
| Memory Usage | < 500MB | `ps aux` or PM2 |
| Requests/sec | > 100 | Load test results |
| Database Queries | < 100ms | Database logs |
| File Upload Speed | > 1MB/s | S3 CloudWatch metrics |

---

## 🚀 Next Steps

1. **Local Development**: Follow this guide to get running locally
2. **AWS Setup**: See `AWS_DEPLOYMENT_GUIDE.md` for AWS deployment
3. **Monitoring**: Check `CPU_MONITORING_ANALYSIS.md` for performance monitoring
4. **Production**: Setup SSL, load balancer, and auto-scaling

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review application logs: `pm2 logs`
3. Check AWS CloudWatch metrics
4. Review API documentation in backend/README.md

---

**Last Updated**: April 17, 2026
**Version**: 1.0.0
