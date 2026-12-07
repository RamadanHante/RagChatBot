import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import ChatInput from './components/ChatInput.jsx';
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  askQuestion,
  getErrorMessage,
} from './services/api.js';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [sidebarMessage, setSidebarMessage] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load the document list when the app starts.
  useEffect(() => {
    loadDocuments();
  }, []);

  // While any document is still "processing", check again every 2 seconds.
  const hasProcessingDocument = documents.some((doc) => doc.status === 'processing');
  useEffect(() => {
    if (!hasProcessingDocument) return;
    const timer = setInterval(loadDocuments, 2000);
    return () => clearInterval(timer);
  }, [hasProcessingDocument]);

  async function loadDocuments() {
    try {
      setDocuments(await fetchDocuments());
    } catch (error) {
      setSidebarMessage(getErrorMessage(error));
    }
  }

  async function handleUpload(file) {
    setIsUploading(true);
    setSidebarMessage('');
    try {
      await uploadDocument(file);
      await loadDocuments();
    } catch (error) {
      setSidebarMessage(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(id) {
    setSidebarMessage('');
    try {
      await deleteDocument(id);
      await loadDocuments();
    } catch (error) {
      setSidebarMessage(getErrorMessage(error));
    }
  }

  async function handleSend(question) {
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setIsAnswering(true);

    try {
      const { answer, sources } = await askQuestion(question);
      setMessages((current) => [...current, { role: 'assistant', text: answer, sources }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: 'assistant', text: getErrorMessage(error), isError: true },
      ]);
    } finally {
      setIsAnswering(false);
    }
  }

  const hasReadyDocument = documents.some((doc) => doc.status === 'ready');

  return (
    <div className="app">
      <Sidebar
        documents={documents}
        isUploading={isUploading}
        message={sidebarMessage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onUpload={handleUpload}
        onDelete={handleDelete}
      />

      <main className="main">
        <header className="header">
          <button
            className="button button-secondary menu-button"
            onClick={() => setSidebarOpen(true)}
          >
            Documents
          </button>
          <div>
            <h1 className="title">Chat</h1>
            <p className="subtitle">
              {hasReadyDocument
                ? 'Answers come only from your uploaded documents'
                : 'Upload a document to get started'}
            </p>
          </div>
          <button
            className="button button-secondary"
            onClick={() => setMessages([])}
            disabled={messages.length === 0}
          >
            Clear chat
          </button>
        </header>

        <ChatWindow
          messages={messages}
          isAnswering={isAnswering}
          documents={documents}
        />

        <ChatInput onSend={handleSend} disabled={isAnswering} />
      </main>
    </div>
  );
}
