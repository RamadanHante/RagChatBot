// Describes where in a document a source came from.
// Only shows a page number when the server gave us a real one.
function describeSource(source) {
  const location = source.page ? `page ${source.page}` : `section ${source.chunkNumber}`;
  return `${source.filename} · ${location}`;
}

export default function Message({ message }) {
  const className = `message message-${message.role}`;
  const bubbleClass = `bubble ${message.isError ? 'bubble-error' : ''}`;

  return (
    <div className={className}>
      <div className="avatar">{message.role === 'user' ? 'You' : 'AI'}</div>

      <div className={bubbleClass}>
        <p className="message-text">{message.text}</p>

        {message.sources && message.sources.length > 0 && (
          <div className="sources">
            <span className="sources-title">Sources</span>
            <ul>
              {message.sources.map((source, index) => (
                <li key={index}>{describeSource(source)}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
