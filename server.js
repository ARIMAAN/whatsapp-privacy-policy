require('dotenv').config();

const express = require('express');
const path = require('path');
const contactRoute = require('./src/routes/contactRoute');

const app = express();
const PORT = process.env.PORT || 3000;

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the demo contact form
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API routes
app.use('/api/contact', contactRoute);
app.use('/api/webhook', require('./src/routes/webhookRoute'));
app.use('/api/webhooks', require('./src/routes/webhookRoute'));

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  if (err.stack) console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Only listen when running locally (not on Vercel serverless)
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`WhatsApp PDF Automation server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
