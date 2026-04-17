#!/usr/bin/env node
/**
 * Load Testing Script using Apache Bench equivalent
 * Usage: node stressTest.js [baseUrl] [numRequests] [concurrency]
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

const baseUrl = process.argv[2] || 'http://localhost:5000';
const numRequests = parseInt(process.argv[3]) || 500;
const concurrency = parseInt(process.argv[4]) || 50;

let completed = 0;
let failed = 0;
let totalTime = 0;
const responseTimes = [];
const startTime = Date.now();

console.log('🔥 Load Testing Started');
console.log('=======================');
console.log(`URL: ${baseUrl}`);
console.log(`Total Requests: ${numRequests}`);
console.log(`Concurrency: ${concurrency}`);
console.log('');

const makeRequest = () => {
  if (completed + failed >= numRequests) {
    printResults();
    return;
  }

  const url = new URL(`${baseUrl}/api/health`);
  const protocol = url.protocol === 'https:' ? https : http;
  const reqStartTime = Date.now();

  const req = protocol.request(
    {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'GET',
      timeout: 5000,
    },
    (res) => {
      const reqTime = Date.now() - reqStartTime;
      responseTimes.push(reqTime);
      totalTime += reqTime;
      completed++;

      res.on('data', () => {});
      res.on('end', () => {
        if (completed + failed < numRequests) {
          makeRequest();
        }
      });
    }
  );

  req.on('error', () => {
    failed++;
    if (completed + failed < numRequests) {
      makeRequest();
    }
  });

  req.on('timeout', () => {
    failed++;
    req.destroy();
    if (completed + failed < numRequests) {
      makeRequest();
    }
  });

  req.end();
};

// Start concurrent requests
for (let i = 0; i < concurrency && i < numRequests; i++) {
  makeRequest();
}

function printResults() {
  const totalDuration = Date.now() - startTime;
  const avgTime = responseTimes.length > 0 ? totalTime / responseTimes.length : 0;
  const minTime = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
  const maxTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;

  responseTimes.sort((a, b) => a - b);
  const p50 = responseTimes[Math.floor(responseTimes.length * 0.5)];
  const p90 = responseTimes[Math.floor(responseTimes.length * 0.9)];
  const p99 = responseTimes[Math.floor(responseTimes.length * 0.99)];

  console.log('📊 Load Test Results');
  console.log('====================');
  console.log(`Total Duration: ${totalDuration}ms`);
  console.log(`Completed: ${completed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Success Rate: ${((completed / (completed + failed)) * 100).toFixed(2)}%`);
  console.log(`Requests/sec: ${(completed / (totalDuration / 1000)).toFixed(2)}`);
  console.log('');
  console.log('⏱️  Response Times (ms):');
  console.log(`Average: ${avgTime.toFixed(2)}`);
  console.log(`Min: ${minTime}`);
  console.log(`Max: ${maxTime}`);
  console.log(`P50 (Median): ${p50}`);
  console.log(`P90: ${p90}`);
  console.log(`P99: ${p99}`);
  console.log('');
  console.log('💡 Performance Analysis:');
  console.log(`- ${completed} requests completed successfully`);
  console.log(`- Average response time: ${avgTime.toFixed(2)}ms`);
  if (avgTime < 100) {
    console.log('- ✅ Excellent performance (< 100ms average)');
  } else if (avgTime < 500) {
    console.log('- ✔️ Good performance (100-500ms average)');
  } else {
    console.log(
      '- ⚠️  Performance needs improvement (> 500ms average)'
    );
  }
  console.log('');

  process.exit(failed === 0 ? 0 : 1);
}
