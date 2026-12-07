import { listDocuments } from '../services/documentService.js';
import { retrieveDocuments } from '../rag/retrieveDocuments.js';
import { generateAnswer } from '../rag/generateAnswer.js';
import { AppError } from '../utils/AppError.js';

const MAX_QUESTION_LENGTH = 2000;

export async function askQuestion(req, res, next) {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!question) {
      throw new AppError(400, 'Please enter a question.');
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new AppError(400, `The question is too long (maximum ${MAX_QUESTION_LENGTH} characters).`);
    }

    const readyDocuments = listDocuments().filter((doc) => doc.status === 'ready');
    if (readyDocuments.length === 0) {
      return res.json({
        answer: 'There are no processed documents yet. Please upload a document first.',
        sources: [],
      });
    }

    // The RAG flow: retrieve relevant chunks, then generate an answer from them.
    const relevantChunks = await retrieveDocuments(question);
    const { answer, sources } = await generateAnswer(question, relevantChunks);

    res.json({ answer, sources });
  } catch (error) {
    next(error);
  }
}
