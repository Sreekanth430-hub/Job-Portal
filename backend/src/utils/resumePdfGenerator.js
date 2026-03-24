import PDFDocument from 'pdfkit';

const normalizeList = (value) => {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const writeSection = (doc, title, lines) => {
  const cleaned = normalizeList(lines);

  if (cleaned.length === 0) {
    return;
  }

  doc.moveDown(0.9);
  doc.fontSize(13).font('Helvetica-Bold').fillColor('#0f2d4f').text(title);
  doc.moveDown(0.4);
  doc.fontSize(11).font('Helvetica').fillColor('#1d2f44');

  for (const line of cleaned) {
    doc.text(`- ${line}`);
  }
};

export function generateResumePdfBuffer(resumeData) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(24).font('Helvetica-Bold').fillColor('#0b3d62').text(resumeData.full_name || 'Resume');
    doc.moveDown(0.2);
    doc.fontSize(11).font('Helvetica').fillColor('#334a62');

    const contact = [resumeData.email, resumeData.phone, resumeData.location].filter(Boolean).join(' | ');
    if (contact) {
      doc.text(contact);
    }

    if (resumeData.professional_summary) {
      doc.moveDown(0.8);
      doc.fontSize(13).font('Helvetica-Bold').fillColor('#0f2d4f').text('Professional Summary');
      doc.moveDown(0.4);
      doc.fontSize(11).font('Helvetica').fillColor('#1d2f44').text(String(resumeData.professional_summary));
    }

    writeSection(doc, 'Skills', resumeData.skills);
    writeSection(doc, 'Experience', resumeData.experience);
    writeSection(doc, 'Education', resumeData.education);
    writeSection(doc, 'Projects', resumeData.projects);
    writeSection(doc, 'Certifications', resumeData.certifications);

    doc.end();
  });
}
