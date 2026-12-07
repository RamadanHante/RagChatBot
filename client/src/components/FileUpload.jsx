import { useRef, useState } from 'react';

const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt'];
const MAX_FILE_SIZE_MB = 10;

export default function FileUpload({ onUpload, isUploading }) {
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');

  function handleFileChange(event) {
    const file = event.target.files[0];
    event.target.value = ''; // lets the user pick the same file again later
    if (!file) return;

    // Quick checks in the browser. The server validates again (never trust only the client).
    const extension = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError('Only PDF, DOCX and TXT files are allowed.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`The file is too large (maximum ${MAX_FILE_SIZE_MB} MB).`);
      return;
    }

    setError('');
    onUpload(file);
  }

  return (
    <div className="upload">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleFileChange}
        hidden
      />
      <button
        className="button button-primary upload-button"
        onClick={() => fileInputRef.current.click()}
        disabled={isUploading}
      >
        {isUploading ? 'Uploading…' : 'Upload document'}
      </button>
      <p className="hint">PDF, DOCX or TXT, up to {MAX_FILE_SIZE_MB} MB</p>
      {error && <p className="notice notice-error">{error}</p>}
    </div>
  );
}
