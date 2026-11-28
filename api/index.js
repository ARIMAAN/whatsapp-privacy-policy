/**
 * Vercel serverless entry point for the Express app.
 * Exposes the Express app as a Vercel Node.js function.
 */
const app = require('../server.js');

// Export the app so Vercel can invoke it as a serverless function.
module.exports = app;
