const express = require('express');
const os = require('os');
const morgan = require('morgan');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// simple in-memory counter (per-instance)
let visitCount = 0;
const startTime = Date.now();

app.use(morgan('tiny'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: basic server stats (JSON)
app.get('/api/stats', (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const mem = process.memoryUsage();
  res.json({
    host: os.hostname(),
    osType: os.type(),
    platform: os.platform(),
    arch: os.arch(),
    loadavg: os.loadavg(),
    uptimeSeconds,
    visitCount,
    memory: {
      rss: mem.rss,
      heapTotal: mem.heapTotal,
      heapUsed: mem.heapUsed
    },
    timestamp: new Date().toISOString()
  });
});

// API: increment visit counter and return new value
app.post('/api/visit', (req, res) => {
  visitCount += 1;
  res.json({ visitCount, host: os.hostname() });
});

// Health endpoint for ALB / Route53
app.get('/health', (req, res) => {
  // You can add more checks here (DB, disk, etc.)
  res.status(200).json({ status: 'ok', host: os.hostname(), time: new Date().toISOString() });
});

// Metrics endpoint (prometheus style minimal)
// For demo, returns simple text metrics
app.get('/metrics', (req, res) => {
  res.type('text/plain');
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  res.send(`# HELP ha_app_uptime_seconds App uptime in seconds
# TYPE ha_app_uptime_seconds gauge
ha_app_uptime_seconds ${uptimeSeconds}
# HELP ha_app_visit_count Number of visits (instance-local)
# TYPE ha_app_visit_count counter
ha_app_visit_count ${visitCount}
`);
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// start server
app.listen(port, () => {
  console.log(`HA sample app listening on port ${port} - host: ${os.hostname()}`);
});
