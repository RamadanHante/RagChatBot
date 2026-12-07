import {
  getGeminiClient,
  EMBEDDING_MODEL,
  CHAT_MODEL,
  EMBEDDING_DIMENSIONS,
} from '../config/gemini.js';
import { AppError } from '../utils/AppError.js';

const MAX_ATTEMPTS = 3;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Calls a Gemini function and retries a few times if the free tier is
// temporarily rate limited (HTTP 429) or overloaded (HTTP 503).
async function callGemini(apiCall) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      const retryable = error.status === 429 || error.status === 503;

      if (retryable && attempt < MAX_ATTEMPTS) {
        await wait(attempt * 5000);
        continue;
      }

      console.error('Gemini API error:', error.message);
      if (error.status === 429) {
        throw new AppError(429, 'Gemini rate limit reached. Please wait a minute and try again.');
      }
      if (error.status === 400 || error.status === 403) {
        throw new AppError(502, 'Gemini rejected the request. Check that your API key is valid.');
      }
      throw new AppError(502, 'The Gemini API request failed. Please try again.');
    }
  }
}

// Turns a list of texts into a list of vectors (arrays of numbers).
// taskType tells Gemini what the vectors will be used for:
//   "RETRIEVAL_DOCUMENT" for document chunks, "RETRIEVAL_QUERY" for user questions.
export async function embedTexts(texts, taskType) {
  const ai = getGeminiClient();

  const response = await callGemini(() =>
    ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: texts,
      config: { taskType, outputDimensionality: EMBEDDING_DIMENSIONS },
    })
  );

  return response.embeddings.map((embedding) => embedding.values);
}

// Sends a prompt to Gemini and returns the answer text.
export async function generateText(prompt, systemInstruction) {
  const ai = getGeminiClient();

  const response = await callGemini(() =>
    ai.models.generateContent({
      model: CHAT_MODEL,
      contents: prompt,
      config: { systemInstruction, temperature: 0.2 },
    })
  );

  return (response.text || '').trim();
}
