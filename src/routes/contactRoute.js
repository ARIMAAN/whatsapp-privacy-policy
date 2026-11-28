const express = require('express');
const router = express.Router();
const { generatePdf } = require('../services/pdfService');
const { sendPdfViaWhatsApp } = require('../services/whatsappService');
const fs = require('fs');
const path = require('path');

const GENERATED_DIR = path.join(__dirname, '..', '..', 'generated');

/**
 * POST /api/contact
 * Body: { name, email, phone, message }
 *
 * Generates a PDF from the submitted contact details and sends it via WhatsApp
 * to the configured receiving number. The form submitter does NOT receive the PDF.
 */
router.post('/', async (req, res, next) => {
  let pdfPath = null;

  try {
    const { name, email, phone, message } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'name, email and phone are required' });
    }

    const formData = {
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      message: String(message || '').trim(),
    };

    // Ensure output directory exists
    if (!fs.existsSync(GENERATED_DIR)) {
      fs.mkdirSync(GENERATED_DIR, { recursive: true });
    }

    // 1. Generate PDF from the submitted details
    pdfPath = await generatePdf(formData);

    // 2. Upload the PDF to Meta and send a document message to the receiving number
    const result = await sendPdfViaWhatsApp(pdfPath, formData);

    res.status(200).json({
      success: true,
      message: 'PDF generated and sent to the configured WhatsApp recipient.',
      messageId: result.messages?.[0]?.id || null,
    });
  } catch (err) {
    next(err);
  } finally {
    // 3. Cleanup temporary PDF file when safe
    if (pdfPath && fs.existsSync(pdfPath)) {
      try {
        fs.unlinkSync(pdfPath);
      } catch (unlinkErr) {
        console.error('[CLEANUP] Failed to delete temp PDF:', unlinkErr.message);
      }
    }
  }
});

module.exports = router;
