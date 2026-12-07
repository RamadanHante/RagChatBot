import FileUpload from './FileUpload.jsx';

const STATUS_LABELS = {
  processing: 'Processing…',
  ready: 'Ready',
  failed: 'Failed',
};

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Sidebar({
  documents,
  isUploading,
  message,
  isOpen,
  onClose,
  onUpload,
  onDelete,
}) {
  return (
    <>
      {isOpen && <div className="backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-left">
            <div className="logo">R</div>
            <div>
              <div className="brand-name">RagChatBot</div>
              <div className="brand-tag">Chat with your documents</div>
            </div>
          </div>
          <button className="button button-secondary close-button" onClick={onClose}>
            Close
          </button>
        </div>

        <FileUpload onUpload={onUpload} isUploading={isUploading} />

        {message && <p className="notice notice-error">{message}</p>}

        <div className="section-label">Your documents ({documents.length})</div>

        {documents.length === 0 ? (
          <p className="empty-text">No documents yet. Upload a PDF, DOCX or TXT file to begin.</p>
        ) : (
          <ul className="document-list">
            {documents.map((doc) => (
              <li key={doc.id} className="document-item">
                <div className={`file-badge file-${doc.fileType}`}>{doc.fileType.toUpperCase()}</div>

                <div className="document-info">
                  <span className="document-name" title={doc.filename}>
                    {doc.filename}
                  </span>
                  <span className="document-meta">
                    <span className={`dot dot-${doc.status}`}></span>
                    {STATUS_LABELS[doc.status]} · {formatSize(doc.size)}
                  </span>
                  {doc.status === 'failed' && doc.errorMessage && (
                    <span className="document-error">{doc.errorMessage}</span>
                  )}
                </div>

                <button
                  className="button button-danger"
                  onClick={() => onDelete(doc.id)}
                  aria-label={`Delete ${doc.filename}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
