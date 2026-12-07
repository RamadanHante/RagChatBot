import { ChromaClient } from 'chromadb';
import { AppError } from '../utils/AppError.js';

const COLLECTION_NAME = 'documents';
const chromaUrl = new URL(process.env.CHROMA_URL || 'http://localhost:8000');

const client = new ChromaClient({
  host: chromaUrl.hostname,
  port: Number(chromaUrl.port) || 8000,
  ssl: chromaUrl.protocol === 'https:',
});

let collection = null;

// A "collection" in ChromaDB is like a table. All our chunks live in one collection.
export async function getCollection() {
  if (collection) return collection;

  try {
    collection = await client.getOrCreateCollection({
      name: COLLECTION_NAME,
      // We create the embeddings ourselves with Gemini, so Chroma needs no embedding function.
      embeddingFunction: null,
      // Compare vectors by cosine distance (smaller = more similar).
      metadata: { 'hnsw:space': 'cosine' },
    });
    return collection;
  } catch (error) {
    console.error('ChromaDB connection failed:', error.message);
    throw new AppError(503, 'Cannot connect to ChromaDB. Make sure the ChromaDB server is running.');
  }
}

export async function isChromaReachable() {
  try {
    await client.heartbeat();
    return true;
  } catch {
    return false;
  }
}
