/**
 * Vercel serverless entry point for the Express app.
 * Exports a handler function that Vercel @vercel/node can invoke.
 */
const app = require('../server.js');

module.exports = (req, res) => {
  app(req, res);
};
