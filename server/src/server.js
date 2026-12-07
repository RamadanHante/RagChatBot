// This import must stay first: it loads server/.env before other files read process.env.
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import documentRoutes from './routes/documentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import { isGeminiConfigured } from './config/gemini.js';
import { isChromaReachable } from './config/chroma.js';
import { markInterruptedDocumentsAsFailed } from './services/documentService.js';
import { AppError } from './utils/AppError.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

// ---------- Routes ----------
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', async (req, res) => {
  const chromaConnected = await isChromaReachable();
  res.json({
    status: 'ok',
    geminiConfigured: isGeminiConfigured(),
    chromaConnected,
  });
});

// ---------- Errors ----------
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Every error ends up here. Only safe messages are sent to the frontend.
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE' ? 'The file is too large (maximum 10 MB).' : 'Upload failed.';
    return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: message });
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error('Unexpected error:', error); // full details stay in the server console
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

// ---------- Start ----------
markInterruptedDocumentsAsFailed();

app.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}`);
  if (!isGeminiConfigured()) console.warn('WARNING: GEMINI_API_KEY is not set in server/.env');
  if (!(await isChromaReachable())) console.warn('WARNING: ChromaDB is not reachable. See README.');
});
