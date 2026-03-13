# DocuChat AI

> Chat with your documents using AI. Upload PDFs, Word docs, or text files and get intelligent, source-cited answers powered by RAG.

**Live:** [example.com](https://example.com)

---

## The Problem

Searching through long documents for specific information is tedious. Traditional keyword search misses context and meaning. DocuChat AI lets you have a conversation with your documents — ask questions in natural language and get accurate, cited answers instantly.

## What It Does

DocuChat AI is a Retrieval-Augmented Generation (RAG) platform that:

- **Extracts & indexes** document content into semantic embeddings
- **Finds relevant context** using vector similarity search
- **Generates accurate answers** grounded in your actual documents
- **Cites sources** so you can verify every response

## Key Features

- **Multi-format upload** — PDF, DOCX, TXT, and images (OCR via Google Vision)
- **Multi-LLM support** — Claude, GPT-4o, and Gemini with bring-your-own-key
- **Real-time streaming** — Responses stream in via SSE as the AI generates them
- **Source attribution** — Every answer links back to the document chunks it used
- **Conversation history** — Pick up where you left off across sessions
- **Usage tracking** — Free tier with daily limits (5 docs/day, 50 messages/day)
- **Auth** — Email/password, Google, and GitHub OAuth via Supabase

## How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                        DocuChat AI                              │
│                                                                 │
│  ┌──────────┐    ┌──────────────┐    ┌────────────────────┐    │
│  │  Upload   │───▶│  Extract &   │───▶│  Chunk & Embed     │    │
│  │  Document │    │  Parse Text  │    │  (Jina AI 768-dim) │    │
│  └──────────┘    └──────────────┘    └────────┬───────────┘    │
│                                               │                 │
│                                               ▼                 │
│                                    ┌─────────────────────┐      │
│                                    │   Supabase (pgvector)│      │
│                                    │   Store embeddings   │      │
│                                    └─────────┬───────────┘      │
│                                              │                  │
│  ┌──────────┐    ┌──────────────┐            │                  │
│  │  User     │───▶│  Embed Query │────────────┘                  │
│  │  Question │    │  (Jina AI)   │                               │
│  └──────────┘    └──────┬───────┘                               │
│                         │                                       │
│                         ▼                                       │
│               ┌──────────────────┐    ┌───────────────────┐     │
│               │ Vector Similarity│───▶│  Build RAG Prompt │     │
│               │ Search (top 5)   │    │  + Send to LLM    │     │
│               └──────────────────┘    └────────┬──────────┘     │
│                                                │                │
│                                                ▼                │
│                                     ┌───────────────────┐       │
│                                     │  Stream Response   │       │
│                                     │  with Source Cites │       │
│                                     └───────────────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui |
| Auth & DB | Supabase (PostgreSQL, Auth, Storage) |
| AI/LLM | Claude (Anthropic), GPT-4o (OpenAI), Gemini (Google) |
| Embeddings | Jina AI (768-dim vectors) |
| Doc Parsing | pdf-parse, mammoth, Google Vision |
| Streaming | Server-Sent Events (SSE) |

## Getting Started

```bash
# Clone
git clone https://github.com/manvendras1ngh/docuchat-ai.git
cd docuchat-ai

# Install
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in Supabase, Jina AI, and LLM provider keys

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Contact

**Manav Singh**
- Email: [hello@manavsingh.in](mailto:hello@manavsingh.in)
- Portfolio: [dev.manavsingh.in](https://dev.manavsingh.in)

---

Built with Next.js, Supabase, and multi-provider LLM support.
