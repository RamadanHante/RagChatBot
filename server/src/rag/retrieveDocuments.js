import { getCollection } from '../config/chroma.js';
import { createQuestionEmbedding } from './createEmbeddings.js';

const TOP_K = 5; // how many chunks to retrieve

// Finds the chunks whose meaning is closest to the question.
export async function retrieveDocuments(question) {
  const questionEmbedding = await createQuestionEmbedding(question);
  const collection = await getCollection();

  const result = await collection.query({
    queryEmbeddings: [questionEmbedding],
    nResults: TOP_K,
  });

  // Chroma returns one list per query; we only sent one question, so use [0].
  const texts = result.documents[0] || [];
  const metadatas = result.metadatas[0] || [];
  const distances = result.distances[0] || [];

  return texts.map((text, i) => ({
    text,
    documentId: metadatas[i].documentId,
    filename: metadatas[i].filename,
    chunkIndex: metadatas[i].chunkIndex,
    page: metadatas[i].page ?? null, // only PDFs have page numbers
    distance: distances[i],
  }));
}
