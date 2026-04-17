# AWS Deployment Guide: Cloud-Based Web Application

## Overview
This guide walks you through deploying the Cloud App (React/Vue Frontend + Node.js Backend + MySQL RDS + S3) to AWS.

## Architecture Diagram
```
┌─────────────────────────────────────────┐
│  Users (Internet)                       │
└──────────────────┬──────────────────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │  AWS EC2 Instance    │ (t3.medium)
        │  - Node.js App       │
        │  - Port 5000         │
        └─────────┬────────────┘
                  │
        ┌─────────┴──────────┐
        │                    │
        ▼                    ▼
   ┌─────────────┐   ┌──────────────┐
   │ AWS RDS     │   │ AWS S3       │
   │ MySQL 8.0   │   │ File Storage │
   │ Multi-AZ    │   └──────────────┘
   └─────────────┘
```

## Prerequisites
1. AWS Account with billing enabled
2. EC2, RDS, and S3 permissions
3. Domain name (optional, for production)
4. SSH key pair for EC2 access
5. MySQL workbench or CLI tool (for database management)

---

## Step 1: Create EC2 Instance

### 1.1 Launch EC2 Instance
1. Go to **AWS Console → EC2 → Instances → Launch Instance**
2. **Name**: `cloud-app-server`
3. **AMI**: Ubuntu Server 22.04 LTS (free tier eligible)
4. **Instance Type**: `t3.medium` (expandable later)
5. **Key Pair**: Create new or use existing SSH key
6. **Security Group Settings**:
   - Allow SSH (port 22) from your IP
   - Allow HTTP (port 80) from anywhere
   - Allow HTTPS (port 443) from anywhere
   - Allow Port 5000 (Node.js app) - for testing

### 1.2 Connect to EC2
```bash
# SSH into your instance
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

### 1.3 Run Setup Script

**For Amazon Linux 2023** (most common), run this directly:

```bash
cat > setup-ec2.sh << 'EOFSETUP'
#!/bin/bash
set -e

echo "🚀 Starting EC2 Instance Setup (Amazon Linux 2023)..."
echo "================================================"

# Update system
echo "📦 Step 1: Updating system packages..."
sudo yum update -y

# Install Node.js 18
echo "📦 Step 2: Installing Node.js 18.x..."
sudo yum install -y nodejs

# Install Git
echo "📦 Step 3: Installing Git..."
sudo yum install -y git

# Install PM2 (Process Manager)
echo "📦 Step 4: Installing PM2..."
sudo npm install -g pm2

# Install monitoring tools
echo "📦 Step 5: Installing monitoring tools..."
sudo yum install -y htop sysstat

# Create app directory
echo "📁 Step 6: Creating application directory..."
sudo mkdir -p /opt/cloud-app
sudo chown -R ec2-user:ec2-user /opt/cloud-app

# Clone repository
echo "📥 Step 7: Cloning repository..."
cd /opt/cloud-app
git clone https://github.com/DIVAKAR-0110/CLOUD-COMPUTING-PROJECT .

# Install backend dependencies
echo "📦 Step 8: Installing backend dependencies..."
cd /opt/cloud-app/backend
npm install

# Create .env file
echo "🔧 Step 9: Creating .env file template..."
cp .env.example .env

echo ""
echo "================================================"
echo "✅ EC2 Setup Complete!"
echo "================================================"
echo ""
echo "📝 NEXT STEPS:"
echo "1. Edit the .env file with your credentials:"
echo "   nano /opt/cloud-app/backend/.env"
echo ""
echo "2. Initialize database:"
echo "   cd /opt/cloud-app/backend"
echo "   npm run migrate"
echo ""
echo "3. Start the application:"
echo "   cd /opt/cloud-app/backend"
echo "   pm2 start server.js --name 'cloud-app'"
echo "   pm2 startup"
echo "   pm2 save"
echo ""
echo "4. Verify it's running:"
echo "   curl http://localhost:5000/api/health"
echo ""
EOFSETUP

chmod +x setup-ec2.sh
sudo bash setup-ec2.sh
```

---

## Step 2: Create RDS MySQL Database

### 2.1 Create RDS Instance
1. Go to **AWS Console → RDS → Databases → Create Database**
2. **Engine**: MySQL 8.0.35
3. **DB Instance Identifier**: `cloud-app-db`
4. **Master Username**: `admin`
5. **Master Password**: Create strong password (save it!)
6. **Instance Class**: `db.t3.micro` (free tier)
7. **Allocated Storage**: 20 GB
8. **Public Accessibility**: Yes (for development)
9. **DB Name**: `cloud_app`

### 2.2 Configure Security Group
1. Go to RDS Instance → Security
2. Add inbound rule:
   - Type: MySQL/Aurora (3306)
   - Source: EC2 Security Group or 0.0.0.0/0 (less secure)

### 2.3 Get Connection Details
- **Endpoint**: Copy your RDS endpoint (something like `cloud-app-db.xxxxx.rds.amazonaws.com`)
- **Port**: 3306
- **Username**: admin
- **Password**: Your chosen password

---

## Step 3: Create S3 Bucket

### 3.1 Create Bucket
1. Go to **AWS Console → S3 → Buckets → Create Bucket**
2. **Bucket Name**: `cloud-app-files-{your-id}` (must be globally unique)
3. **Region**: Same as EC2/RDS
4. **Block Public Access**: Keep all checked (private)

### 3.2 Create IAM User for S3 Access
1. Go to **AWS Console → IAM → Users → Create User**
2. **Username**: `cloud-app-s3-user`
3. **Access Type**: Programmatic access
4. **Attach Policies**: 
   - `AmazonS3FullAccess` (or create custom policy)
5. **Save Access Key ID and Secret Access Key** (you'll need these)

---

## Step 4: Setup Backend on EC2

### 4.1 Connect and Navigate
```bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
cd /opt/cloud-app/backend
```

### 4.2 Create .env File
```bash
cat > .env << EOF
# Server Configuration
PORT=5000
NODE_ENV=production
JWT_SECRET=$(openssl rand -hex 32)
FRONTEND_URL=http://your-ec2-ip:3000

# MySQL Database (RDS)
DB_HOST=your-rds-endpoint.rds.amazonaws.com
DB_PORT=3306
DB_NAME=cloud_app
DB_USER=admin
DB_PASSWORD=your-rds-password

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
S3_BUCKET_NAME=cloud-app-files-{your-id}
EOF
```

### 4.3 Install Dependencies
```bash
npm install
```

### 4.4 Run Database Migration
```bash
npm run migrate
```

### 4.5 Start Application with PM2
```bash
# Start app
npm start

# Or with PM2 (recommended)
pm2 start server.js --name "cloud-app" --log /home/ubuntu/app.log

# Make it restart on reboot
pm2 startup
pm2 save
```

### 4.6 Verify It's Running
```bash
curl http://localhost:5000/api/health
```

---

## Step 5: Setup Frontend

### 5.1 Build Frontend
```bash
cd /opt/cloud-app/frontend
npm install
npm run build
```

### 5.2 Serve Frontend
Option A: Using simple HTTP server
```bash
npm install -g http-server
pm2 start "http-server dist -p 3000 -g" --name "cloud-app-frontend"
```

Option B: Using Nginx (recommended for production)
```bash
sudo apt-get install nginx -y
sudo systemctl start nginx

# Configure Nginx
sudo cat > /etc/nginx/sites-available/cloud-app << 'EOF'
server {
    listen 80;
    server_name your-ec2-ip;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:5000/socket.io;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/cloud-app /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

---

## Step 6: Setup SSL/HTTPS (Let's Encrypt)

### 6.1 Install Certbot
```bash
sudo apt-get install certbot python3-certbot-nginx -y
```

###  6.2 Create Certificate
```bash
# If using domain name
sudo certbot certonly --nginx -d yourdomain.com

# If using IP (self-signed, not recommended for production)
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/cloud-app.key -out /etc/ssl/certs/cloud-app.crt
```

---

## Step 7: Monitoring & Performance Testing

### 7.1 Monitor CPU Usage
```bash
# Real-time monitoring
watch -n 1 'top -bn1 | head -15'

# Or use application monitoring endpoint
curl http://localhost:5000/api/metrics

# Access dashboard at http://your-ec2-ip:3000/monitoring
```

### 7.2 Run Load Tests (from EC2 or local machine)
```bash
cd /opt/cloud-app/backend

# Run stress test
node tests/stressTest.js http://localhost:5000 1000 50

# Or use Apache Benchmark
ab -n 1000 -c 50 http://localhost:5000/api/health
```

### 7.3 Analyze Performance Results
- **Requests per second**: Target > 100 for basic setup
- **Average response time**: Target < 200ms
- **CPU usage**: Should stay < 80% under load
- **Memory usage**: Monitor for leaks (should stabilize)

---

## Step 8: Database Backup (Optional but Recommended)

### 8.1 Enable Automated Backups
1. RDS Instance → Modify
2. Set **Backup Retention Period** to 7 days
3. Apply immediately

### 8.2 Manual Backup
```bash
# From EC2
mysqldump -h your-rds-endpoint -u admin -p cloud_app > cloud_app_backup.sql

# Upload to S3
aws s3 cp cloud_app_backup.sql s3://cloud-app-files/backups/
```

---

## Step 9: Troubleshooting

### Database Connection Issues
```bash
# Test RDS connectivity
mysql -h your-rds-endpoint -u admin -p -e "SELECT 1"

# Check connection in logs
grep "error" /home/ubuntu/.pm2/logs/cloud-app-error.log
```

### File Upload Issues
```bash
# Test S3 connection
aws s3 ls s3://cloud-app-files

# Check S3 permissions
aws s3api get-bucket-policy --bucket cloud-app-files
```

### Application Not Running
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs cloud-app

# Restart
pm2 restart cloud-app
```

---

## Step 10: Production Deployment Checklist

- [ ] Enable AWS CloudWatch monitoring
- [ ] Setup CloudFront CDN for static content
- [ ] Enable AWS WAF (Web Application Firewall)
- [ ] Setup RDS Multi-AZ for high availability
- [ ] Enable Application Load Balancer (ALB)
- [ ] Configure Auto Scaling Group
- [ ] Setup CloudFormation for Infrastructure as Code
- [ ] Enable AWS Systems Manager for patch management
- [ ] Setup SNS alerts for anomalies
- [ ] Regular security audits and penetration testing

---

## Estimated Costs (Monthly, Free Tier Eligible)

- **EC2 t3.micro**: $0 (free tier) or ~$10 (t3.medium)
- **RDS MySQL**: $0 (free tier) or ~$30 (multi-AZ)
- **S3**: ~$1-5 per 100GB storage
- **Data Transfer**: ~$1-5 
- **Total**: ~$0-50/month

---

## Support & Resources

- AWS Documentation: https://docs.aws.amazon.com
- EC2 Troubleshooting: https://aws.amazon.com/troubleshooting/
- RDS Best Practices: https://docs.aws.amazon.com/rds/latest/UG/CHAP_BestPractices.html
- S3 Security: https://docs.aws.amazon.com/s3/latest/dev/security.html

---

**Last Updated**: April 17, 2026
**Maintainer**: Cloud Computing Project Team
