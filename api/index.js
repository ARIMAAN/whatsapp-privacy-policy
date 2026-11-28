/**
 * Vercel serverless entry point for the Express app.
 * Exports a handler function that Vercel @vercel/node can invoke.
 */
let app;
try {
  app = require('../server.js');
} catch (err) {
  console.error('[INIT] Failed to load server app:', err.message);
  if (err.stack) console.error(err.stack);
}

module.exports = (req, res) => {
  if (!app) {
    return res.status(500).json({
      error: 'Server initialization failed. Check Vercel function logs.',
    });
  }
  app(req, res);
};
