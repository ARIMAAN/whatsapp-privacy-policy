/**
 * HTML template rendered into the PDF.
 * All values are escaped to prevent HTML injection from submitted form data.
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return String(text == null ? '' : text).replace(/[&<>"']/g, (m) => map[m]);
}

function pdfTemplate(formData) {
  const { name, email, phone, message } = formData;
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contact Form Submission</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: #1f2937;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  .container {
    max-width: 720px;
    margin: 40px auto;
    padding: 32px;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    background: #fff;
  }
  .header {
    border-bottom: 2px solid #2563eb;
    padding-bottom: 16px;
    margin-bottom: 24px;
  }
  .header h1 {
    margin: 0;
    font-size: 24px;
    color: #2563eb;
    letter-spacing: 0.4px;
  }
  .meta {
    display: flex;
    gap: 16px;
    color: #6b7280;
    font-size: 13px;
    margin-bottom: 24px;
  }
  .field {
    margin-bottom: 16px;
    padding: 12px 16px;
    border-radius: 8px;
    background: #f9fafb;
    border: 1px solid #f3f4f6;
  }
  .field label {
    display: block;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #6b7280;
    margin-bottom: 4px;
  }
  .field p {
    margin: 0;
    font-size: 15px;
    color: #111827;
    word-break: break-word;
  }
  .note {
    margin-top: 32px;
    padding: 16px;
    border-radius: 8px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    font-size: 13px;
    color: #1e40af;
  }
  .footer {
    margin-top: 32px;
    border-top: 1px solid #e5e7eb;
    padding-top: 16px;
    font-size: 12px;
    color: #9ca3af;
    text-align: center;
  }
</style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Contact Form Submission</h1>
    </div>

    <div class="meta">
      <span>Generated: ${new Date().toLocaleString()}</span>
      <span>Source: Website contact form</span>
    </div>

    <div class="field">
      <label>Name</label>
      <p>${escapeHtml(name)}</p>
    </div>

    <div class="field">
      <label>Email</label>
      <p>${escapeHtml(email)}</p>
    </div>

    <div class="field">
      <label>Phone</label>
      <p>${escapeHtml(phone)}</p>
    </div>

    <div class="field">
      <label>Message</label>
      <p>${escapeHtml(message) || '—'}</p>
    </div>

    <div class="note">
      <strong>Delivery note:</strong> This PDF was generated from the submitted contact
      details and delivered to the configured WhatsApp receiving number via the Meta
      WhatsApp Cloud API. The form submitter does not receive this document.
    </div>

    <div class="footer">
      WhatsApp PDF Automation &bull; Meta WhatsApp Cloud API test environment
    </div>
  </div>
</body>
</html>
`;
}

module.exports = { pdfTemplate, escapeHtml };
