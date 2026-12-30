import { test, expect } from "@playwright/test";
import { UserFacingError } from "@/lib/errors";
import { describeLLMError } from "@/lib/llm/errors";
import { chunkPages } from "@/lib/processing/chunker";
import { getFileError } from "@/lib/processing/validation";
import { buildPrompt, getCitedSources } from "@/lib/rag/prompt-builder";
import type { SourceChunk } from "@/types";

function source(number: number, page: number | null = null): SourceChunk {
  return {
    number,
    chunk_id: `chunk-${number}`,
    document_id: "doc",
    document_title: "handbook.pdf",
    page_number: page,
    content: `Passage ${number}`,
    similarity_score: 0.1,
  };
}

test.describe("Splitting documents into passages", () => {
  test("keeps the page number of every passage", () => {
    const chunks = chunkPages([
      { text: "First page.", number: 1 },
      { text: "Third page.", number: 3 },
    ]);
    expect(chunks).toEqual([
      { content: "First page.", chunkIndex: 0, pageNumber: 1 },
      { content: "Third page.", chunkIndex: 1, pageNumber: 3 },
    ]);
  });

  test("never makes a passage longer than 1000 characters and loses no words", () => {
    const words = Array.from({ length: 2000 }, (_, i) => `word${i}`);
    const chunks = chunkPages([{ text: words.join(" ") }]);
    const found = new Set(chunks.flatMap((chunk) => chunk.content.split(" ")));
    expect(Math.max(...chunks.map((chunk) => chunk.content.length))).toBeLessThanOrEqual(1000);
    expect(words.filter((word) => !found.has(word))).toEqual([]);
  });

  test("splits text that has no spaces", () => {
    const chunks = chunkPages([{ text: "字".repeat(3500) }]);
    expect(chunks.length).toBeGreaterThan(3);
    expect(Math.max(...chunks.map((chunk) => chunk.content.length))).toBe(1000);
  });

  test("keeps the text valid when a cut lands inside an emoji", () => {
    const chunks = chunkPages([{ text: "字".repeat(999) + "😀" + "字".repeat(700) }]);
    expect(chunks.every((chunk) => chunk.content.isWellFormed())).toBe(true);
  });

  test("returns nothing for blank text", () => {
    expect(chunkPages([{ text: " \n\n " }])).toEqual([]);
  });
});

test.describe("Prompt and citations", () => {
  test("gives the model numbered sources with page numbers", () => {
    const { system, messages } = buildPrompt("How many days?", [source(1, 4), source(2)], []);
    expect(system).toContain('<source id="1" document="handbook.pdf" page="4">\nPassage 1\n</source>');
    expect(system).toContain('<source id="2" document="handbook.pdf">\nPassage 2\n</source>');
    expect(messages).toEqual([{ role: "user", content: "How many days?" }]);
  });

  test("removes old citations from the history but keeps code", () => {
    const { messages } = buildPrompt("And sick leave?", [source(1)], [
      { role: "assistant", content: "You get 24 days [1][2]. Example: `list[0]` and `[1, 2]`." },
    ]);
    expect(messages[0].content).toBe("You get 24 days. Example: `list[0]` and `[1, 2]`.");
  });

  test("lists only the sources the answer cites", () => {
    const sources = [source(1), source(2), source(3), source(4)];
    const answer = "Leave is 24 days [1]. Sick leave is separate [3, 4]. See `values[2]` and `[2]`.";
    expect(getCitedSources(answer, sources).map((s) => s.number)).toEqual([1, 3, 4]);
    expect(getCitedSources("The documents do not cover it.", sources)).toEqual([]);
  });
});

test.describe("Error messages", () => {
  const apiError = (status: number, message: string) => Object.assign(new Error(message), { status });

  test("explains what went wrong with the AI provider", () => {
    expect(describeLLMError(apiError(401, "invalid x-api-key"), "claude")).toMatch(/did not accept the API key/);
    expect(describeLLMError(apiError(400, "API key not valid."), "gemini")).toMatch(/did not accept the API key/);
    expect(describeLLMError(apiError(429, "quota"), "gemini")).toMatch(/usage limit/);
    expect(describeLLMError(apiError(404, "model not found"), "openai")).toMatch(/no longer available/);
    expect(describeLLMError(new UserFacingError("Shown as it is."), "gemini")).toBe("Shown as it is.");
  });

  test("does not show internal details for an unknown error", () => {
    expect(describeLLMError(new Error("connect ECONNREFUSED 10.0.0.1"), "openai")).toBe(
      "OpenAI did not respond. Please try again."
    );
  });

  test("explains why a file cannot be uploaded", () => {
    const file = (size: number, type: string) => new File([new Uint8Array(size)], "notes", { type });
    expect(getFileError(file(10, "text/plain"))).toBeNull();
    expect(getFileError(file(0, "text/plain"))).toMatch(/is empty/);
    expect(getFileError(file(10, "application/zip"))).toMatch(/not a supported file type/);
    expect(getFileError(file(4 * 1024 * 1024 + 1, "application/pdf"))).toMatch(/larger than 4 MB/);
  });
});
