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
  // pdf-parse v3 types mark methods as private but they are public at runtime
  const parser = new PDFParse({ data: buffer });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = parser as any;
  const result = await p.getText();
  const text: string = result.text ?? "";
  const pageCount: number = result.total ?? 0;
  p.destroy();

  if (!text.trim()) {
    throw new Error("PDF contains no extractable text (may be encrypted or image-only)");
  }
  return { text, pageCount };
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
