import { GoogleGenerativeAI } from "@google/generative-ai";
import mammoth from "mammoth";
// Must come before pdf-parse. Without it, deployments miss the PDF worker and canvas files.
import "pdf-parse/worker";
import { InvalidPDFException, PasswordException, PDFParse } from "pdf-parse";
import { UserFacingError } from "@/lib/errors";
import { describeLLMError } from "@/lib/llm/errors";
import { MODELS } from "@/lib/llm/models";
import type { Page } from "./chunker";

export async function extractPdf(buffer: Buffer): Promise<Page[]> {
  const parser = new PDFParse({ data: buffer });
  try {
    const { pages } = await parser.getText();
    if (!pages.some((page) => page.text.trim())) {
      throw new UserFacingError(
        "This PDF has no readable text. If it is a scan, upload it as a PNG or JPG image instead."
      );
    }
    return pages.map((page) => ({ text: page.text, number: page.num }));
  } catch (error) {
    if (error instanceof PasswordException) {
      throw new UserFacingError("This PDF is password protected. Remove the password and upload it again.");
    }
    if (error instanceof InvalidPDFException) {
      throw new UserFacingError("This PDF could not be opened. The file may be damaged.");
    }
    throw error;
  } finally {
    await parser.destroy();
  }
}

export async function extractDocx(buffer: Buffer): Promise<Page[]> {
  const { value } = await mammoth.extractRawText({ buffer }).catch((error) => {
    console.error("DOCX could not be opened", error);
    throw new UserFacingError("This Word document could not be opened. The file may be damaged.");
  });
  return [{ text: value }];
}

export async function extractImage(buffer: Buffer, mimeType: string, geminiKey: string): Promise<Page[]> {
  const model = new GoogleGenerativeAI(geminiKey).getGenerativeModel({ model: MODELS.gemini.id });

  const text = await model
    .generateContent([
      "Extract ALL text from this image. Return only the extracted text, nothing else. If there is no text, respond with 'NO_TEXT_FOUND'.",
      { inlineData: { data: buffer.toString("base64"), mimeType } },
    ])
    .then((result) => result.response.text())
    .catch((error) => {
      console.error("Reading text from an image failed", error);
      throw new UserFacingError(describeLLMError(error, "gemini"));
    });

  return [{ text: text.trim() === "NO_TEXT_FOUND" ? "" : text }];
}
