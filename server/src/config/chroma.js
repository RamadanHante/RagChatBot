
import { ChromaClient, CloudClient } from 'chromadb';
import { AppError } from '../utils/AppError.js';

const COLLECTION_NAME = 'documents';

const client = process.env.CHROMA_API_KEY
  ? new CloudClient({
      apiKey: process.env.CHROMA_API_KEY,
      tenant: process.env.CHROMA_TENANT || undefined,
      database: process.env.CHROMA_DATABASE || undefined,
    })
  : (() => {
      const chromaUrl = new URL(
        process.env.CHROMA_URL || 'http://localhost:8000'
      );

      return new ChromaClient({
        host: chromaUrl.hostname,
        port: Number(chromaUrl.port) || 8000,
        ssl: chromaUrl.protocol === 'https:',
      });
    })();

let collection = null;

export async function getCollection() {
  if (collection) return collection;

  try {
    collection = await client.getOrCreateCollection({
      name: COLLECTION_NAME,
      embeddingFunction: null,
      metadata: { 'hnsw:space': 'cosine' },
    });

    return collection;
  } catch (error) {
    console.error('ChromaDB connection failed:', error.message);
    throw new AppError(
      503,
      'Cannot connect to ChromaDB. Check your ChromaDB configuration.'
    );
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
