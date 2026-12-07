import fs from 'node:fs';
import path from 'node:path';
import { UPLOADS_DIR } from '../config/paths.js';
import {
  listDocuments,
  addDocument,
  processDocument,
  deleteDocument,
} from '../services/documentService.js';
import { AppError } from '../utils/AppError.js';

// Checks the first bytes of the file to make sure it really is a PDF or DOCX.
// (A renamed .exe would not pass this check.)
function hasValidFileContent(filePath, fileType) {
  if (fileType === 'txt') return true;

  const fileDescriptor = fs.openSync(filePath, 'r');
  const firstBytes = Buffer.alloc(4);
  fs.readSync(fileDescriptor, firstBytes, 0, 4, 0);
  fs.closeSync(fileDescriptor);

  if (fileType === 'pdf') return firstBytes.toString('latin1') === '%PDF';
  if (fileType === 'docx') return firstBytes[0] === 0x50 && firstBytes[1] === 0x4b; // "PK" = zip file
  return false;
}

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError(400, 'No file was uploaded.');
    }

    const storedName = req.file.filename;
    const filePath = path.join(UPLOADS_DIR, storedName);
    const fileType = path.extname(storedName).slice(1); // "pdf", "docx" or "txt"

    if (!hasValidFileContent(filePath, fileType)) {
      fs.rmSync(filePath, { force: true });
      throw new AppError(400, 'The file content does not match its file type.');
    }

    // Browsers send file names as latin1; convert so non-English names display correctly.
    const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf-8');

    const document = addDocument({
      id: path.basename(storedName, `.${fileType}`),
      filename: originalName,
      storedName,
      fileType,
      size: req.file.size,
    });

    // Reply right away; the heavy work (embeddings) continues in the background.
    // The frontend checks the status by calling GET /api/documents.
    res.status(202).json({ document });

    processDocument(document.id);
  } catch (error) {
    next(error);
  }
}

export function getDocuments(req, res) {
  res.json({ documents: listDocuments() });
}

export async function removeDocument(req, res, next) {
  try {
    await deleteDocument(req.params.id);
    res.json({ message: 'Document deleted.' });
  } catch (error) {
    next(error);
  }
}
