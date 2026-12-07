import { useEffect, useRef } from 'react';
import Message from './Message.jsx';

export default function ChatWindow({ messages, isAnswering, documents }) {
  const bottomRef = useRef(null);

  // Scroll to the newest message whenever the conversation changes.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAnswering]);

  const hasDocument = documents.length > 0;
  const hasReadyDocument = documents.some((doc) => doc.status === 'ready');

  if (messages.length === 0 && !isAnswering) {
    return (
      <div className="chat-window chat-empty">
        <div className="empty-card">
          <div className="logo">R</div>
          <h2>Ask your documents anything</h2>
          <p>Upload a file, and I'll answer your questions using only what it says.</p>

          <ol className="steps">
            <li className={hasDocument ? 'step-done' : ''}>
              <span className="step-number">1</span>
              Upload a PDF, DOCX or TXT file in the sidebar
            </li>
            <li className={hasReadyDocument ? 'step-done' : ''}>
              <span className="step-number">2</span>
              Wait until its status says Ready
            </li>
            <li>
              <span className="step-number">3</span>
              Type your question below and press Enter
            </li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-inner">
        {messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}

        {isAnswering && (
          <div className="message message-assistant">
            <div className="avatar">AI</div>
            <div className="bubble typing" aria-label="The assistant is thinking">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
