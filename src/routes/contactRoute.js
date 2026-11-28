const express = require('express');
const router = express.Router();
const { sendPdfViaWhatsApp } = require('../services/whatsappService');
const fs = require('fs');
const path = require('path');

// Path to the static PDF committed in git
const STATIC_PDF_PATH = path.join(__dirname, '..', '..', 'static', 'divine-gift.pdf');

/**
 * POST /api/contact
 * Body: { name, email, phone, message }
 *
 * Validates the contact form submission and sends the static divine-gift PDF
 * via WhatsApp to the configured receiving number. The form submitter does NOT
 * receive the PDF.
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'name, email and phone are required' });
    }

    // Verify the static PDF exists
    if (!fs.existsSync(STATIC_PDF_PATH)) {
      return res.status(500).json({ error: 'Static PDF not found on server' });
    }

    // Send the static PDF via WhatsApp to the configured recipient
    const result = await sendPdfViaWhatsApp(STATIC_PDF_PATH, {
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      message: String(message || '').trim(),
    });

    res.status(200).json({
      success: true,
      message: 'PDF sent to the configured WhatsApp recipient.',
      messageId: result.messages?.[0]?.id || null,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
