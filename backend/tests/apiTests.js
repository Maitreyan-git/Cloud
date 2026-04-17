#!/usr/bin/env node
/**
 * API Test Script
 * Tests all API endpoints with sample data
 */

const http = require('http');
const { URL } = require('url');

const baseUrl = process.argv[2] || 'http://localhost:5000';
let authToken = '';

async function makeRequest(method, path, body = null, includeAuth = true) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${baseUrl}${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 5000,
    };

    if (includeAuth && authToken) {
      options.headers.Authorization = `Bearer ${authToken}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: data ? JSON.parse(data) : null,
          });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting API Tests');
  console.log('====================\n');

  try {
    // Test 1: Health Check
    console.log('Test 1: Health Check');
    const healthRes = await makeRequest('GET', '/api/health', null, false);
    console.log(`  ✅ Status: ${healthRes.status}`);
    console.log(`  Server: ${healthRes.data.server}`);
    console.log('');

    // Test 2: Register User
    console.log('Test 2: Register User');
    const registerRes = await makeRequest('POST', '/api/auth/register', {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'testpass123',
    }, false);
    
    if (registerRes.status === 201) {
      authToken = registerRes.data.token;
      console.log(`  ✅ User registered successfully`);
      console.log(`  Email: ${registerRes.data.user.email}`);
      console.log(`  Token: ${authToken.substring(0, 20)}...`);
    } else {
      console.log(`  ❌ Registration failed: ${registerRes.status}`);
    }
    console.log('');

    // Test 3: Get User Info
    console.log('Test 3: Get Current User Info');
    const meRes = await makeRequest('GET', '/api/auth/me');
    if (meRes.status === 200) {
      console.log(`  ✅ User info retrieved`);
      console.log(`  Name: ${meRes.data.user.name}`);
      console.log(`  Role: ${meRes.data.user.role}`);
    } else {
      console.log(`  ❌ Failed: ${meRes.status}`);
    }
    console.log('');

    // Test 4: List Files
    console.log('Test 4: List Files');
    const filesRes = await makeRequest('GET', '/api/files');
    if (filesRes.status === 200) {
      console.log(`  ✅ Files retrieved`);
      console.log(`  Count: ${filesRes.data.count}`);
    } else {
      console.log(`  ❌ Failed: ${filesRes.status}`);
    }
    console.log('');

    // Test 5: Get Metrics
    console.log('Test 5: Get Metrics');
    const metricsRes = await makeRequest('GET', '/api/metrics?hours=1');
    if (metricsRes.status === 200) {
      console.log(`  ✅ Metrics retrieved`);
      console.log(`  Records: ${metricsRes.data.count}`);
    } else {
      console.log(`  ❌ Failed: ${metricsRes.status}`);
    }
    console.log('');

    // Test 6: Get Alerts
    console.log('Test 6: Get Alerts');
    const alertsRes = await makeRequest('GET', '/api/alerts');
    if (alertsRes.status === 200) {
      console.log(`  ✅ Alerts retrieved`);
      console.log(`  Count: ${alertsRes.data.count}`);
    } else {
      console.log(`  ❌ Failed: ${alertsRes.status}`);
    }
    console.log('');

    console.log('✅ All API tests completed!');
  } catch (err) {
    console.error('❌ Test error:', err.message);
    process.exit(1);
  }
}

runTests();
