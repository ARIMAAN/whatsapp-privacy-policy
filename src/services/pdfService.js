const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const GENERATED_DIR = path.join(__dirname, '..', '..', 'generated');

/**
 * Render the submitted contact details to a PDF using PDFKit.
 * Works on Vercel serverless (no Chromium needed, pure JavaScript).
 * Returns the absolute path to the generated PDF file.
 */
async function generatePdf(formData) {
  return new Promise((resolve, reject) => {
    try {
      if (!fs.existsSync(GENERATED_DIR)) {
        fs.mkdirSync(GENERATED_DIR, { recursive: true });
      }

      const { name, email, phone, message } = formData;
      const fileName = `contact-${Date.now()}.pdf`;
      const filePath = path.join(GENERATED_DIR, fileName);

      const doc = new PDFDocument({ size: 'A4', margin: 50 });

      // Pipe the PDF to a file stream
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      doc.fillColor('#2563eb').fontSize(24).text('Contact Form Submission', { align: 'center' });
      doc.moveDown();

      // Subtitle
      doc.fillColor('#6b7280').fontSize(12).text('Generated via WhatsApp PDF Automation', { align: 'center' });
      doc.moveDown(2);

      // Divider line
      doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
      doc.moveDown(2);

      // Meta info
      doc.fillColor('#374151').fontSize(10).text(`Generated: ${new Date().toLocaleString()}`);
      doc.text('Source: Website contact form');
      doc.moveDown(2);

      // Field helper
      const addField = (label, value) => {
        doc.fillColor('#6b7280').fontSize(10).font('Helvetica-Bold').text(label.toUpperCase(), { continued: false });
        doc.fillColor('#111827').fontSize(14).font('Helvetica').text(value || '—', { continued: false });
        doc.moveDown(1);
      };

      addField('Name', name);
      addField('Email', email);
      addField('Phone', phone);
      addField('Message', message);

      doc.moveDown(2);

      // Delivery note box
      doc.fillColor('#1e40af').fontSize(10).font('Helvetica-Bold').text('Delivery note:');
      doc.fillColor('#1e40af').fontSize(10).font('Helvetica').text(
        'This PDF was generated from the submitted contact details and delivered to the configured ' +
        'WhatsApp receiving number via the Meta WhatsApp Cloud API. The form submitter does not receive this document.'
      );

      doc.moveDown(2);

      // Footer
      doc.fillColor('#9ca3af').fontSize(10).text('WhatsApp PDF Automation • Meta WhatsApp Cloud API test environment', { align: 'center' });

      // Finalize
      doc.end();

      stream.on('finish', () => {
        resolve(filePath);
      });

      stream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generatePdf, GENERATED_DIR };
