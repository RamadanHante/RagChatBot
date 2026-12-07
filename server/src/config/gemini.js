import { GoogleGenAI } from '@google/genai';

export const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
export const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || 'gemini-2.5-flash';

// Smaller vectors use less storage. 768 is a good size for this project.
export const EMBEDDING_DIMENSIONS = 768;

let client = null;

export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key) && key !== 'your_gemini_api_key_here';
}

// The client is created the first time it is needed, so the server can
// still start (and show a helpful health message) if the key is missing.
export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY is missing. Add it to server/.env');
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}
