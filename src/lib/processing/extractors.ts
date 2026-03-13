import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import { GoogleGenerativeAI } from "@google/generative-ai";

export interface ExtractionResult {
  text: string;
  pageCount?: number;
}

export async function extractText(buffer: Buffer, fileType: string, fileName: string): Promise<ExtractionResult> {
  switch (fileType) {
    case "pdf": return extractPdf(buffer);
    case "docx": return extractDocx(buffer);
    case "txt": return extractTxt(buffer);
    case "image": return extractImage(buffer, fileName);
    default: throw new Error(`Unsupported file type: ${fileType}`);
  }
}

async function extractPdf(buffer: Buffer): Promise<ExtractionResult> {
  const parser = new PDFParse({ data: buffer });
  await parser.load();
  const info = await parser.getInfo();
  const numPages = info?.numPages ?? 0;

  const textParts: string[] = [];
  for (let i = 1; i <= numPages; i++) {
    const pageText = await parser.getPageText(i);
    textParts.push(pageText);
  }
  parser.destroy();

  const text = textParts.join("\n\n");
  if (!text.trim()) {
    throw new Error("PDF contains no extractable text (may be encrypted or image-only)");
  }
  return { text, pageCount: numPages };
}

async function extractDocx(buffer: Buffer): Promise<ExtractionResult> {
  const result = await mammoth.extractRawText({ buffer });
  if (!result.value || result.value.trim().length === 0) {
    throw new Error("DOCX contains no extractable text");
  }
  return { text: result.value };
}

async function extractTxt(buffer: Buffer): Promise<ExtractionResult> {
  const text = buffer.toString("utf-8");
  if (!text.trim()) throw new Error("File is empty");
  return { text };
}

async function extractImage(buffer: Buffer, fileName: string): Promise<ExtractionResult> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const mimeType = fileName.endsWith(".png") ? "image/png"
    : fileName.endsWith(".webp") ? "image/webp"
    : "image/jpeg";

  const result = await model.generateContent([
    "Extract ALL text from this image. Return only the extracted text, nothing else. If there is no text, respond with 'NO_TEXT_FOUND'.",
    { inlineData: { data: buffer.toString("base64"), mimeType } },
  ]);

  const text = result.response.text();
  if (!text || text.trim() === "NO_TEXT_FOUND") {
    throw new Error("No text could be extracted from image");
  }
  return { text };
}
