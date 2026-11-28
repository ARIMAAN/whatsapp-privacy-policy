const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'whatsapp_webhook_verify_2026';
const APP_SECRET = process.env.WHATSAPP_APP_SECRET;

/**
 * GET /api/webhooks
 * Meta webhook verification (hub challenge) during subscription setup.
 */
router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('[WEBHOOK] Verified');
      return res.status(200).send(challenge);
    }
    return res.status(403).send('Forbidden');
  }
  res.status(200).send('WhatsApp webhook endpoint');
});

/**
 * POST /api/webhooks
 * Receives incoming message and status-update notifications from Meta.
 */
router.post('/', (req, res) => {
  // Optional: validate X-Hub-Signature-256 using APP_SECRET
  if (APP_SECRET) {
    const signature = req.headers['x-hub-signature-256'];
    if (!signature) {
      return res.status(403).send('Missing signature');
    }
    const hmac = crypto
      .createHmac('sha256', APP_SECRET)
      .update(JSON.stringify(req.body))
      .digest('hex');
    const expected = `sha256=${hmac}`;
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return res.status(403).send('Invalid signature');
    }
  }

  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    body.entry.forEach((entry) => {
      const changes = entry.changes || [];
      changes.forEach((change) => {
        const field = change.field;
        const value = change.value || {};

        if (field === 'messages') {
          console.log('[WEBHOOK] Incoming message:', JSON.stringify(value, null, 2));
        }
        if (field === 'message_delivery_status') {
          console.log('[WEBHOOK] Delivery status:', JSON.stringify(value, null, 2));
        }
        if (field === 'message_read') {
          console.log('[WEBHOOK] Read receipt:', JSON.stringify(value, null, 2));
        }
      });
    });
  }

  // Acknowledge receipt promptly
  res.status(200).send('EVENT_RECEIVED');
});

module.exports = router;
