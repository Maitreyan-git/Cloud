#!/bin/bash
# AWS EC2 Instance Setup Script
# This script sets up a new EC2 instance for the Cloud App

set -e  # Exit on error

echo "🚀 Starting EC2 Instance Setup..."
echo "================================================"

# Update system
echo "📦 Step 1: Updating system packages..."
apt-get update
apt-get upgrade -y

# Install Node.js
echo "📦 Step 2: Installing Node.js 18.x..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Install MySQL Client
echo "📦 Step 3: Installing MySQL client..."
apt-get install -y mysql-client

# Install Git
echo "📦 Installing Git..."
apt-get install -y git

# Install PM2 (Process Manager)
echo "📦 Installing PM2..."
npm install -g pm2

# Install monitoring tools
echo "📦 Installing monitoring tools..."
apt-get install -y htop sysstat

# Create app directory
echo "📁 Creating application directory..."
mkdir -p /opt/cloud-app
chown -R $USER:$USER /opt/cloud-app

# Clone repository (update URL as needed)
echo "📥 Cloning repository..."
cd /opt/cloud-app
git clone https://github.com/DIVAKAR-0110/CLOUD-COMPUTING-PROJECT .

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

# Create .env file
echo "🔧 Creating .env file..."
cp .env.example .env
echo "⚠️  Please update the .env file with your AWS and RDS credentials"
echo "   nano .env"

echo "✅ EC2 Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your AWS credentials and RDS endpoint"
echo "2. Run: npm run migrate (to set up database)"
echo "3. Run: pm2 start server.js --name 'cloud-app'"
echo "4. Run: pm2 startup"
echo "5. Access the app at http://your-ec2-ip:5000"
