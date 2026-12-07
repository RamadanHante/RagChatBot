import { useState } from 'react';

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('');

  function submit() {
    const question = text.trim();
    if (!question || disabled) return;
    onSend(question);
    setText('');
  }

  function handleKeyDown(event) {
    // Enter sends the message; Shift+Enter adds a new line.
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="chat-input-area">
      <div className="chat-input">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your documents…"
          rows={1}
          maxLength={2000}
        />
        <button
          className="button button-primary"
          onClick={submit}
          disabled={disabled || text.trim() === ''}
        >
          Send
        </button>
      </div>
    </div>
  );
}
