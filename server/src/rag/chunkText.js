const CHUNK_SIZE = 1000; // maximum characters per chunk
const CHUNK_OVERLAP = 200; // characters shared between neighbouring chunks

// Splits one long text into smaller pieces.
// The overlap keeps sentences that sit on a boundary from losing their context.
export function chunkText(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  const chunks = [];
  let start = 0;

  while (start < cleanText.length) {
    let end = Math.min(start + chunkSize, cleanText.length);

    // Try not to cut a word in half: move the end back to the last space.
    if (end < cleanText.length) {
      const lastSpace = cleanText.lastIndexOf(' ', end);
      if (lastSpace > start + chunkSize / 2) {
        end = lastSpace;
      }
    }

    chunks.push(cleanText.slice(start, end).trim());

    if (end >= cleanText.length) break;
    start = end - overlap;
  }

  return chunks.filter((chunk) => chunk.length > 0);
}

// Chunks every section of a document (a PDF gives one section per page).
// Each chunk remembers its page number, or null when the file has no pages.
export function chunkSections(sections) {
  const allChunks = [];

  for (const section of sections) {
    for (const text of chunkText(section.text)) {
      allChunks.push({ text, page: section.page });
    }
  }

  return allChunks;
}
