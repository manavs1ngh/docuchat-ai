export interface TextChunk {
  content: string;
  chunkIndex: number;
  metadata: { page_number?: number; char_start: number; char_end: number };
}

const SEPARATORS = ["\n\n", "\n", ". ", " ", ""];
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

export function chunkText(text: string, pageCount?: number): TextChunk[] {
  const chunks: TextChunk[] = [];
  const rawChunks = recursiveSplit(text, SEPARATORS, CHUNK_SIZE, CHUNK_OVERLAP);

  let charOffset = 0;
  for (let i = 0; i < rawChunks.length; i++) {
    const content = rawChunks[i];
    const charStart = text.indexOf(content, Math.max(0, charOffset - CHUNK_OVERLAP));
    const charEnd = charStart + content.length;
    charOffset = charStart + content.length - CHUNK_OVERLAP;

    const pageNumber = pageCount ? estimatePageNumber(charStart, text.length, pageCount) : undefined;

    chunks.push({
      content,
      chunkIndex: i,
      metadata: { page_number: pageNumber, char_start: charStart >= 0 ? charStart : 0, char_end: charEnd >= 0 ? charEnd : content.length },
    });
  }

  return chunks;
}

function estimatePageNumber(charPos: number, totalChars: number, totalPages: number): number {
  return Math.min(totalPages, Math.floor((charPos / totalChars) * totalPages) + 1);
}

function recursiveSplit(text: string, separators: string[], chunkSize: number, overlap: number): string[] {
  if (text.length <= chunkSize) return [text.trim()].filter(Boolean);

  const separator = separators.find(sep => text.includes(sep)) ?? "";
  const parts = separator ? text.split(separator) : [text];

  const chunks: string[] = [];
  let current = "";

  for (const part of parts) {
    const candidate = current ? current + separator + part : part;
    if (candidate.length > chunkSize && current) {
      chunks.push(current.trim());
      // Overlap: keep end of current chunk
      const overlapText = current.slice(-overlap);
      current = overlapText + separator + part;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  // Recursively split any chunks still too large
  const result: string[] = [];
  const nextSeparators = separators.slice(separators.indexOf(separator) + 1);
  for (const chunk of chunks) {
    if (chunk.length > chunkSize && nextSeparators.length > 0) {
      result.push(...recursiveSplit(chunk, nextSeparators, chunkSize, overlap));
    } else {
      result.push(chunk);
    }
  }
  return result.filter(Boolean);
}
