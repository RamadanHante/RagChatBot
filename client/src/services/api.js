import axios from 'axios';

// All requests go to /api (forwarded to Express by the Vite proxy).
const api = axios.create({ baseURL: '/api' });

// Turns any error into a readable message for the user.
export function getErrorMessage(error) {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?';
  // A 5xx reply with no message comes from the Vite proxy, which means Express is not reachable.
  if (error.response && error.response.status >= 500) {
    return 'The backend is not responding. Start it with "npm run dev" in the server folder (port 3001).';
  }
  return 'Something went wrong. Please try again.';
}

export async function fetchDocuments() {
  const response = await api.get('/documents');
  return response.data.documents;
}

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file); // "file" must match upload.single('file') on the server

  const response = await api.post('/documents/upload', formData);
  return response.data.document;
}

export async function deleteDocument(id) {
  await api.delete(`/documents/${id}`);
}

export async function askQuestion(question) {
  const response = await api.post('/chat', { question });
  return response.data; // { answer, sources }
}
