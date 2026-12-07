import { generateText } from '../services/geminiService.js';

// The chatbot must say exactly this when the documents don't contain the answer.
export const NOT_FOUND_MESSAGE = "I couldn't find the answer to that in the uploaded documents.";

const SYSTEM_INSTRUCTION = `You are a helpful assistant that answers questions using ONLY the document excerpts provided in the user's message.
Rules:
- Use only the information in the excerpts. Do not use outside knowledge.
- If the excerpts do not contain enough information to answer, reply with exactly: ${NOT_FOUND_MESSAGE}
- Never invent facts, quotes, or page numbers.
- Keep the answer clear and concise.`;

// Builds the final prompt: the retrieved chunks (context) followed by the question.
function buildPrompt(question, chunks) {
  const context = chunks
    .map((chunk, i) => {
      const location = chunk.page ? `, page ${chunk.page}` : '';
      return `[Excerpt ${i + 1} - ${chunk.filename}${location}]\n${chunk.text}`;
    })
    .join('\n\n');

  return `Document excerpts:\n\n${context}\n\nQuestion: ${question}`;
}

// Removes duplicates so each document location is listed only once.
function buildSources(chunks) {
  const sources = [];
  const seen = new Set();

  for (const chunk of chunks) {
    const key = `${chunk.documentId}-${chunk.page ?? 'chunk'}-${chunk.chunkIndex}`;
    if (seen.has(key)) continue;
    seen.add(key);

    sources.push({
      documentId: chunk.documentId,
      filename: chunk.filename,
      page: chunk.page, // null when the document has no pages (TXT, DOCX)
      chunkNumber: chunk.chunkIndex + 1,
    });
  }

  return sources;
}

export async function generateAnswer(question, chunks) {
  if (chunks.length === 0) {
    return { answer: NOT_FOUND_MESSAGE, sources: [] };
  }

  const answer = await generateText(buildPrompt(question, chunks), SYSTEM_INSTRUCTION);

  // If the model says it could not find the answer, don't show misleading sources.
  if (answer.startsWith(NOT_FOUND_MESSAGE)) {
    return { answer: NOT_FOUND_MESSAGE, sources: [] };
  }

  return { answer, sources: buildSources(chunks) };
}
