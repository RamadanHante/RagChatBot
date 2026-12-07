import fs from 'node:fs/promises';
import mammoth from 'mammoth';
// Import the library file directly. The package's main file tries to read a
// test PDF when loaded as an ES module, which crashes the server.
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

// Every extractor returns "sections": [{ text, page }]
// page is a real page number for PDFs and null for other file types.

async function extractFromPdf(filePath) {
  const buffer = await fs.readFile(filePath);
  const pages = [];

  // pdf-parse calls this function once per page, in order.
  async function readPage(pageData) {
    const content = await pageData.getTextContent();
    const text = content.items.map((item) => item.str).join(' ');
    pages.push(text);
    return text;
  }

  await pdfParse(buffer, { pagerender: readPage });

  return pages
    .map((text, index) => ({ text, page: index + 1 }))
    .filter((section) => section.text.trim().length > 0);
}

async function extractFromDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return [{ text: result.value, page: null }];
}

async function extractFromTxt(filePath) {
  const text = await fs.readFile(filePath, 'utf-8');
  return [{ text, page: null }];
}

export async function extractText(filePath, fileType) {
  let sections;

  if (fileType === 'pdf') sections = await extractFromPdf(filePath);
  else if (fileType === 'docx') sections = await extractFromDocx(filePath);
  else if (fileType === 'txt') sections = await extractFromTxt(filePath);
  else throw new Error(`Unsupported file type: ${fileType}`);

  return sections.filter((section) => section.text.trim().length > 0);
}
