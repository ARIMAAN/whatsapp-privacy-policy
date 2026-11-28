const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

const API_VERSION = 'v20.0';

/**
 * Upload the PDF to Meta and send it as a document message to the configured
 * receiving WhatsApp number.
 *
 * WhatsApp Cloud API flow:
 *   1. POST /{version}/{phone-number-id}/media       -> { id: <media_id> }
 *   2. POST /{version}/{phone-number-id}/messages    -> document.id = <media_id>
 *
 * Returns the messages API response object.
 */
async function sendPdfViaWhatsApp(pdfPath, formData) {
  const phoneNumberId = process.env.PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const recipient = process.env.RECIPIENT_PHONE;

  if (!phoneNumberId || !accessToken || !recipient) {
    throw new Error(
      'WhatsApp credentials not configured. Set PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, and RECIPIENT_PHONE in environment variables'
    );
  }

  const baseUrl = `https://graph.facebook.com/${API_VERSION}/${phoneNumberId}`;
  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  // Step 1: Upload the PDF to Meta (returns a media id)
  const uploadForm = new FormData();
  uploadForm.append('file', fs.createReadStream(pdfPath), 'contact.pdf');
  uploadForm.append('messaging_product', 'whatsapp');
  uploadForm.append('type', 'application/pdf');

  const uploadRes = await axios.post(`${baseUrl}/media`, uploadForm, {
    headers: {
      ...authHeaders,
      ...uploadForm.getHeaders(),
    },
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
  });

  const mediaId = uploadRes.data.id;
  if (!mediaId) {
    throw new Error(
      `Media upload failed: no media id returned. Response: ${JSON.stringify(uploadRes.data)}`
    );
  }

  // Step 2: Send the document message to the receiving number
  const messageRes = await axios.post(
    `${baseUrl}/messages`,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipient.replace(/\s/g, ''),
      type: 'document',
      document: {
        id: mediaId,
        caption: `New contact form submission from ${escapeHtml(formData.name)} (${escapeHtml(formData.email)})`,
      },
    },
    { headers: { ...authHeaders, 'Content-Type': 'application/json' } }
  );

  return messageRes.data;
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text == null ? '' : text).replace(/[&<>"']/g, (m) => map[m]);
}

module.exports = { sendPdfViaWhatsApp };
