# ☁️ Cloud-Based Web Application with AWS Integration

> A complete full-stack web application demonstrating cloud computing concepts with AWS S3, RDS, EC2, and CPU monitoring.

## 🎯 Project Overview

This project is a **Cloud-Based Web Application** built for **AWS** with the following features:

- **✅ User Authentication**: Secure login/registration with JWT tokens
- **✅ File Management**: Upload, store, and manage files via AWS S3
- **✅ Database**: MySQL (RDS) for persistent data storage
- **✅ Real-Time Monitoring**: CPU and memory monitoring via WebSocket
- **✅ Performance Analysis**: CPU spike detection and alerts
- **✅ Scalable Architecture**: Ready for production deployment on AWS
- **✅ Load Testing**: Built-in stress testing for performance validation

## 📋 Requirements Met

### 1. ✅ Web Application UI
- Login/Registration page
- File upload interface  
- File listing and management
- Real-time system monitoring dashboard

### 2. ✅ Backend API (Node.js + Express)
- RESTful API with 20+ endpoints
- JWT authentication
- File upload handling
- Metrics collection
- Alert management

### 3. ✅ AWS S3 Integration
- Secure file uploads to S3
- Presigned URLs for downloads
- File metadata storage in RDS
- Private bucket configuration

### 4. ✅ MySQL Database (RDS)
- Users table with secure password storage
- FileMetadata table with S3 references
- Metrics and Alerts tables for monitoring
- Proper indexing for performance

### 5. ✅ CPU Monitoring
- Real-time CPU/Memory tracking via WebSocket
- CPU spike alerts (>80%)
- Performance metrics storage
- Historical data analysis
- Load testing scripts

### 6. ✅ AWS Deployment Scripts
- EC2 setup automation
- RDS configuration guide
- S3 bucket creation
- Environment configuration
- SSL/HTTPS setup

### 7. ✅ Documentation
- AWS Deployment Guide (step-by-step)
- Quick Start Guide (local development)
- CPU Monitoring Analysis (performance tuning)
- API Documentation
- Troubleshooting guide

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         Internet / Users                    │
└────────────────┬────────────────────────────┘
                 │
    ┌────────────▼──────────────┐
    │  AWS CloudFront (CDN)     │
    │  (Optional - Production)   │
    └────────────┬──────────────┘
                 │
    ┌────────────▼──────────────────────┐
    │  AWS Application Load Balancer    │ (Production)
    └────────────┬──────────────────────┘
                 │
    ┌────────────▼──────────────────────────────┐
    │    AWS EC2 Instance (t3.medium)          │
    │  ┌──────────────────────────────────┐   │
    │  │  Node.js Express Server          │   │
    │  │  Port: 5000                      │   │
    │  │  - Authentication                │   │
    │  │  - File Upload Handler           │   │
    │  │  - Metrics Collection            │   │
    │  │  - WebSocket (Real-time data)    │   │
    │  └──────────────────────────────────┘   │
    └────────────┬──────────────────────────────┘
                 │
        ┌────────┴─────────┐
        │                  │
   ┌────▼──────┐    ┌─────▼────┐
   │  AWS RDS  │    │  AWS S3   │
   │  MySQL    │    │  Storage  │
   │  cloud_app│    │  Files    │
   └───────────┘    └───────────┘
```

---

## 🚀 Quick Start

### Local Development (5 minutes)

```bash
# 1. Clone repository
git clone https://github.com/DIVAKAR-0110/CLOUD-COMPUTING-PROJECT
cd CLOUD-COMPUTING-PROJECT

# 2. Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
npm run migrate
npm run dev

# 3. Setup frontend (new terminal)
cd frontend
npm install
npm run dev

# 4. Access application
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
# API Health: http://localhost:5000/api/health
```

**Test login**:
- Email: `demo@example.com`
- Password: `demo123456`

---

## 📁 Project Structure

```
CLOUD-COMPUTING-PROJECT/
├── backend/                          # Node.js Express Backend
│   ├── config/
│   │   └── db.js                    # Sequelize MySQL config
│   ├── models/
│   │   ├── User.js                  # User model
│   │   ├── FileMetadata.js          # File metadata model
│   │   ├── Metric.js                # CPU/Memory metrics
│   │   ├── Alert.js                 # Alert system
│   │   └── index.js                 # Model exports
│   ├── routes/
│   │   ├── auth.js                  # Authentication endpoints
│   │   ├── files.js                 # File upload/management
│   │   ├── metrics.js               # Metrics/monitoring
│   │   └── alerts.js                # Alert management
│   ├── middleware/
│   │   ├── auth.js                  # JWT authentication
│   │   ├── upload.js                # Multer file handling
│   │   └── errorHandler.js          # Error handling
│   ├── tests/
│   │   ├── apiTests.js              # API endpoint tests
│   │   └── stressTest.js            # Load testing script
│   ├── migrations/
│   │   └── migrate.js               # Database setup
│   ├── server.js                    # Entry point
│   ├── package.json
│   └── .env.example                 # Environment template
│
├── frontend/                         # Vite/Vue Frontend
│   ├── src/
│   │   └── main.js                  # App logic
│   ├── index.html                   # Main page
│   ├── package.json
│   └── vite.config.js
│
├── scripts/                          # Deployment scripts
│   ├── setup-ec2.sh                 # EC2 setup automation
│   └── load-test.sh                 # Apache Bench testing
│
├── AWS_DEPLOYMENT_GUIDE.md          # AWS setup (step-by-step)
├── QUICK_START.md                   # Local dev guide
├── CPU_MONITORING_ANALYSIS.md       # Performance monitoring
└── README.md                         # This file
```

---

## 🔑 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (auth required) |

### File Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/files/upload` | Upload file to S3 |
| GET | `/api/files` | List user's files |
| GET | `/api/files/:id` | Get file details |
| DELETE | `/api/files/:id` | Delete file |
| GET | `/api/files/download/:id` | Get download link |

### Monitoring
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/metrics` | Get CPU/Memory metrics |
| GET | `/api/metrics/summary` | Get metrics summary stats |
| GET | `/api/metrics/spikes` | Get CPU spike events only |

### Alerts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alerts` | List all alerts |
| GET | `/api/alerts/active` | List unresolved alerts |
| POST | `/api/alerts` | Create new alert |
| PATCH | `/api/alerts/:id/resolve` | Mark alert as resolved |
| DELETE | `/api/alerts/:id` | Delete alert |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health check |

---

## 🧪 Testing

### Run API Tests
```bash
cd backend
npm test
```

Tests cover:
- User registration/login
- File upload/retrieval
- Metrics collection
- Alert system

### Run Load Tests
```bash
# Using custom script
npm run stress-test

# Using Apache Benchmark (install: apt-get install apache2-utils)
ab -n 1000 -c 50 http://localhost:5000/api/health

# Using curl
for i in {1..100}; do curl http://localhost:5000/api/health & done
```

**Expected Results** (good performance):
- Requests/sec: >100
- Average response time: <200ms
- Error rate: 0%

---

## 📊 Database Schema

### users
```
- id (INTEGER, PK, AI)
- name (VARCHAR 50)
- email (VARCHAR 255, UNIQUE)
- password (VARCHAR 255, hashed)
- role (ENUM: user, admin)
- lastLogin (DATETIME)
- timestamps (createdAt, updatedAt)
```

### FileMetadata
```
- id (INTEGER, PK, AI)
- userId (INTEGER, FK → users.id)
- fileName (VARCHAR 255)
- fileSize (BIGINT)
- mimeType (VARCHAR 100)
- s3Key (VARCHAR 500, UNIQUE)
- s3Url (TEXT)
- uploadedAt (DATETIME)
- timestamps (createdAt, updatedAt)
```

### Metrics
```
- id (INTEGER, PK, AI)
- cpuLoad (FLOAT)
- memoryUsed (FLOAT)
- isSpiking (BOOLEAN)
- topProcesses (JSON)
- recordedAt (DATETIME, INDEX)
- timestamps (createdAt, updatedAt)
```

### Alerts
```
- id (INTEGER, PK, AI)
- type (ENUM: CPU_SPIKE, MEMORY_HIGH, SYSTEM_CRITICAL)
- message (TEXT)
- value (FLOAT)
- threshold (FLOAT)
- resolved (BOOLEAN)
- resolvedAt (DATETIME)
- timestamps (createdAt, updatedAt)
```

---

## 🔧 Environment Configuration

### .env Variables (Backend)

```env
# Server
PORT=5000
NODE_ENV=development
JWT_SECRET=your_secret_key_here

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=cloud_app
DB_USER=root
DB_PASSWORD=your_password

# AWS S3
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
S3_BUCKET_NAME=your-bucket-name

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

---

## 🚀 AWS Deployment

### Quick Deploy (Using Scripts)
```bash
# 1. Create EC2 instance
# - Ubuntu 22.04 LTS
# - t3.medium
# - Security groups: 22, 80, 443, 5000

# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# 3. Run setup
curl -O https://raw.githubusercontent.com/DIVAKAR-0110/CLOUD-COMPUTING-PROJECT/main/scripts/setup-ec2.sh
sudo bash setup-ec2.sh

# 4. Configure .env with AWS credentials
nano /opt/cloud-app/backend/.env

# 5. Start application
cd /opt/cloud-app/backend
npm run migrate
npm start
```

### Detailed Instructions
See **AWS_DEPLOYMENT_GUIDE.md** for:
- Step-by-step EC2 setup
- RDS MySQL configuration
- S3 bucket creation
- IAM user and permissions
- SSL/HTTPS setup
- Performance monitoring

---

## 📈 Performance Monitoring

### Real-Time Dashboard
Navigate to `http://your-app/monitoring` to view:
- ✓ Live CPU usage graph
- ✓ Memory usage graph
- ✓ Top processes
- ✓ Alert history

### Stress Testing
```bash
# Generate load and monitor CPU
npm run stress-test

# Watch metrics in another terminal
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/metrics/spikes
```

### Analysis Guide
See **CPU_MONITORING_ANALYSIS.md** for:
- CPU spike identification
- Performance bottleneck analysis
- Load testing methodology
- Optimization strategies
- Scaling recommendations

---

## 🔒 Security Features

- ✅ JWT Token Authentication
- ✅ Bcrypt password hashing
- ✅ CORS protection
- ✅ Rate limiting (200 requests/15min)
- ✅ Helmet.js security headers
- ✅ S3 private bucket (no public access)
- ✅ Input validation with express-validator
- ✅ SQL injection prevention (Sequelize ORM)
- ✅ XSS protection headers

### Additional Security (Production)
- [ ] Enable HTTPS/SSL
- [ ] AWS WAF (Web Application Firewall)
- [ ] API Gateway with throttling
- [ ] VPC with private subnets
- [ ] AWS Secrets Manager
- [ ] CloudTrail logging
- [ ] Regular security audits

---

## 📚 Learn More

- **AWS_DEPLOYMENT_GUIDE.md** - Production deployment (Recommended!)
- **QUICK_START.md** - Local development setup
- **CPU_MONITORING_ANALYSIS.md** - Performance analysis
- [Node.js Documentation](https://nodejs.org/docs/)
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Sequelize ORM](https://sequelize.org/)
- [Socket.io WebSocket](https://socket.io/)

---

## 🤝 Contributing

This project is designed for educational purposes. To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 💡 Project Features by Team Role

### Frontend Team
- Modern responsive UI with real-time data
- User authentication flow
- File upload/management interface
- Live monitoring dashboard
- Alert notifications

### Backend Team
- RESTful API design
- JWT authentication
- Database ORM (Sequelize)
- S3 integration
- Real-time WebSocket

### DevOps Team
- EC2 deployment automation
- RDS database setup
- S3 bucket configuration
- SSL/HTTPS setup
- Load balancer configuration
- Auto-scaling setup

### Performance Team
- CPU monitoring system
- Load testing tools
- Performance metrics collection
- Bottleneck analysis
- Scaling recommendations

---

## 📊 Performance Metrics

| Metric | Target | Current |
|--------|--------|---------|
| API Response Time | <200ms | Pending test |
| Concurrent Users | 1000+ | To be determined |
| CPU Usage | <70% | During testing |
| Memory Usage | <500MB | Under normal load |
| Requests/second | >100 | Load test needed |
| Uptime | 99.9% | After deployment |
| Database Queries | <100ms | Query optimization |

---

## 🐛 Troubleshooting

### Common Issues

**Port already in use**
```bash
lsof -i :5000
kill -9 <PID>
```

**Database connection error**
```bash
mysql -u root -p -e "SELECT 1"
# Check .env DB_* variables
```

**File upload failing**
```bash
aws s3 ls s3://your-bucket-name
# Verify AWS credentials in .env
```

See **troubleshooting section** in **QUICK_START.md** for more solutions.

---

## 📞 Support & Resources

| Resource | Link |
|----------|------|
| AWS Console | https://console.aws.amazon.com |
| Node.js | https://nodejs.org/docs/ |
| MySQL | https://dev.mysql.com/doc/ |
| Sequelize ORM | https://sequelize.org/docs/ |
| Socket.io | https://socket.io/docs/ |

---

## 📄 License

This project is provided as-is for educational purposes.

---

## 🎓 Learning Outcomes

By completing this project, you'll learn:

✅ Full-stack web application development  
✅ AWS cloud architecture and deployment  
✅ MySQL database design and optimization  
✅ RESTful API design patterns  
✅ Real-time data with WebSockets  
✅ Security best practices  
✅ Performance monitoring and analysis  
✅ Scalability and load testing  
✅ DevOps fundamentals  
✅ CI/CD concepts  

---

## 📝 Changelog

### v1.0.0 (April 17, 2026)
- ✅ Initial release
- ✅ Complete backend with MySQL
- ✅ S3 file integration
- ✅ Real-time monitoring
- ✅ AWS deployment scripts
- ✅ Comprehensive documentation
- ✅ Load testing tools
- ✅ CPU spike detection

---

**Made with ❤️ by Cloud Computing Project Team**

---

*For questions or issues, refer to the documentation files or contact your team lead.*

**Happy Coding! 🚀**
