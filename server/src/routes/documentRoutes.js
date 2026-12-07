import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOADS_DIR } from '../config/paths.js';
import { uploadDocument, getDocuments, removeDocument } from '../controllers/documentController.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  // Safe server-side name: a random id + the (validated) extension.
  // The user's original file name is never used as a path.
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return callback(new AppError(400, 'Only PDF, DOCX and TXT files are allowed.'));
    }
    callback(null, true);
  },
});

const router = Router();

router.post('/upload', upload.single('file'), uploadDocument); // POST /api/documents/upload
router.get('/', getDocuments); // GET /api/documents
router.delete('/:id', removeDocument); // DELETE /api/documents/:id

export default router;
