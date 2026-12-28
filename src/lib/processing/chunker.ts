export interface Page {
  text: string;
  number?: number;
}

export interface TextChunk {
  content: string;
  chunkIndex: number;
  pageNumber?: number;
}

const SEPARATORS = ["\n\n", "\n", ". ", " "];
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

export function chunkPages(pages: Page[]): TextChunk[] {
  return pages
    .flatMap((page) =>
      splitText(page.text, SEPARATORS).map((content) => ({
        // A cut can land inside an emoji, and Postgres rejects half of one.
        content: content.toWellFormed(),
        pageNumber: page.number,
      }))
    )
    .map((chunk, chunkIndex) => ({ ...chunk, chunkIndex }));
}

function splitText(text: string, separators: string[]): string[] {
  if (text.length <= CHUNK_SIZE) return [text.trim()].filter(Boolean);

  const index = separators.findIndex((separator) => text.includes(separator));
  if (index === -1) return splitBySize(text);

  const separator = separators[index];
  const chunks: string[] = [];
  let current = "";

  for (const part of text.split(separator)) {
    const candidate = current ? current + separator + part : part;
    if (candidate.length > CHUNK_SIZE && current) {
      chunks.push(current);
      current = overlapFrom(current) + separator + part;
    } else {
      current = candidate;
    }
  }
  chunks.push(current);

  return chunks.flatMap((chunk) => splitText(chunk, separators.slice(index + 1)));
}

function splitBySize(text: string): string[] {
  const chunks: string[] = [];
  for (let start = 0; start < text.length; start += CHUNK_SIZE - CHUNK_OVERLAP) {
    chunks.push(text.slice(start, start + CHUNK_SIZE));
  }
  return chunks;
}

function overlapFrom(text: string): string {
  const tail = text.slice(-CHUNK_OVERLAP);
  return tail.slice(tail.indexOf(" ") + 1);
}
