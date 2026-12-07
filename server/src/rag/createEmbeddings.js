import { embedTexts } from '../services/geminiService.js';

const BATCH_SIZE = 20; // how many chunks we send to Gemini in one request

// Embeds document chunks (used when a document is uploaded).
export async function createChunkEmbeddings(chunkTexts) {
  const embeddings = [];

  for (let i = 0; i < chunkTexts.length; i += BATCH_SIZE) {
    const batch = chunkTexts.slice(i, i + BATCH_SIZE);
    const batchEmbeddings = await embedTexts(batch, 'RETRIEVAL_DOCUMENT');
    embeddings.push(...batchEmbeddings);
  }

  return embeddings;
}

// Embeds one user question (used when the user asks something).
export async function createQuestionEmbedding(question) {
  const [embedding] = await embedTexts([question], 'RETRIEVAL_QUERY');
  return embedding;
}
