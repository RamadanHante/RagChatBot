import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// server/ folder (two levels above src/config)
const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const UPLOADS_DIR = path.join(serverRoot, 'uploads');
export const DATA_DIR = path.join(serverRoot, 'data');
export const DOCUMENTS_FILE = path.join(DATA_DIR, 'documents.json');

// Make sure the folders exist before the app starts using them.
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });
