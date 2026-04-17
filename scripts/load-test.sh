#!/bin/bash
# Stress Testing with Apache Benchmark
# This script runs load testing against the API endpoints

TARGET_URL="${1:-http://localhost:5000}"
CONCURRENT_USERS="${2:-50}"
TOTAL_REQUESTS="${3:-1000}"

echo "🔥 Starting Load Test"
echo "===================="
echo "Target: $TARGET_URL"
echo "Concurrent Users: $CONCURRENT_USERS"
echo "Total Requests: $TOTAL_REQUESTS"
echo ""

# Check if Apache Bench is installed
if ! command -v ab &> /dev/null; then
  echo "❌ Apache Bench is not installed."
  echo "Install it with: sudo apt-get install apache2-utils"
  exit 1
fi

echo "Test 1: Health Check Endpoint"
echo "=============================="
ab -n $TOTAL_REQUESTS -c $CONCURRENT_USERS "$TARGET_URL/api/health"

echo ""
echo "Test 2: Authentication Endpoints (Simulation)"
echo "=============================================="
echo "Note: Using health endpoint as proxy (authentication requires POST data)"
ab -n 500 -c 25 "$TARGET_URL/api/health"

echo ""
echo "✅ Load Testing Complete!"
echo ""
echo "📊 Analysis Tips:"
echo "- Look at 'Requests per second' for throughput"
echo "- Check 'Time per request' for latency"
echo "- Monitor CPU usage during testing: watch -n 1 'top -bn1 | head -15'"
