import fs from 'node:fs';
import path from 'node:path';
import { DOCUMENTS_FILE, UPLOADS_DIR } from '../config/paths.js';
import { getCollection } from '../config/chroma.js';
import { extractText } from '../utils/fileExtractor.js';
import { chunkSections } from '../rag/chunkText.js';
import { createChunkEmbeddings } from '../rag/createEmbeddings.js';
import { AppError } from '../utils/AppError.js';

// ---------- Document list (saved in a small JSON file so it survives restarts) ----------

function readDocuments() {
  if (!fs.existsSync(DOCUMENTS_FILE)) return [];
  return JSON.parse(fs.readFileSync(DOCUMENTS_FILE, 'utf-8'));
}

function saveDocuments(documents) {
  fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(documents, null, 2));
}

function updateDocument(id, changes) {
  const documents = readDocuments();
  const document = documents.find((doc) => doc.id === id);
  if (!document) return;
  Object.assign(document, changes);
  saveDocuments(documents);
}

// What the frontend is allowed to see (no server file names).
function toPublicDocument(document) {
  const { storedName, ...publicFields } = document;
  return publicFields;
}

export function listDocuments() {
  return readDocuments().map(toPublicDocument);
}

export function addDocument({ id, filename, storedName, fileType, size }) {
  const document = {
    id,
    filename,
    storedName,
    fileType,
    size,
    status: 'processing', // processing -> ready (or failed)
    chunkCount: 0,
    errorMessage: null,
    uploadedAt: new Date().toISOString(),
  };

  const documents = readDocuments();
  documents.push(document);
  saveDocuments(documents);

  return toPublicDocument(document);
}

// If the server stopped in the middle of processing, those documents can never finish.
export function markInterruptedDocumentsAsFailed() {
  const documents = readDocuments();
  for (const document of documents) {
    if (document.status === 'processing') {
      document.status = 'failed';
      document.errorMessage = 'Processing was interrupted. Please upload the file again.';
    }
  }
  saveDocuments(documents);
}

// ---------- Ingestion pipeline: extract -> chunk -> embed -> store ----------

export async function processDocument(documentId) {
  const document = readDocuments().find((doc) => doc.id === documentId);
  if (!document) return;

  try {
    // 1. Extract the text
    const filePath = path.join(UPLOADS_DIR, document.storedName);
    const sections = await extractText(filePath, document.fileType);

    // 2. Split it into chunks
    const chunks = chunkSections(sections);
    if (chunks.length === 0) {
      throw new AppError(422, 'No readable text was found in this file (scanned PDFs are not supported).');
    }

    // 3. Create an embedding for every chunk
    const embeddings = await createChunkEmbeddings(chunks.map((chunk) => chunk.text));

    // 4. Store chunks + embeddings in ChromaDB, linked to this document
    const collection = await getCollection();
    await collection.add({
      ids: chunks.map((_, index) => `${document.id}_${index}`),
      embeddings,
      documents: chunks.map((chunk) => chunk.text),
      metadatas: chunks.map((chunk, index) => {
        const metadata = {
          documentId: document.id,
          filename: document.filename,
          chunkIndex: index,
        };
        // Chroma does not accept null values, so only add a page when we have a real one.
        if (chunk.page !== null) metadata.page = chunk.page;
        return metadata;
      }),
    });

    updateDocument(document.id, { status: 'ready', chunkCount: chunks.length });
  } catch (error) {
    console.error(`Processing failed for "${document.filename}":`, error.message);
    const message = error instanceof AppError ? error.message : 'Processing failed. Please try again.';
    updateDocument(document.id, { status: 'failed', errorMessage: message });
  }
}

// ---------- Delete ----------

export async function deleteDocument(documentId) {
  const documents = readDocuments();
  const document = documents.find((doc) => doc.id === documentId);
  if (!document) {
    throw new AppError(404, 'Document not found.');
  }

  // Remove its chunks from ChromaDB
  const collection = await getCollection();
  await collection.delete({ where: { documentId } });

  // Remove the uploaded file
  fs.rmSync(path.join(UPLOADS_DIR, document.storedName), { force: true });

  // Remove it from the list
  saveDocuments(documents.filter((doc) => doc.id !== documentId));
}
