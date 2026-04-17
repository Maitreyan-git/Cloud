# CPU Monitoring & Performance Analysis Guide

## Overview
This document explains how to monitor CPU usage, understand performance spikes, and analyze system behavior under load.

---

## 1. Real-Time CPU Monitoring

### 1.1 Using the Application Dashboard

**Location**: `http://your-app/monitoring`

**Real-Time Metrics Displayed**:
- **CPU Total Load**: Overall CPU usage percentage
- **CPU by Core**: Individual core breakdown
- **Memory Usage**: RAM consumption
- **Top Processes**: Top 5 process CPU consumers
- **CPU Spike Alert**: Triggers when CPU > 80%

**How to Use**:
1. Login to the application
2. Navigate to **Monitoring** tab
3. Click **Start Monitoring**
4. Watch real-time graphs update every 2 seconds
5. Stop monitoring when done

### 1.2 Command Line Monitoring

```bash
# Method 1: Using 'top' command (continuous)
top

# Method 2: Using 'htop' (user-friendly)
htop

# Method 3: Watch specific metric
watch -n 1 'ps aux | sort -nrk 3,3 | head -10'

# Method 4: Check system info
cat /proc/cpuinfo        # CPU cores
cat /proc/meminfo        # Memory details
uptime                   # System load average
```

### 1.3 Application Metrics Endpoint

```bash
# Get historical metrics (last 1 hour)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/metrics?hours=1

# Get metrics summary
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/metrics/summary

# Get only CPU spike events
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/metrics/spikes
```

---

## 2. Load Testing & CPU Stress

### 2.1 Trigger CPU Spike (Local Testing)

#### Method 1: Using Stress Test Script
```bash
cd backend
node tests/stressTest.js http://localhost:5000 1000 50
```

**Parameters**:
- URL: Application endpoint
- 1000: Total number of requests
- 50: Concurrent connections

#### Method 2: Using Apache Benchmark
```bash
# Requires Apache2-utils
sudo apt-get install apache2-utils

# Generate load
ab -n 1000 -c 50 http://localhost:5000/api/health
ab -n 5000 -c 100 http://localhost:5000/api/health  # Heavier load
```

#### Method 3: Using curl in loop (quick test)
```bash
for i in {1..100}; do curl http://localhost:5000/api/health & done
```

### 2.2 CPU Spike Analysis Tool

```bash
#!/bin/bash
# Save as: cpu-spike-analyzer.sh

echo "🔍 CPU Spike Analysis Report"
echo "=============================="
echo ""

# Get system info
echo "System Information:"
nproc                           # Number of cores
grep "model name" /proc/cpuinfo | head -1

echo ""
echo "Current CPU Usage:"
top -bn1 | grep "Cpu(s)"

echo ""
echo "Memory Usage:"
free -h

echo ""
echo "Top Processes by CPU:"
ps aux --sort=-%cpu | head -6

echo ""
echo "System Load Average:"
uptime

echo ""
echo "I/O Statistics:"
iostat -x 1 2
```

Run it:
```bash
bash cpu-spike-analyzer.sh
```

---

## 3. Understanding CPU Spikes

### 3.1 What Causes CPU Spikes?

| Cause | Pattern | Solution |
|-------|---------|----------|
| **High Traffic** | Smooth curve up | Scale horizontally (more servers) |
| **Database Query** | Sharp spike | Optimize queries, add indexes |
| **Memory Leak** | Gradually increases | Fix memory leaks, restart app |
| **File Processing** | Spike during uploads | Use async workers, queue system |
| **Unoptimized Code** | Random spikes | Profile code, optimize algorithms |
| **External API Call** | Waits/hangs | Add timeout, implement caching |

### 3.2 CPU Spike Threshold Analysis

```
Normal Operations:     0-30% CPU
Light to Moderate:    30-50% CPU
Sustained Load:       50-70% CPU
⚠️  WARNING:          70-80% CPU (system becoming stressed)
🚨 CRITICAL:          >80% CPU (service degradation likely)
💥 SEVERE:            >95% CPU (potential crash/timeout)
```

### 3.3 Performance Correlation

```
CPU Usage vs Response Time (typical):
0-30%   CPU → <50ms   response time
30-50%  CPU → 50-100ms response time
50-70%  CPU → 100-300ms response time
70-80%  CPU → 300-1000ms response time
>80%    CPU → >1000ms + timeouts
```

---

## 4. Analyzing Load Test Results

### 4.1 After Running Load Test
```
📊 Load Test Results
====================
Total Duration: 8500ms
Completed: 1000
Failed: 0
Success Rate: 100%
Requests/sec: 117.65

⏱️  Response Times (ms):
Average: 342.5
Min: 45
Max: 2340
P50 (Median): 280
P90: 890
P99: 1890
```

### 4.2 Interpreting Results

**Good Performance** (Requests/sec > 100):
- ✅ Application can handle load
- ✅ Average response time < 500ms
- ✅ No errors or timeouts

**Acceptable Performance** (Requests/sec 50-100):
- ⚠️  Application is near capacity
- ⚠️  Consider optimization or scaling
- ⚠️  Some requests may slow down

**Poor Performance** (Requests/sec < 50):
- ❌ Application struggling
- ❌ High error rate or timeouts
- ❌ Immediate optimization needed

### 4.3 P-Percentile Explanation

```
P50 (Median): 50% of requests faster than this time
P90:  90% of requests faster than this time
P99:  99% of requests faster than this time

Example:
P90 = 890ms means 90% of users experience < 890ms delay
10% of users wait longer (bad user experience!)
```

---

## 5. Monitoring Best Practices

### 5.1 Real-Time Monitoring Setup

```bash
# Terminal 1: Watch CPU continuously
watch -n 1 'top -bn1 | head -15'

# Terminal 2: Monitor application logs
pm2 logs cloud-app

# Terminal 3: Check system resources
while true; do free -h; vmstat 1 2; sleep 2; done

# Terminal 4: Monitor database queries (if using MySQL CLI)
mysql -h localhost -u root -p cloud_app -e "SHOW PROCESSLIST\G"
```

### 5.2 Metrics to Track

**Application Level**:
- Requests per second
- Average response time
- Error rate (%)
- Active connections
- Database query time

**System Level**:
- CPU usage (%)
- Memory usage (%)
- Disk I/O
- Network I/O
- Process count

**Database Level**:
- Query execution time
- Active connections
- Slow queries
- Replication lag (if applicable)

### 5.3 Alert Configuration

The application auto-alerts when:
- ✓ CPU > 80% (triggers CPU_SPIKE alert)
- ✓ Memory > 85% (triggers MEMORY_HIGH alert)
- ✓ System unresponsive > 5min (triggers SYSTEM_CRITICAL alert)

View alerts at: `http://your-app/alerts`

---

## 6. CPU Profiling

### 6.1 Node.js CPU Profiling

```bash
# Using clinic.js (install first)
npm install -g clinic

# Profile CPU usage
clinic doctor -- npm start

# Generate and view report
# Open http://localhost:3000 for analysis
```

### 6.2 Using Node.js Inspector

```bash
# Start app with debugging
node --inspect server.js

# Open Chrome DevTools
# Navigate to chrome://inspect
# Click "Inspect" next to your app

# Use Profiler tab to record CPU usage
```

### 6.3 Linux Profiling Tools

```bash
# Install perf (performance analysis)
sudo apt-get install linux-tools-generic

# Profile process
perf top -p $(pgrep -f "node server.js")

# Generate flamegraph (shows CPU allocation visually)
sudo perf record -p $(pgrep -f "node server.js") -g sleep 30
sudo perf script > out.perf
```

---

## 7. Optimization Strategies

### 7.1 Code Optimization

```javascript
// ❌ Bad: Blocks CPU (blocking I/O)
function processFiles() {
  for (let i = 0; i < files.length; i++) {
    processLargeFile(files[i]);  // Blocks everything
  }
}

// ✅ Good: Async processing
async function processFiles() {
  await Promise.all(files.map(f => processLargeFileAsync(f)));
}

// ✅ Better: Batch processing
async function processFiles() {
  const BATCH_SIZE = 10;
  for (let i = 0; i < files.length; i += BATCH_SIZE) {
    await Promise.all(
      files.slice(i, i + BATCH_SIZE).map(f => processLargeFileAsync(f))
    );
  }
}
```

### 7.2 Database Optimization

```sql
-- Add indexes for frequent queries
CREATE INDEX idx_user_email ON Users(email);
CREATE INDEX idx_file_userId ON FileMetadata(userId);
CREATE INDEX idx_metric_recordedAt ON Metrics(recordedAt DESC);

-- Monitor slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;  -- 2 seconds

-- Check slow query log
tail -f /var/log/mysql/slow.log
```

### 7.3 Infrastructure Scaling

**Vertical Scaling** (bigger machine):
- AWS: t3.medium → t3.large → t3.xlarge
- Cost effective for initial growth
- Limited by single machine capacity

**Horizontal Scaling** (more machines):
- Setup multiple EC2 instances
- Use AWS Load Balancer
- Distribute traffic
- Better reliability and availability

**Auto-Scaling**:
```bash
# AWS Auto Scaling Group configuration
Min Instances: 1
Max Instances: 5
Target CPU: 70%
Scale Up:    When CPU > 70% for 2 minutes
Scale Down:  When CPU < 30% for 5 minutes
```

---

## 8. Performance Report Example

### Scenario: E-commerce Website Under File Upload Load

**Test Configuration**:
- Duration: 5 minutes
- Request Rate: 50 requests/second
- Average File Size: 5MB
- Concurrent Users: 200

**Results**:

| Metric | Value | Status |
|--------|-------|--------|
| Successful Requests | 15,000 | ✅ |
| Failed Requests | 0 | ✅ |
| Success Rate | 100% | ✅ |
| Avg Response Time | 385ms | ⚠️  |
| P95 Response Time | 1,200ms | ⚠️  |
| Max Response Time | 5,432ms | ⚠️  |
| CPU Usage | 78% | ⚠️  |
| Memory Usage | 2.1GB | ⚠️  |
| Requests/sec | 50 | ✅ |

**Analysis**:
- ✅ No failures - application is stable
- ⚠️  P95 response time is high - some users experiencing delays
- ⚠️  CPU at 78% - approaching critical threshold
- 📋 Recommendations:
  1. Implement caching for frequently accessed files
  2. Optimize S3 upload chunk size
  3. Add more server capacity or use read replicas
  4. Consider CDN for static content

---

## 9. Monitoring Dashboard Setup

### 9.1 Using CloudWatch (AWS)

```bash
# View EC2 CPU metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/EC2 \
  --metric-name CPUUtilization \
  --dimensions Name=InstanceId,Value=i-1234567890abcdef0 \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-02T00:00:00Z \
  --period 300 \
  --statistics Average
```

### 9.2 Using Grafana (Open Source)

```bash
# Install Docker
sudo apt-get install docker.io

# Run Grafana
docker run -d -p 3000:3000 grafana/grafana

# Access at http://localhost:3000
# Default: admin/admin
```

### 9.3 Application Built-in Monitoring

Access at: `http://your-app:3000/monitoring`

Features:
- ✓ Real-time CPU graph
- ✓ Memory usage graph
- ✓ Top processes
- ✓ Alert history
- ✓ Export metrics as CSV

---

## 10. Troubleshooting High CPU

### 10.1 Diagnosis Flowchart

```
CPU is High (>80%)
    │
    ├─→ Is it constant? → Yes → Check for memory leak or infinite loop
    │                      │
    │                      └─→ Fix code, restart app
    │
    ├─→ Does it spike with traffic? → Yes → Normal, but at capacity
    │                                    │
    │                                    └─→ Scale horizontally, optimize code
    │
    ├─→ Is it a specific process? → Yes → Profile that process
    │                               │
    │                               └─→ perf top, clinic.js, etc.
    │
    └─→ Multiple processes? → Yes → Resource contention
                                 │
                                 └─→ Separate services, add resources
```

### 10.2 Common Issues & Fixes

**Issue**: CPU spikes every hour
```bash
# Likely: Cron job or scheduled task
crontab -l          # Check cron jobs
# Fix: Optimize the job or reschedule off-peak
```

**Issue**: CPU slowly increases over time
```bash
# Likely: Memory leak
pm2 logs cloud-app | grep -i "memory\|heap\|gc"
# Fix: Debug with clinic.js or restart app regularly
```

**Issue**: CPU maxes out immediately under load
```bash
# Likely: Blocking operation or inefficient code
# Fix: Profile with clinic.js, add async processing
```

---

## Summary

### Key Takeaways
1. **Monitor continuously** - Use app dashboard and system tools
2. **Understand thresholds** - Know when CPU is critical
3. **Test regularly** - Run load tests before production deployment
4. **Optimize proactively** - Don't wait for issues
5. **Scale appropriately** - Vertical or horizontal based on need
6. **Alert early** - Set alarms at 70% CPU to react before crisis

### Next Steps
1. Setup monitoring on your EC2 instance
2. Run the stress test script
3. Analyze results and check bottlenecks
4. Implement optimizations
5. Re-test and validate improvements

---

**Last Updated**: April 17, 2026
**Document Version**: 1.0
**Team**: Cloud Computing Project Team
