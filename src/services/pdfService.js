const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { pdfTemplate } = require('../templates/pdfTemplate');

const GENERATED_DIR = path.join(__dirname, '..', '..', 'generated');

/**
 * Render the submitted contact details to a PDF using Puppeteer.
 * Returns the absolute path to the generated PDF file.
 */
async function generatePdf(formData) {
  if (!fs.existsSync(GENERATED_DIR)) {
    fs.mkdirSync(GENERATED_DIR, { recursive: true });
  }

  const fileName = `contact-${Date.now()}.pdf`;
  const filePath = path.join(GENERATED_DIR, fileName);

  const html = pdfTemplate(formData);

  // Launch flags improve stability in container / restricted environments
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.pdf({
      path: filePath,
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
    });
    return filePath;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePdf, GENERATED_DIR };
