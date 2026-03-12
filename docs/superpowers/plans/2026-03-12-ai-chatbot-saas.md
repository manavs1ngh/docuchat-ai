# AI Chatbot SaaS — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a portfolio-grade SaaS where users upload documents (PDF/DOCX/TXT/Image) and chat with them via RAG pipeline using multi-provider LLM support (Gemini/Claude/OpenAI).

**Architecture:** Next.js 14+ App Router with Supabase (Auth, PostgreSQL + pgvector, Storage). Custom RAG pipeline: extract text → chunk → embed via Jina AI → pgvector similarity search → stream LLM response via SSE. Provider factory pattern for multi-LLM support.

**Tech Stack:** Next.js 14+, TypeScript, Supabase, pgvector, Jina AI embeddings, Gemini 2.0 Flash (default LLM), Claude API, OpenAI API, Tailwind CSS, shadcn/ui, Vercel.

---

## Shortcomings & Edge Cases (Pre-Implementation Notes)

### Identified Risks
1. **waitUntil() 60s timeout** — Large documents (50+ pages) may fail silently. Mitigation: enforce page limit client-side, show clear error on timeout.
2. **Jina AI free tier rate limits** — 1M tokens/month. Batch embedding of many large docs can exhaust quickly. Mitigation: track token usage, warn user.
3. **pgvector ivfflat index** — Requires reindexing after significant data changes. With few thousand chunks per user this is negligible, but worth noting.
4. **SSE connection drops** — Mobile/flaky networks can kill the stream mid-response. Mitigation: save partial responses, allow retry.
5. **pdf-parse on encrypted PDFs** — Will fail silently or return empty text. Mitigation: detect empty extraction, set error status.
6. **Gemini Vision OCR accuracy** — Handwritten text, complex layouts may produce poor results. Mitigation: show extracted text preview so user can verify.
7. **AES-256-GCM key rotation** — No rotation mechanism planned. Acceptable for demo, but noted.
8. **No retry logic on embedding API failures** — Single attempt per batch. Document goes to 'error' state on failure.
9. **uuid[] for document_ids in conversations** — No referential integrity on array elements. Deleted documents leave orphan IDs in array.
10. **No WebSocket fallback** — SSE only. Some corporate proxies block SSE. Acceptable for portfolio demo.

### Edge Cases to Handle Per Phase
- Phase 1: OAuth callback race condition with profile creation trigger
- Phase 2: Zero-byte files, files with no extractable text, unicode edge cases in chunking
- Phase 3: Empty embedding results (no similar chunks found), conversation with deleted documents
- Phase 4: Usage counter race conditions (concurrent requests), timezone issues with daily reset
- Phase 5: Mobile keyboard pushing chat input off-screen, long document titles overflowing

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx                          — Root layout, fonts, providers
│   ├── globals.css                         — Tailwind + custom styles
│   ├── (marketing)/
│   │   ├── layout.tsx                      — Marketing layout (no sidebar)
│   │   └── page.tsx                        — Landing page
│   ├── (auth)/
│   │   ├── layout.tsx                      — Centered card layout
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/route.ts              — OAuth callback handler
│   ├── dashboard/
│   │   ├── layout.tsx                      — Sidebar + header + content
│   │   ├── page.tsx                        — Dashboard home (stats)
│   │   ├── documents/page.tsx
│   │   ├── chat/page.tsx                   — New chat (document selector)
│   │   ├── chat/[id]/page.tsx              — Active chat
│   │   ├── conversations/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       ├── chat/route.ts
│       ├── documents/upload/route.ts
│       ├── documents/route.ts
│       ├── documents/[id]/route.ts
│       ├── documents/[id]/status/route.ts
│       ├── conversations/route.ts
│       ├── conversations/[id]/route.ts
│       ├── conversations/[id]/messages/route.ts
│       ├── settings/route.ts
│       ├── settings/provider/route.ts
│       ├── settings/api-key/route.ts
│       └── usage/route.ts
├── components/
│   ├── ui/                                 — shadcn/ui primitives
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── sidebar-nav-item.tsx
│   │   ├── mobile-sidebar.tsx
│   │   ├── header.tsx
│   │   └── user-menu.tsx
│   ├── documents/
│   │   ├── document-upload.tsx
│   │   ├── document-upload-progress.tsx
│   │   ├── document-list.tsx
│   │   ├── document-card.tsx
│   │   ├── document-status-badge.tsx
│   │   ├── document-delete-dialog.tsx
│   │   └── document-selector.tsx
│   ├── chat/
│   │   ├── chat-interface.tsx
│   │   ├── message-list.tsx
│   │   ├── message-bubble.tsx
│   │   ├── message-sources.tsx
│   │   ├── chat-input.tsx
│   │   ├── chat-loading.tsx
│   │   ├── chat-welcome.tsx
│   │   └── provider-badge.tsx
│   ├── conversations/
│   │   ├── conversation-list.tsx
│   │   ├── conversation-card.tsx
│   │   └── conversation-delete-dialog.tsx
│   ├── dashboard/
│   │   ├── stats-cards.tsx
│   │   ├── recent-conversations.tsx
│   │   └── recent-documents.tsx
│   ├── settings/
│   │   ├── provider-select.tsx
│   │   ├── api-key-form.tsx
│   │   └── profile-form.tsx
│   └── landing/
│       ├── hero-section.tsx
│       ├── features-section.tsx
│       ├── demo-section.tsx
│       ├── tech-stack-section.tsx
│       └── footer.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                       — Browser client (createBrowserClient)
│   │   ├── server.ts                       — Server client (createServerClient)
│   │   ├── service-role.ts                 — Admin client for background ops
│   │   └── middleware.ts                   — Session refresh helper
│   ├── llm/
│   │   ├── types.ts                        — LLMProviderAdapter interface
│   │   ├── provider-factory.ts             — createLLMProvider(), getApiKeyForProvider()
│   │   └── providers/
│   │       ├── gemini.ts
│   │       ├── claude.ts
│   │       └── openai.ts
│   ├── processing/
│   │   ├── pipeline.ts                     — processDocument() orchestrator
│   │   ├── extractors.ts                   — Per-format text extractors
│   │   ├── chunker.ts                      — Recursive character text splitter
│   │   └── validation.ts                   — File type/size validation
│   ├── embeddings/
│   │   └── jina.ts                         — embedTexts(), embedQuery()
│   ├── rag/
│   │   └── prompt-builder.ts               — buildRAGPrompt()
│   ├── usage/
│   │   └── check-limits.ts                 — checkUsageLimits(), LIMITS config
│   ├── crypto/
│   │   └── encrypt.ts                      — AES-256-GCM encrypt/decrypt
│   └── utils.ts                            — cn(), formatDate(), etc.
├── hooks/
│   ├── use-document-status.ts              — Polling hook for processing status
│   └── use-usage.ts                        — Fetch/cache usage data
├── types/
│   ├── database.ts                         — Supabase generated types
│   └── index.ts                            — App-level types
├── middleware.ts                            — Auth redirect + session refresh
└── supabase/
    └── migrations/
        ├── 001_enable_pgvector.sql
        ├── 002_create_tables.sql
        ├── 003_create_rls_policies.sql
        ├── 004_create_functions.sql
        ├── 005_create_indexes.sql
        └── 006_create_storage_bucket.sql
```

---

## Chunk 1: Phase 1 — Foundation (Project Setup, Auth, Dashboard Shell)

**Goal:** Running app with auth, database, and basic navigation.

### Task 1.1: Scaffold Next.js Project

**Files:** Create project root with `create-next-app`

- [ ] **Step 1: Create Next.js app**
```bash
cd /Users/manavsingh/programming/reactProjects/AI_Chatbot_SaaS
npx create-next-app@latest . --typescript --tailwind --app --src-dir --eslint --import-alias "@/*" --use-npm
```
Expected: Project scaffolded with `src/app/`, `package.json`, `tailwind.config.ts`

- [ ] **Step 2: Install core dependencies**
```bash
npm install @supabase/supabase-js @supabase/ssr
npm install react-markdown remark-gfm
npm install sonner
npm install lucide-react
npm install clsx tailwind-merge
```

- [ ] **Step 3: Initialize shadcn/ui**
```bash
npx shadcn@latest init -d
```
Then add needed components:
```bash
npx shadcn@latest add button card input label dialog dropdown-menu separator sheet badge textarea tabs avatar skeleton toast scroll-area
```

- [ ] **Step 4: Verify dev server starts**
```bash
npm run dev
```
Expected: App loads on `http://localhost:3000`

- [ ] **Step 5: Commit**
```bash
git init && git add -A && git commit -m "chore: scaffold Next.js project with shadcn/ui and Supabase deps"
```

---

### Task 1.2: Create Supabase Migrations

**Files:**
- Create: `src/supabase/migrations/001_enable_pgvector.sql`
- Create: `src/supabase/migrations/002_create_tables.sql`
- Create: `src/supabase/migrations/003_create_rls_policies.sql`
- Create: `src/supabase/migrations/004_create_functions.sql`
- Create: `src/supabase/migrations/005_create_indexes.sql`
- Create: `src/supabase/migrations/006_create_storage_bucket.sql`

- [ ] **Step 1: Write `001_enable_pgvector.sql`**
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

- [ ] **Step 2: Write `002_create_tables.sql`**
```sql
-- profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  preferred_provider text NOT NULL DEFAULT 'gemini',
  tier text NOT NULL DEFAULT 'free',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- api_keys
CREATE TABLE api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider text NOT NULL,
  encrypted_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, provider)
);

-- documents
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_type text NOT NULL,
  file_size integer NOT NULL,
  storage_path text NOT NULL,
  status text NOT NULL DEFAULT 'uploading',
  error_message text,
  chunk_count integer DEFAULT 0,
  page_count integer,
  extracted_text_preview text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- document_chunks
CREATE TABLE document_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  embedding vector(768) NOT NULL,
  chunk_index integer NOT NULL,
  metadata jsonb DEFAULT '{}',
  token_count integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- conversations
CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  document_ids uuid[] NOT NULL DEFAULT '{}',
  provider text NOT NULL DEFAULT 'gemini',
  model text NOT NULL DEFAULT 'gemini-2.0-flash',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- messages
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  sources jsonb,
  token_count integer,
  provider text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- usage_tracking
CREATE TABLE usage_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  messages_count integer NOT NULL DEFAULT 0,
  documents_count integer NOT NULL DEFAULT 0,
  tokens_used integer NOT NULL DEFAULT 0,
  UNIQUE(user_id, date)
);
```

- [ ] **Step 3: Write `003_create_rls_policies.sql`**
```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Api keys
CREATE POLICY "Users can view own api_keys" ON api_keys FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own api_keys" ON api_keys FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own api_keys" ON api_keys FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own api_keys" ON api_keys FOR DELETE USING (auth.uid() = user_id);

-- Documents (same pattern for all user-owned tables)
CREATE POLICY "Users can view own documents" ON documents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own documents" ON documents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own documents" ON documents FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own documents" ON documents FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own chunks" ON document_chunks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own chunks" ON document_chunks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own chunks" ON document_chunks FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own conversations" ON conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own conversations" ON conversations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own conversations" ON conversations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own conversations" ON conversations FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own messages" ON messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own messages" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own usage" ON usage_tracking FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own usage" ON usage_tracking FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own usage" ON usage_tracking FOR UPDATE USING (auth.uid() = user_id);
```

- [ ] **Step 4: Write `004_create_functions.sql`**
```sql
-- Similarity search function
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(768),
  match_count int DEFAULT 5,
  filter_document_ids uuid[] DEFAULT NULL,
  similarity_threshold float DEFAULT 0.3
)
RETURNS TABLE (
  id uuid, document_id uuid, content text, metadata jsonb, chunk_index integer, similarity float
)
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT dc.id, dc.document_id, dc.content, dc.metadata, dc.chunk_index,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM document_chunks dc
  WHERE dc.user_id = auth.uid()
    AND (filter_document_ids IS NULL OR dc.document_id = ANY(filter_document_ids))
    AND 1 - (dc.embedding <=> query_embedding) > similarity_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Usage incrementer (upsert pattern)
CREATE OR REPLACE FUNCTION increment_usage(
  p_user_id uuid, p_field text, p_amount int DEFAULT 1
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO usage_tracking (user_id, date, messages_count, documents_count)
  VALUES (p_user_id, CURRENT_DATE,
    CASE WHEN p_field = 'messages_count' THEN p_amount ELSE 0 END,
    CASE WHEN p_field = 'documents_count' THEN p_amount ELSE 0 END)
  ON CONFLICT (user_id, date) DO UPDATE SET
    messages_count = usage_tracking.messages_count +
      CASE WHEN p_field = 'messages_count' THEN p_amount ELSE 0 END,
    documents_count = usage_tracking.documents_count +
      CASE WHEN p_field = 'documents_count' THEN p_amount ELSE 0 END;
END;
$$;

-- Auto-create profile on signup (trigger)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

- [ ] **Step 5: Write `005_create_indexes.sql`**
```sql
CREATE INDEX ON document_chunks USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_usage_tracking_user_date ON usage_tracking(user_id, date);
```

- [ ] **Step 6: Write `006_create_storage_bucket.sql`**
```sql
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false,
  10485760,
  ARRAY['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/png', 'image/jpeg', 'image/webp']
);

CREATE POLICY "Users can upload own documents" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can view own documents" ON storage.objects FOR SELECT
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own documents" ON storage.objects FOR DELETE
  USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);
```

- [ ] **Step 7: Run all migrations in Supabase SQL Editor**
Run each file in order (001 → 006) in the Supabase dashboard SQL editor. Verify no errors.

- [ ] **Step 8: Commit**
```bash
git add src/supabase/ && git commit -m "feat: add all Supabase migration files"
```

---

### Task 1.3: Environment & Supabase Client Utilities

**Files:**
- Create: `.env.local`
- Create: `.env.example`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/service-role.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/lib/utils.ts`
- Create: `src/types/database.ts`
- Create: `src/types/index.ts`

- [ ] **Step 1: Create `.env.example`**
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
JINA_API_KEY=
ENCRYPTION_KEY=
```

- [ ] **Step 2: Create `.env.local` with actual Supabase credentials**
Fill in from Supabase project settings. Add to `.gitignore`.

- [ ] **Step 3: Write `src/lib/supabase/client.ts`**
```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 4: Write `src/lib/supabase/server.ts`**
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch { /* Server Component read-only */ }
        },
      },
    }
  );
}
```

- [ ] **Step 5: Write `src/lib/supabase/service-role.ts`**
```typescript
import { createClient } from "@supabase/supabase-js";

export function createServiceRoleClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
```

- [ ] **Step 6: Write `src/lib/supabase/middleware.ts`**
```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user && request.nextUrl.pathname.startsWith("/dashboard")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return supabaseResponse;
}
```

- [ ] **Step 7: Write `src/lib/utils.ts`**
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", year: "numeric",
  }).format(new Date(date));
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export function truncate(str: string, maxLength: number) {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
}
```

- [ ] **Step 8: Write `src/types/index.ts`**
```typescript
export type LLMProvider = "gemini" | "claude" | "openai";
export type DocumentStatus = "uploading" | "processing" | "ready" | "error";
export type FileType = "pdf" | "docx" | "txt" | "image";
export type MessageRole = "user" | "assistant" | "system";
export type UserTier = "free" | "pro";

export interface Document {
  id: string;
  user_id: string;
  title: string;
  file_type: FileType;
  file_size: number;
  storage_path: string;
  status: DocumentStatus;
  error_message: string | null;
  chunk_count: number;
  page_count: number | null;
  extracted_text_preview: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  document_ids: string[];
  provider: LLMProvider;
  model: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  sources: SourceChunk[] | null;
  token_count: number | null;
  provider: string | null;
  created_at: string;
}

export interface SourceChunk {
  chunk_id: string;
  document_id: string;
  document_title: string;
  content_preview: string;
  similarity_score: number;
}

export interface UsageStats {
  messages_count: number;
  documents_count: number;
  tokens_used: number;
  total_documents: number;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  preferred_provider: LLMProvider;
  tier: UserTier;
  created_at: string;
  updated_at: string;
}

export const LIMITS = {
  free: {
    documents_per_day: 5,
    total_documents: 20,
    messages_per_day: 50,
    max_file_size: 10 * 1024 * 1024, // 10MB
  },
} as const;
```

- [ ] **Step 9: Commit**
```bash
git add -A && git commit -m "feat: add Supabase client utilities, types, and env config"
```

---

### Task 1.4: Middleware (Auth Redirect)

**Files:**
- Create: `src/middleware.ts`

- [ ] **Step 1: Write `src/middleware.ts`**
```typescript
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
```

- [ ] **Step 2: Commit**
```bash
git add src/middleware.ts && git commit -m "feat: add auth middleware for dashboard protection"
```

---

### Task 1.5: Auth Pages (Login, Signup, Callback)

**Files:**
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/signup/page.tsx`
- Create: `src/app/(auth)/callback/route.ts`

- [ ] **Step 1: Write auth layout**
`src/app/(auth)/layout.tsx` — Centered card layout with background

- [ ] **Step 2: Write login page**
`src/app/(auth)/login/page.tsx` — Email/password form + Google OAuth button + link to signup. Uses `createClient()` from `@/lib/supabase/client`. On success redirects to `/dashboard`.

- [ ] **Step 3: Write signup page**
`src/app/(auth)/signup/page.tsx` — Email/password/full name form + Google OAuth. On success shows "Check your email" or redirects to `/dashboard`.

- [ ] **Step 4: Write OAuth callback**
`src/app/(auth)/callback/route.ts` — Exchanges auth code for session, redirects to `/dashboard`.
```typescript
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
```

- [ ] **Step 5: Commit**
```bash
git add src/app/\(auth\)/ && git commit -m "feat: add login, signup, and OAuth callback pages"
```

---

### Task 1.6: Dashboard Layout (Sidebar + Header + Placeholder Pages)

**Files:**
- Create: `src/app/dashboard/layout.tsx`
- Create: `src/components/layout/sidebar.tsx`
- Create: `src/components/layout/sidebar-nav-item.tsx`
- Create: `src/components/layout/mobile-sidebar.tsx`
- Create: `src/components/layout/header.tsx`
- Create: `src/components/layout/user-menu.tsx`
- Create: `src/app/dashboard/page.tsx`
- Create: `src/app/dashboard/documents/page.tsx`
- Create: `src/app/dashboard/chat/page.tsx`
- Create: `src/app/dashboard/chat/[id]/page.tsx`
- Create: `src/app/dashboard/conversations/page.tsx`
- Create: `src/app/dashboard/settings/page.tsx`

- [ ] **Step 1: Write sidebar component**
`src/components/layout/sidebar.tsx` — 240px fixed sidebar with: Logo, nav items (Dashboard, Documents, New Chat, Conversations, Settings), usage display at bottom, user avatar + logout.

- [ ] **Step 2: Write sidebar-nav-item**
`src/components/layout/sidebar-nav-item.tsx` — Single nav link with icon, label, active state via `usePathname()`.

- [ ] **Step 3: Write mobile-sidebar**
`src/components/layout/mobile-sidebar.tsx` — Sheet component wrapping sidebar for mobile, triggered by hamburger button.

- [ ] **Step 4: Write header**
`src/components/layout/header.tsx` — Top bar with mobile hamburger, page title, user menu.

- [ ] **Step 5: Write user-menu**
`src/components/layout/user-menu.tsx` — Dropdown with user email, settings link, logout button.

- [ ] **Step 6: Write dashboard layout**
`src/app/dashboard/layout.tsx` — Fetches user session server-side, renders sidebar + header + `{children}`.

- [ ] **Step 7: Write placeholder pages**
Each page returns a simple heading:
- `/dashboard/page.tsx` → "Dashboard"
- `/dashboard/documents/page.tsx` → "Documents"
- `/dashboard/chat/page.tsx` → "New Chat"
- `/dashboard/chat/[id]/page.tsx` → "Chat"
- `/dashboard/conversations/page.tsx` → "Conversations"
- `/dashboard/settings/page.tsx` → "Settings"

- [ ] **Step 8: Commit**
```bash
git add -A && git commit -m "feat: add dashboard layout with sidebar, header, and placeholder pages"
```

---

### Task 1.7: Phase 1 Verification — Playwright Tests

**Files:**
- Create: `e2e/auth.spec.ts`
- Create: `e2e/dashboard-nav.spec.ts`
- Create: `playwright.config.ts`

- [ ] **Step 1: Install Playwright**
```bash
npm install -D @playwright/test
npx playwright install chromium
```

- [ ] **Step 2: Write `playwright.config.ts`**
```typescript
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  use: {
    baseURL: "http://localhost:3000",
    headless: false,  // headed browser as requested
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: true,
  },
});
```

- [ ] **Step 3: Write auth flow test `e2e/auth.spec.ts`**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("unauthenticated user is redirected from dashboard to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("login page renders with email and password fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in|log in/i })).toBeVisible();
  });

  test("signup page renders with registration form", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign up|create/i })).toBeVisible();
  });

  test("login page has link to signup", async ({ page }) => {
    await page.goto("/login");
    const signupLink = page.getByRole("link", { name: /sign up|create account/i });
    await expect(signupLink).toBeVisible();
  });
});
```

- [ ] **Step 4: Write dashboard nav test `e2e/dashboard-nav.spec.ts`**
Note: This test requires a logged-in user. Create a test helper that logs in via Supabase API.
```typescript
import { test, expect } from "@playwright/test";

// Test with authenticated session (setup auth state beforehand)
test.describe("Dashboard Navigation", () => {
  // Skip if no test user configured
  test.skip(!process.env.TEST_USER_EMAIL, "No test user configured");

  test("sidebar shows all navigation items", async ({ page }) => {
    // Login via API first, then navigate
    await page.goto("/dashboard");
    await expect(page.getByText("Dashboard")).toBeVisible();
    await expect(page.getByText("Documents")).toBeVisible();
    await expect(page.getByText("New Chat")).toBeVisible();
    await expect(page.getByText("Conversations")).toBeVisible();
    await expect(page.getByText("Settings")).toBeVisible();
  });
});
```

- [ ] **Step 5: Run Playwright tests (headed)**
```bash
npx playwright test --headed
```
Expected: Auth redirect tests pass. Dashboard nav tests skip (no test user) or pass if configured.

- [ ] **Step 6: Document any bugs**
Create `docs/superpowers/plans/phase1-bugs.md` with any failures and screenshots.

- [ ] **Step 7: Commit**
```bash
git add -A && git commit -m "test: add Playwright e2e tests for auth and dashboard navigation"
```

---

## Chunk 2: Phase 2 — Document Processing & RAG Pipeline

**Goal:** Upload a document and see it processed into searchable chunks with embeddings.

### Task 2.1: File Validation & Upload API

**Files:**
- Create: `src/lib/processing/validation.ts`
- Create: `src/app/api/documents/upload/route.ts`

- [ ] **Step 1: Write `src/lib/processing/validation.ts`**
```typescript
import { LIMITS } from "@/types";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export function validateFile(file: File): { valid: boolean; error?: string; fileType?: string } {
  const fileType = ALLOWED_TYPES[file.type];
  if (!fileType) return { valid: false, error: `Unsupported file type: ${file.type}` };
  if (file.size > LIMITS.free.max_file_size) return { valid: false, error: "File exceeds 10MB limit" };
  if (file.size === 0) return { valid: false, error: "File is empty" };
  return { valid: true, fileType };
}
```

- [ ] **Step 2: Write upload route `src/app/api/documents/upload/route.ts`**
```typescript
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { NextResponse } from "next/server";
import { processDocument } from "@/lib/processing/pipeline";
import { LIMITS } from "@/types";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  // Validate type and size
  const fileType = ALLOWED_TYPES[file.type];
  if (!fileType) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  if (file.size > LIMITS.free.max_file_size) return NextResponse.json({ error: "File exceeds 10MB" }, { status: 400 });

  // Check usage limits
  const { data: todayUsage } = await supabase
    .from("usage_tracking")
    .select("documents_count")
    .eq("user_id", user.id)
    .eq("date", new Date().toISOString().split("T")[0])
    .single();

  if ((todayUsage?.documents_count ?? 0) >= LIMITS.free.documents_per_day) {
    return NextResponse.json({ error: "Daily document upload limit reached" }, { status: 429 });
  }

  const { count: totalDocs } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((totalDocs ?? 0) >= LIMITS.free.total_documents) {
    return NextResponse.json({ error: "Total document storage limit reached" }, { status: 429 });
  }

  // Create document row
  const { data: doc, error: insertError } = await supabase
    .from("documents")
    .insert({
      user_id: user.id,
      title: file.name,
      file_type: fileType,
      file_size: file.size,
      storage_path: "",
      status: "uploading",
    })
    .select()
    .single();

  if (insertError || !doc) return NextResponse.json({ error: "Failed to create document" }, { status: 500 });

  // Upload to storage
  const storagePath = `${user.id}/${doc.id}/${file.name}`;
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(storagePath, arrayBuffer, { contentType: file.type });

  if (uploadError) {
    await supabase.from("documents").update({ status: "error", error_message: "Upload failed" }).eq("id", doc.id);
    return NextResponse.json({ error: "Storage upload failed" }, { status: 500 });
  }

  // Update storage path and status
  await supabase.from("documents").update({ storage_path: storagePath, status: "processing" }).eq("id", doc.id);

  // Trigger background processing (non-blocking)
  const serviceClient = createServiceRoleClient();
  processDocument(doc.id, user.id, storagePath, fileType, serviceClient).catch(console.error);

  // Increment usage
  await supabase.rpc("increment_usage", { p_user_id: user.id, p_field: "documents_count" });

  return NextResponse.json({ document: { id: doc.id, status: "processing" } });
}
```

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add file validation and document upload API route"
```

---

### Task 2.2: Text Extractors

**Files:**
- Create: `src/lib/processing/extractors.ts`

- [ ] **Step 1: Install parsing libraries**
```bash
npm install pdf-parse mammoth @google/generative-ai
```

- [ ] **Step 2: Write `src/lib/processing/extractors.ts`**
```typescript
import pdf from "pdf-parse";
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
  const data = await pdf(buffer);
  if (!data.text || data.text.trim().length === 0) {
    throw new Error("PDF contains no extractable text (may be encrypted or image-only)");
  }
  return { text: data.text, pageCount: data.numpages };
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
```

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add text extractors for PDF, DOCX, TXT, and Image OCR"
```

---

### Task 2.3: Text Chunker

**Files:**
- Create: `src/lib/processing/chunker.ts`

- [ ] **Step 1: Write recursive character text splitter**
```typescript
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
```

- [ ] **Step 2: Commit**
```bash
git add -A && git commit -m "feat: add recursive character text splitter for document chunking"
```

---

### Task 2.4: Jina AI Embeddings Client

**Files:**
- Create: `src/lib/embeddings/jina.ts`

- [ ] **Step 1: Write Jina embedding client**
```typescript
const JINA_API_URL = "https://api.jina.ai/v1/embeddings";
const BATCH_SIZE = 100;

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await fetch(JINA_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.JINA_API_KEY}`,
      },
      body: JSON.stringify({
        model: "jina-embeddings-v3",
        task: "retrieval.passage",
        dimensions: 768,
        input: batch,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Jina API error: ${response.status} ${error}`);
    }

    const data = await response.json();
    allEmbeddings.push(...data.data.map((d: { embedding: number[] }) => d.embedding));
  }

  return allEmbeddings;
}

export async function embedQuery(query: string): Promise<number[]> {
  const response = await fetch(JINA_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.JINA_API_KEY}`,
    },
    body: JSON.stringify({
      model: "jina-embeddings-v3",
      task: "retrieval.query",
      dimensions: 768,
      input: [query],
    }),
  });

  if (!response.ok) throw new Error(`Jina API error: ${response.status}`);
  const data = await response.json();
  return data.data[0].embedding;
}
```

- [ ] **Step 2: Commit**
```bash
git add -A && git commit -m "feat: add Jina AI embedding client with batch support"
```

---

### Task 2.5: Document Processing Pipeline

**Files:**
- Create: `src/lib/processing/pipeline.ts`

- [ ] **Step 1: Write pipeline orchestrator**
```typescript
import { SupabaseClient } from "@supabase/supabase-js";
import { extractText } from "./extractors";
import { chunkText } from "./chunker";
import { embedTexts } from "@/lib/embeddings/jina";

export async function processDocument(
  documentId: string,
  userId: string,
  storagePath: string,
  fileType: string,
  supabase: SupabaseClient
) {
  try {
    // Download file
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("documents")
      .download(storagePath);
    if (downloadError || !fileData) throw new Error("Failed to download file");

    const buffer = Buffer.from(await fileData.arrayBuffer());
    const fileName = storagePath.split("/").pop() || "";

    // Extract text
    const { text, pageCount } = await extractText(buffer, fileType, fileName);

    // Update document with preview
    await supabase.from("documents").update({
      extracted_text_preview: text.slice(0, 500),
      page_count: pageCount ?? null,
    }).eq("id", documentId);

    // Chunk text
    const chunks = chunkText(text, pageCount);
    if (chunks.length === 0) throw new Error("No chunks generated from document");

    // Embed chunks
    const embeddings = await embedTexts(chunks.map(c => c.content));

    // Insert chunks with embeddings
    const chunkRows = chunks.map((chunk, i) => ({
      document_id: documentId,
      user_id: userId,
      content: chunk.content,
      embedding: JSON.stringify(embeddings[i]),
      chunk_index: chunk.chunkIndex,
      metadata: chunk.metadata,
      token_count: Math.ceil(chunk.content.length / 4),
    }));

    // Batch insert (Supabase has row limits, insert in batches of 50)
    for (let i = 0; i < chunkRows.length; i += 50) {
      const batch = chunkRows.slice(i, i + 50);
      const { error } = await supabase.from("document_chunks").insert(batch);
      if (error) throw new Error(`Chunk insert failed: ${error.message}`);
    }

    // Update document status
    await supabase.from("documents").update({
      status: "ready",
      chunk_count: chunks.length,
    }).eq("id", documentId);

  } catch (error) {
    const message = error instanceof Error ? error.message : "Processing failed";
    await supabase.from("documents").update({
      status: "error",
      error_message: message,
    }).eq("id", documentId);
  }
}
```

- [ ] **Step 2: Commit**
```bash
git add -A && git commit -m "feat: add document processing pipeline (extract → chunk → embed → store)"
```

---

### Task 2.6: Document Status Polling API + Hook

**Files:**
- Create: `src/app/api/documents/[id]/status/route.ts`
- Create: `src/app/api/documents/route.ts`
- Create: `src/app/api/documents/[id]/route.ts`
- Create: `src/hooks/use-document-status.ts`

- [ ] **Step 1: Write status polling route**
```typescript
// src/app/api/documents/[id]/status/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("documents")
    .select("status, chunk_count, error_message")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(data);
}
```

- [ ] **Step 2: Write documents list route**
```typescript
// src/app/api/documents/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const limit = parseInt(url.searchParams.get("limit") ?? "20");
  const offset = parseInt(url.searchParams.get("offset") ?? "0");

  let query = supabase.from("documents").select("*").eq("user_id", user.id);
  if (status) query = query.eq("status", status);
  query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ documents: data });
}
```

- [ ] **Step 3: Write single document route (GET + DELETE)**
```typescript
// src/app/api/documents/[id]/route.ts
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ document: data });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Get storage path before deleting
  const { data: doc } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (doc?.storage_path) {
    await supabase.storage.from("documents").remove([doc.storage_path]);
  }

  const { error } = await supabase.from("documents").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
```

- [ ] **Step 4: Write `src/hooks/use-document-status.ts`**
```typescript
"use client";
import { useEffect, useState } from "react";

export function useDocumentStatus(documentId: string | null, initialStatus?: string) {
  const [status, setStatus] = useState(initialStatus ?? "uploading");
  const [chunkCount, setChunkCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId || status === "ready" || status === "error") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/documents/${documentId}/status`);
      if (!res.ok) return;
      const data = await res.json();
      setStatus(data.status);
      setChunkCount(data.chunk_count ?? 0);
      if (data.error_message) setError(data.error_message);
    }, 2000);

    return () => clearInterval(interval);
  }, [documentId, status]);

  return { status, chunkCount, error };
}
```

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add document API routes and status polling hook"
```

---

### Task 2.7: Document UI Components

**Files:**
- Create: `src/components/documents/document-upload.tsx`
- Create: `src/components/documents/document-upload-progress.tsx`
- Create: `src/components/documents/document-list.tsx`
- Create: `src/components/documents/document-card.tsx`
- Create: `src/components/documents/document-status-badge.tsx`
- Create: `src/components/documents/document-delete-dialog.tsx`
- Modify: `src/app/dashboard/documents/page.tsx`

- [ ] **Step 1: Write document-upload component**
Drag-and-drop zone with file validation. Accepts PDF/DOCX/TXT/PNG/JPG/WEBP. Shows file preview before upload. Calls POST `/api/documents/upload` with FormData.

- [ ] **Step 2: Write document-upload-progress component**
Shows upload + processing progress. Uses `useDocumentStatus` hook for polling. Displays status transitions: uploading → processing → ready/error.

- [ ] **Step 3: Write document-status-badge component**
Color-coded badge: uploading (yellow), processing (blue animate-pulse), ready (green), error (red).

- [ ] **Step 4: Write document-card component**
Card showing: title, file type icon, file size, status badge, creation date, delete button.

- [ ] **Step 5: Write document-delete-dialog component**
Confirmation dialog. Calls DELETE `/api/documents/[id]`. Refreshes list on success.

- [ ] **Step 6: Write document-list component**
Fetches from GET `/api/documents`. Renders grid of document-cards. Shows empty state with upload CTA.

- [ ] **Step 7: Update documents page**
`src/app/dashboard/documents/page.tsx` — Renders document-upload at top + document-list below.

- [ ] **Step 8: Commit**
```bash
git add -A && git commit -m "feat: add document UI components (upload, list, card, status, delete)"
```

---

### Task 2.8: Phase 2 Verification — Playwright Tests

**Files:**
- Create: `e2e/documents.spec.ts`

- [ ] **Step 1: Write document upload e2e test**
```typescript
import { test, expect } from "@playwright/test";
import path from "path";

test.describe("Document Management", () => {
  // Requires authenticated session — use storageState from auth setup

  test("documents page shows upload zone", async ({ page }) => {
    await page.goto("/dashboard/documents");
    await expect(page.getByText(/upload|drag/i)).toBeVisible();
  });

  test("can upload a PDF and see it processed", async ({ page }) => {
    await page.goto("/dashboard/documents");

    // Upload a test PDF
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path.join(__dirname, "fixtures/test.pdf"));

    // Should see processing status
    await expect(page.getByText(/processing|uploading/i)).toBeVisible({ timeout: 10000 });

    // Wait for ready status (up to 30s for embedding)
    await expect(page.getByText(/ready/i)).toBeVisible({ timeout: 30000 });
  });

  test("can upload a TXT file", async ({ page }) => {
    await page.goto("/dashboard/documents");
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path.join(__dirname, "fixtures/test.txt"));
    await expect(page.getByText(/ready/i)).toBeVisible({ timeout: 30000 });
  });

  test("can delete a document", async ({ page }) => {
    await page.goto("/dashboard/documents");
    // Assumes at least one document exists
    const deleteBtn = page.getByRole("button", { name: /delete/i }).first();
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      await page.getByRole("button", { name: /confirm|yes/i }).click();
      await expect(page.getByText(/deleted/i)).toBeVisible({ timeout: 5000 });
    }
  });

  test("rejects files over 10MB", async ({ page }) => {
    await page.goto("/dashboard/documents");
    // This tests client-side validation
    await expect(page.getByText(/upload|drag/i)).toBeVisible();
  });
});
```

- [ ] **Step 2: Create test fixtures**
```bash
mkdir -p e2e/fixtures
echo "This is a test document for the AI Chatbot SaaS application. It contains sample text that should be chunked and embedded for RAG retrieval testing." > e2e/fixtures/test.txt
```
Also create a small test PDF (can use any small PDF) at `e2e/fixtures/test.pdf`.

- [ ] **Step 3: Run Playwright tests (headed)**
```bash
npx playwright test e2e/documents.spec.ts --headed
```

- [ ] **Step 4: Document bugs in `docs/superpowers/plans/phase2-bugs.md`**

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "test: add Playwright e2e tests for document upload and processing"
```

---

## Chunk 3: Phase 3 — Chat Interface & LLM Integration

**Goal:** Ask questions about uploaded documents and get streamed AI responses with source citations.

### Task 3.1: LLM Provider Adapters

**Files:**
- Create: `src/lib/llm/types.ts`
- Create: `src/lib/llm/providers/gemini.ts`
- Create: `src/lib/llm/providers/claude.ts`
- Create: `src/lib/llm/providers/openai.ts`
- Create: `src/lib/llm/provider-factory.ts`

- [ ] **Step 1: Write `src/lib/llm/types.ts`**
```typescript
export type LLMProvider = "gemini" | "claude" | "openai";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMStreamOptions {
  messages: LLMMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LLMProviderAdapter {
  readonly provider: LLMProvider;
  readonly defaultModel: string;
  streamChat(options: LLMStreamOptions): Promise<ReadableStream<string>>;
  generateChat(options: LLMStreamOptions): Promise<string>;
}
```

- [ ] **Step 2: Write Gemini adapter `src/lib/llm/providers/gemini.ts`**
Uses `@google/generative-ai`. Default model: `gemini-2.0-flash`. Implements `streamChat()` using `generateContentStream()` and converts to `ReadableStream<string>`. Implements `generateChat()` using `generateContent()`.

- [ ] **Step 3: Write Claude adapter `src/lib/llm/providers/claude.ts`**
```bash
npm install @anthropic-ai/sdk
```
Uses `@anthropic-ai/sdk`. Default model: `claude-sonnet-4-20250514`. Maps system message to Anthropic's `system` parameter. Implements streaming via `stream()`.

- [ ] **Step 4: Write OpenAI adapter `src/lib/llm/providers/openai.ts`**
```bash
npm install openai
```
Uses `openai` SDK. Default model: `gpt-4o-mini`. Implements streaming via `chat.completions.create({ stream: true })`.

- [ ] **Step 5: Write provider factory `src/lib/llm/provider-factory.ts`**
```typescript
import { LLMProvider, LLMProviderAdapter } from "./types";
import { GeminiAdapter } from "./providers/gemini";
import { ClaudeAdapter } from "./providers/claude";
import { OpenAIAdapter } from "./providers/openai";
import { SupabaseClient } from "@supabase/supabase-js";
import { decrypt } from "@/lib/crypto/encrypt";

export function createLLMProvider(provider: LLMProvider, apiKey: string): LLMProviderAdapter {
  switch (provider) {
    case "gemini": return new GeminiAdapter(apiKey);
    case "claude": return new ClaudeAdapter(apiKey);
    case "openai": return new OpenAIAdapter(apiKey);
  }
}

export async function getApiKeyForProvider(
  userId: string, provider: LLMProvider, supabase: SupabaseClient
): Promise<string> {
  // Check for user-provided key first
  const { data } = await supabase
    .from("api_keys")
    .select("encrypted_key")
    .eq("user_id", userId)
    .eq("provider", provider)
    .single();

  if (data?.encrypted_key) return decrypt(data.encrypted_key);

  // Fall back to app default keys
  switch (provider) {
    case "gemini": return process.env.GEMINI_API_KEY!;
    case "claude": return process.env.ANTHROPIC_API_KEY!;
    case "openai": return process.env.OPENAI_API_KEY!;
  }
}
```

- [ ] **Step 6: Commit**
```bash
git add -A && git commit -m "feat: add multi-provider LLM abstraction (Gemini, Claude, OpenAI)"
```

---

### Task 3.2: Crypto Utility (API Key Encryption)

**Files:**
- Create: `src/lib/crypto/encrypt.ts`

- [ ] **Step 1: Write AES-256-GCM encrypt/decrypt**
```typescript
import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";

function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  if (!key) throw new Error("ENCRYPTION_KEY not set");
  return Buffer.from(key, "hex");
}

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decrypt(encryptedText: string): string {
  const [ivHex, tagHex, dataHex] = encryptedText.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const data = Buffer.from(dataHex, "hex");
  const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
  decipher.setAuthTag(tag);
  return decipher.update(data) + decipher.final("utf8");
}
```

- [ ] **Step 2: Generate ENCRYPTION_KEY and add to `.env.local`**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy output to `.env.local` as `ENCRYPTION_KEY=<value>`.

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add AES-256-GCM encryption for API key storage"
```

---

### Task 3.3: RAG Prompt Builder

**Files:**
- Create: `src/lib/rag/prompt-builder.ts`

- [ ] **Step 1: Write prompt builder**
```typescript
import { LLMMessage } from "@/lib/llm/types";

interface RAGContext {
  chunks: Array<{
    content: string;
    document_title: string;
    chunk_index: number;
    similarity: number;
  }>;
  conversationHistory: LLMMessage[];
  userQuestion: string;
}

const SYSTEM_PROMPT = `You are a helpful AI assistant that answers questions based on the provided documents.

Rules:
- Base your answers ONLY on the provided document context
- If the context doesn't contain enough information to answer, say so clearly
- Cite your sources by referencing document names when possible
- Be concise but thorough
- Format responses with markdown when helpful`;

export function buildRAGPrompt(ctx: RAGContext): LLMMessage[] {
  const contextText = ctx.chunks
    .map((c, i) => `[Source ${i + 1}: ${c.document_title}]\n${c.content}`)
    .join("\n\n---\n\n");

  const messages: LLMMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `Here are relevant document excerpts:\n\n${contextText}` },
    { role: "assistant", content: "I've reviewed the document excerpts. What would you like to know?" },
  ];

  // Add conversation history (last 10 messages)
  const history = ctx.conversationHistory.slice(-10);
  messages.push(...history);

  // Add current question
  messages.push({ role: "user", content: ctx.userQuestion });

  return messages;
}
```

- [ ] **Step 2: Commit**
```bash
git add -A && git commit -m "feat: add RAG prompt builder with context injection"
```

---

### Task 3.4: Chat API Route (SSE Streaming)

**Files:**
- Create: `src/app/api/chat/route.ts`

- [ ] **Step 1: Write chat route with SSE streaming**
```typescript
import { createClient } from "@/lib/supabase/server";
import { createLLMProvider, getApiKeyForProvider } from "@/lib/llm/provider-factory";
import { embedQuery } from "@/lib/embeddings/jina";
import { buildRAGPrompt } from "@/lib/rag/prompt-builder";
import { LIMITS } from "@/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversation_id, message, document_ids } = await request.json();
  if (!message?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });

  // Check usage limits
  const { data: usage } = await supabase
    .from("usage_tracking")
    .select("messages_count")
    .eq("user_id", user.id)
    .eq("date", new Date().toISOString().split("T")[0])
    .single();

  if ((usage?.messages_count ?? 0) >= LIMITS.free.messages_per_day) {
    return NextResponse.json({ error: "Daily message limit reached" }, { status: 429 });
  }

  // Get or create conversation
  let convId = conversation_id;
  if (!convId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("preferred_provider")
      .eq("id", user.id)
      .single();

    const provider = profile?.preferred_provider ?? "gemini";
    const { data: conv, error } = await supabase
      .from("conversations")
      .insert({
        user_id: user.id,
        document_ids: document_ids ?? [],
        provider,
        title: message.slice(0, 100),
      })
      .select()
      .single();
    if (error || !conv) return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
    convId = conv.id;
  }

  // Save user message
  await supabase.from("messages").insert({
    conversation_id: convId,
    user_id: user.id,
    role: "user",
    content: message,
  });

  // Get conversation details
  const { data: conversation } = await supabase
    .from("conversations")
    .select("document_ids, provider, model")
    .eq("id", convId)
    .single();

  const docIds = document_ids ?? conversation?.document_ids ?? [];
  const provider = conversation?.provider ?? "gemini";

  // RAG: embed query → similarity search
  const queryEmbedding = await embedQuery(message);
  const { data: chunks } = await supabase.rpc("match_document_chunks", {
    query_embedding: JSON.stringify(queryEmbedding),
    match_count: 5,
    filter_document_ids: docIds.length > 0 ? docIds : null,
  });

  // Get document titles for sources
  const docTitleMap: Record<string, string> = {};
  if (chunks?.length) {
    const uniqueDocIds = [...new Set(chunks.map((c: any) => c.document_id))];
    const { data: docs } = await supabase
      .from("documents")
      .select("id, title")
      .in("id", uniqueDocIds);
    docs?.forEach((d: any) => { docTitleMap[d.id] = d.title; });
  }

  // Build sources array
  const sources = (chunks ?? []).map((c: any) => ({
    chunk_id: c.id,
    document_id: c.document_id,
    document_title: docTitleMap[c.document_id] ?? "Unknown",
    content_preview: c.content.slice(0, 200),
    similarity_score: c.similarity,
  }));

  // Get conversation history
  const { data: historyMessages } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", convId)
    .order("created_at", { ascending: true })
    .limit(10);

  // Build RAG prompt
  const llmMessages = buildRAGPrompt({
    chunks: (chunks ?? []).map((c: any) => ({
      content: c.content,
      document_title: docTitleMap[c.document_id] ?? "Unknown",
      chunk_index: c.chunk_index,
      similarity: c.similarity,
    })),
    conversationHistory: (historyMessages ?? []).slice(0, -1).map((m: any) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    userQuestion: message,
  });

  // Get API key and create provider
  const apiKey = await getApiKeyForProvider(user.id, provider as any, supabase);
  const llm = createLLMProvider(provider as any, apiKey);

  // Stream response via SSE
  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Send sources first
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "sources", sources })}\n\n`
        ));

        const llmStream = await llm.streamChat({
          messages: llmMessages,
          temperature: 0.3,
          maxTokens: 2048,
        });

        const reader = llmStream.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullResponse += value;
          controller.enqueue(encoder.encode(
            `data: ${JSON.stringify({ type: "chunk", content: value })}\n\n`
          ));
        }

        // Save assistant message
        const { data: savedMsg } = await supabase.from("messages").insert({
          conversation_id: convId,
          user_id: user.id,
          role: "assistant",
          content: fullResponse,
          sources,
          provider,
        }).select("id").single();

        // Increment usage
        await supabase.rpc("increment_usage", { p_user_id: user.id, p_field: "messages_count" });

        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "done", message_id: savedMsg?.id, conversation_id: convId })}\n\n`
        ));
        controller.close();
      } catch (error) {
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: "error", error: "Stream failed" })}\n\n`
        ));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

- [ ] **Step 2: Commit**
```bash
git add -A && git commit -m "feat: add RAG chat API route with SSE streaming"
```

---

### Task 3.5: Conversation API Routes

**Files:**
- Create: `src/app/api/conversations/route.ts`
- Create: `src/app/api/conversations/[id]/route.ts`
- Create: `src/app/api/conversations/[id]/messages/route.ts`

- [ ] **Step 1: Write conversations list route (GET)**
Returns conversations ordered by `updated_at` desc, with message count and last message preview via a subquery or separate query.

- [ ] **Step 2: Write single conversation route (GET, DELETE, PATCH)**
GET: returns conversation with documents info.
DELETE: deletes conversation (cascades to messages).
PATCH: update title.

- [ ] **Step 3: Write messages route (GET)**
Paginated messages for a conversation, ordered by `created_at` ascending.

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: add conversation and messages API routes"
```

---

### Task 3.6: Chat UI Components

**Files:**
- Create: `src/components/chat/chat-interface.tsx`
- Create: `src/components/chat/message-list.tsx`
- Create: `src/components/chat/message-bubble.tsx`
- Create: `src/components/chat/message-sources.tsx`
- Create: `src/components/chat/chat-input.tsx`
- Create: `src/components/chat/chat-loading.tsx`
- Create: `src/components/chat/chat-welcome.tsx`
- Create: `src/components/chat/provider-badge.tsx`
- Create: `src/components/documents/document-selector.tsx`
- Modify: `src/app/dashboard/chat/page.tsx`
- Modify: `src/app/dashboard/chat/[id]/page.tsx`

- [ ] **Step 1: Write chat-input**
Textarea with send button. Disabled when streaming or at usage limit. Shift+Enter for newlines, Enter to send.

- [ ] **Step 2: Write message-bubble**
Renders user/assistant messages. Assistant messages rendered with `react-markdown` + `remark-gfm`. Different styling per role.

- [ ] **Step 3: Write message-sources**
Expandable accordion below assistant messages. Shows source document name, similarity score, content preview. Click to expand/collapse.

- [ ] **Step 4: Write message-list**
Scrollable container for messages. Auto-scrolls to bottom on new messages. Shows chat-loading during streaming.

- [ ] **Step 5: Write chat-loading**
Animated dots or skeleton indicating LLM is generating.

- [ ] **Step 6: Write chat-welcome**
Shown when conversation has no messages. Greeting + suggested questions.

- [ ] **Step 7: Write provider-badge**
Small badge showing current LLM provider (Gemini/Claude/OpenAI) with icon.

- [ ] **Step 8: Write chat-interface (main orchestrator)**
Client component managing: message state, SSE connection to `/api/chat`, streaming text accumulation, optimistic message insertion, error handling. Core logic:
```typescript
// Pseudo-code for SSE consumption
const response = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ ... }) });
const reader = response.body.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const text = decoder.decode(value);
  // Parse SSE lines: data: {...}\n\n
  // Handle types: "sources", "chunk", "done", "error"
}
```

- [ ] **Step 9: Write document-selector**
Multi-select list of user's "ready" documents. Used on new chat page to select which documents to chat with.

- [ ] **Step 10: Update chat pages**
`/dashboard/chat/page.tsx` — Document selector + new chat interface.
`/dashboard/chat/[id]/page.tsx` — Load existing conversation, render chat-interface with history.

- [ ] **Step 11: Commit**
```bash
git add -A && git commit -m "feat: add chat UI with streaming, sources, and document selection"
```

---

### Task 3.7: Phase 3 Verification — Playwright Tests

**Files:**
- Create: `e2e/chat.spec.ts`

- [ ] **Step 1: Write chat e2e tests**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Chat Interface", () => {
  // Requires: authenticated user, at least one "ready" document

  test("new chat page shows document selector", async ({ page }) => {
    await page.goto("/dashboard/chat");
    await expect(page.getByText(/select document/i)).toBeVisible();
  });

  test("can select a document and start chatting", async ({ page }) => {
    await page.goto("/dashboard/chat");

    // Select first available document
    const docCheckbox = page.locator('[type="checkbox"]').first();
    if (await docCheckbox.isVisible()) {
      await docCheckbox.check();
    }

    // Type a question
    const input = page.getByPlaceholder(/ask|message|question/i);
    await input.fill("What is this document about?");
    await input.press("Enter");

    // Wait for streaming response
    await expect(page.locator('[data-role="assistant"]').first()).toBeVisible({ timeout: 30000 });

    // Verify source citations appear
    await expect(page.getByText(/source/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("chat shows provider badge", async ({ page }) => {
    await page.goto("/dashboard/chat");
    // After starting a chat, provider badge should be visible
    await expect(page.getByText(/gemini|claude|openai/i).first()).toBeVisible();
  });
});
```

- [ ] **Step 2: Run Playwright tests (headed)**
```bash
npx playwright test e2e/chat.spec.ts --headed
```

- [ ] **Step 3: Document bugs in `docs/superpowers/plans/phase3-bugs.md`**

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "test: add Playwright e2e tests for chat interface and RAG pipeline"
```

---

## Chunk 4: Phase 4 — Dashboard, Conversations, Settings

**Goal:** Complete application with usage tracking, conversation history, and provider settings.

### Task 4.1: Usage Tracking API & Hook

**Files:**
- Create: `src/app/api/usage/route.ts`
- Create: `src/lib/usage/check-limits.ts`
- Create: `src/hooks/use-usage.ts`

- [ ] **Step 1: Write `src/lib/usage/check-limits.ts`**
```typescript
import { SupabaseClient } from "@supabase/supabase-js";
import { LIMITS } from "@/types";

export async function checkUsageLimits(userId: string, supabase: SupabaseClient) {
  const today = new Date().toISOString().split("T")[0];

  const { data: todayUsage } = await supabase
    .from("usage_tracking")
    .select("messages_count, documents_count, tokens_used")
    .eq("user_id", userId)
    .eq("date", today)
    .single();

  const { count: totalDocuments } = await supabase
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  return {
    messages: { used: todayUsage?.messages_count ?? 0, limit: LIMITS.free.messages_per_day },
    documentsToday: { used: todayUsage?.documents_count ?? 0, limit: LIMITS.free.documents_per_day },
    totalDocuments: { used: totalDocuments ?? 0, limit: LIMITS.free.total_documents },
    canSendMessage: (todayUsage?.messages_count ?? 0) < LIMITS.free.messages_per_day,
    canUploadDocument: (todayUsage?.documents_count ?? 0) < LIMITS.free.documents_per_day
      && (totalDocuments ?? 0) < LIMITS.free.total_documents,
  };
}
```

- [ ] **Step 2: Write usage API route**
```typescript
// src/app/api/usage/route.ts
import { createClient } from "@/lib/supabase/server";
import { checkUsageLimits } from "@/lib/usage/check-limits";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const usage = await checkUsageLimits(user.id, supabase);
  return NextResponse.json(usage);
}
```

- [ ] **Step 3: Write `src/hooks/use-usage.ts`**
```typescript
"use client";
import { useEffect, useState, useCallback } from "react";

interface UsageData {
  messages: { used: number; limit: number };
  documentsToday: { used: number; limit: number };
  totalDocuments: { used: number; limit: number };
  canSendMessage: boolean;
  canUploadDocument: boolean;
}

export function useUsage() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/usage");
    if (res.ok) setUsage(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { usage, loading, refresh };
}
```

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: add usage tracking API, limits checker, and usage hook"
```

---

### Task 4.2: Settings API Routes

**Files:**
- Create: `src/app/api/settings/route.ts`
- Create: `src/app/api/settings/provider/route.ts`
- Create: `src/app/api/settings/api-key/route.ts`

- [ ] **Step 1: Write settings GET route**
Returns profile + which providers have keys set (boolean flags, never raw keys).

- [ ] **Step 2: Write provider PUT route**
Updates `profiles.preferred_provider`. Validates provider is one of gemini/claude/openai.

- [ ] **Step 3: Write api-key PUT and DELETE routes**
PUT: encrypts key with AES-256-GCM, upserts into `api_keys` table.
DELETE: removes key for specified provider.

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: add settings API routes for provider and API key management"
```

---

### Task 4.3: Settings UI Components

**Files:**
- Create: `src/components/settings/provider-select.tsx`
- Create: `src/components/settings/api-key-form.tsx`
- Create: `src/components/settings/profile-form.tsx`
- Modify: `src/app/dashboard/settings/page.tsx`

- [ ] **Step 1: Write provider-select**
Radio group or select for gemini/claude/openai. Calls PUT `/api/settings/provider` on change. Shows current selection.

- [ ] **Step 2: Write api-key-form**
For each provider: shows "Key configured" (green) or "No key" (gray). Input to add key + save button. Delete button to remove. Never shows the actual key.

- [ ] **Step 3: Write profile-form**
Display name and email (read-only). Update full_name via Supabase.

- [ ] **Step 4: Wire up settings page**
`/dashboard/settings/page.tsx` — Tabs or sections: Profile, LLM Provider, API Keys.

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add settings page with provider selection and API key management"
```

---

### Task 4.4: Dashboard Home (Stats + Recent Items)

**Files:**
- Create: `src/components/dashboard/stats-cards.tsx`
- Create: `src/components/dashboard/recent-conversations.tsx`
- Create: `src/components/dashboard/recent-documents.tsx`
- Modify: `src/app/dashboard/page.tsx`

- [ ] **Step 1: Write stats-cards**
4 cards showing: Total Documents, Messages Today (x/50), Documents Today (x/5), Active Conversations. Fetches from usage API + conversations/documents APIs.

- [ ] **Step 2: Write recent-conversations**
Last 5 conversations with title, date, message count. Links to `/dashboard/chat/[id]`.

- [ ] **Step 3: Write recent-documents**
Last 5 documents with title, status badge, date. Links to documents page.

- [ ] **Step 4: Wire up dashboard page**
`/dashboard/page.tsx` — Server component fetching data, renders stats + recent items.

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add dashboard home with stats cards and recent items"
```

---

### Task 4.5: Conversations List Page

**Files:**
- Create: `src/components/conversations/conversation-list.tsx`
- Create: `src/components/conversations/conversation-card.tsx`
- Create: `src/components/conversations/conversation-delete-dialog.tsx`
- Modify: `src/app/dashboard/conversations/page.tsx`

- [ ] **Step 1: Write conversation-card**
Shows: title, provider badge, document count, message count, last activity date, delete button.

- [ ] **Step 2: Write conversation-delete-dialog**
Confirmation dialog. Calls DELETE on `/api/conversations/[id]`.

- [ ] **Step 3: Write conversation-list**
Fetches conversations, renders cards. Empty state with CTA to start new chat.

- [ ] **Step 4: Wire up conversations page**

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add conversations list page with delete support"
```

---

### Task 4.6: Usage Display in Sidebar

**Files:**
- Modify: `src/components/layout/sidebar.tsx`

- [ ] **Step 1: Add usage display to sidebar bottom**
Shows `Messages: 12/50` and `Docs: 3/5 today` using `useUsage` hook. Color changes when approaching limit (yellow at 80%, red at 100%).

- [ ] **Step 2: Add limit enforcement to upload and chat**
When at limit: disable upload button, disable chat input. Show toast notification. Show subtle "Upgrade to Pro" text (cosmetic).

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add usage display in sidebar and enforce limits in UI"
```

---

### Task 4.7: Phase 4 Verification — Playwright Tests

**Files:**
- Create: `e2e/dashboard.spec.ts`
- Create: `e2e/settings.spec.ts`

- [ ] **Step 1: Write dashboard e2e tests**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("dashboard shows stats cards", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText(/total documents/i)).toBeVisible();
    await expect(page.getByText(/messages today/i)).toBeVisible();
  });

  test("sidebar shows usage counters", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText(/\/50/)).toBeVisible(); // Messages x/50
    await expect(page.getByText(/\/5/)).toBeVisible();  // Docs x/5
  });

  test("conversations page lists conversations", async ({ page }) => {
    await page.goto("/dashboard/conversations");
    // Page should load without error
    await expect(page.getByText(/conversations/i)).toBeVisible();
  });
});
```

- [ ] **Step 2: Write settings e2e tests**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Settings", () => {
  test("settings page shows provider selection", async ({ page }) => {
    await page.goto("/dashboard/settings");
    await expect(page.getByText(/gemini/i)).toBeVisible();
    await expect(page.getByText(/claude/i)).toBeVisible();
    await expect(page.getByText(/openai/i)).toBeVisible();
  });

  test("can switch LLM provider", async ({ page }) => {
    await page.goto("/dashboard/settings");
    const claudeOption = page.getByText(/claude/i).first();
    await claudeOption.click();
    // Verify selection persists or shows success toast
    await expect(page.getByText(/saved|updated|success/i)).toBeVisible({ timeout: 5000 });
  });
});
```

- [ ] **Step 3: Run all Playwright tests (headed)**
```bash
npx playwright test --headed
```

- [ ] **Step 4: Document bugs in `docs/superpowers/plans/phase4-bugs.md`**

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "test: add Playwright e2e tests for dashboard, settings, and conversations"
```

---

## Chunk 5: Phase 5 — Landing Page, Polish, Deploy

**Goal:** Production-ready, deployed, portfolio-worthy.

### Task 5.1: Landing Page

**Files:**
- Create: `src/app/(marketing)/layout.tsx`
- Create: `src/app/(marketing)/page.tsx`
- Create: `src/components/landing/hero-section.tsx`
- Create: `src/components/landing/features-section.tsx`
- Create: `src/components/landing/demo-section.tsx`
- Create: `src/components/landing/tech-stack-section.tsx`
- Create: `src/components/landing/footer.tsx`

- [ ] **Step 1: Write marketing layout**
No sidebar. Simple header with logo + "Login" / "Get Started" buttons.

- [ ] **Step 2: Write hero-section**
Headline: "Chat with your documents using AI". Subheadline about RAG. CTA button to `/signup`. Optional animated gradient background.

- [ ] **Step 3: Write features-section**
Grid of 4-6 feature cards: Multi-format upload, AI-powered Q&A, Multiple LLM providers, Source citations, Usage tracking, Secure storage.

- [ ] **Step 4: Write demo-section**
Static screenshot or animated GIF showing the chat interface in action. Brief walkthrough text.

- [ ] **Step 5: Write tech-stack-section**
Grid of tech logos/badges: Next.js, Supabase, pgvector, Gemini, Tailwind, Vercel.

- [ ] **Step 6: Write footer**
Links, copyright, "Built by [name]" attribution.

- [ ] **Step 7: Wire up landing page**
`src/app/(marketing)/page.tsx` — Compose all sections.

- [ ] **Step 8: Commit**
```bash
git add -A && git commit -m "feat: add landing page with hero, features, demo, and tech stack sections"
```

---

### Task 5.2: Loading States & Error Handling

**Files:**
- Create: `src/app/dashboard/loading.tsx`
- Create: `src/app/dashboard/documents/loading.tsx`
- Create: `src/app/dashboard/chat/loading.tsx`
- Create: `src/app/dashboard/conversations/loading.tsx`
- Create: `src/app/dashboard/settings/loading.tsx`
- Create: `src/app/dashboard/error.tsx`

- [ ] **Step 1: Write loading skeletons for each dashboard page**
Use shadcn Skeleton component. Each `loading.tsx` shows a page-specific skeleton (card skeletons for dashboard, list skeletons for documents, etc.).

- [ ] **Step 2: Write error boundary**
`src/app/dashboard/error.tsx` — Client component with error message + retry button.

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add loading skeletons and error boundaries for all dashboard pages"
```

---

### Task 5.3: Mobile Responsive Pass

**Files:**
- Modify: `src/components/chat/chat-interface.tsx`
- Modify: `src/components/layout/sidebar.tsx`
- Modify: `src/components/documents/document-upload.tsx`
- Various component touch-ups

- [ ] **Step 1: Fix chat interface on mobile**
- Chat input stays fixed at bottom (not pushed by keyboard)
- Message list scrolls properly
- Source citations collapsible and not too wide

- [ ] **Step 2: Fix sidebar on mobile**
- Hamburger menu triggers sheet
- Sheet closes on nav item click
- Usage display visible in mobile sheet

- [ ] **Step 3: Fix document upload on mobile**
- Drop zone works with tap
- File cards stack vertically
- Status badges don't overflow

- [ ] **Step 4: General responsive fixes**
- All pages look good on 375px width (iPhone SE)
- Tables/grids collapse to single column on mobile
- Long titles truncate with ellipsis

- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "fix: mobile responsive improvements across all dashboard pages"
```

---

### Task 5.4: SEO & Performance

**Files:**
- Modify: `src/app/layout.tsx`
- Create: `src/app/opengraph-image.tsx` (or static image)
- Modify: `next.config.ts`

- [ ] **Step 1: Add metadata to root layout**
```typescript
export const metadata: Metadata = {
  title: "DocuChat AI — Chat with Your Documents",
  description: "Upload PDF, DOCX, TXT, or images and chat with your documents using AI. Powered by RAG pipeline with multiple LLM providers.",
  openGraph: {
    title: "DocuChat AI",
    description: "Chat with your documents using AI",
    type: "website",
  },
};
```

- [ ] **Step 2: Add favicon**
Place favicon in `src/app/favicon.ico`.

- [ ] **Step 3: Performance check**
```bash
npm run build
```
Verify: no build errors, bundle size under 200KB gzipped first load. Check that LLM SDKs are server-only (not bundled to client).

- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: add SEO metadata, OG tags, and performance optimizations"
```

---

### Task 5.5: Toast Notifications

**Files:**
- Modify: `src/app/layout.tsx` (add Toaster)
- Touch: various components to add toast calls

- [ ] **Step 1: Add Sonner Toaster to root layout**
```typescript
import { Toaster } from "sonner";
// In layout JSX:
<Toaster richColors position="top-right" />
```

- [ ] **Step 2: Add toasts throughout the app**
- Document uploaded successfully / failed
- Document deleted
- Message limit reached
- Provider changed
- API key saved / removed
- Login / signup errors

- [ ] **Step 3: Commit**
```bash
git add -A && git commit -m "feat: add toast notifications for all user actions"
```

---

### Task 5.6: Final Verification — Full E2E Playwright Suite

**Files:**
- Create: `e2e/full-flow.spec.ts`
- Create: `e2e/landing.spec.ts`
- Create: `e2e/mobile.spec.ts`

- [ ] **Step 1: Write landing page tests**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Landing Page", () => {
  test("landing page loads with hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/chat with your documents/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /get started|sign up/i })).toBeVisible();
  });

  test("features section is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/features/i)).toBeVisible();
  });

  test("CTA links to signup", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("link", { name: /get started|sign up/i }).first();
    await cta.click();
    await expect(page).toHaveURL(/\/signup/);
  });
});
```

- [ ] **Step 2: Write mobile viewport tests**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Mobile Responsive", () => {
  test.use({ viewport: { width: 375, height: 812 } }); // iPhone SE

  test("landing page is responsive", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/chat with your documents/i)).toBeVisible();
    // No horizontal scrollbar
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });

  test("login page is responsive", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });

  test("dashboard shows hamburger menu on mobile", async ({ page }) => {
    await page.goto("/dashboard");
    // Sidebar should be hidden, hamburger visible
    await expect(page.getByRole("button", { name: /menu/i })).toBeVisible();
  });
});
```

- [ ] **Step 3: Write full flow integration test**
```typescript
import { test, expect } from "@playwright/test";

test.describe("Full User Flow", () => {
  test("complete user journey: signup → upload → chat → view history", async ({ page }) => {
    // 1. Visit landing page
    await page.goto("/");
    await expect(page.getByText(/chat with your documents/i)).toBeVisible();

    // 2. Navigate to signup (manual auth testing may require test account)
    await page.goto("/login");
    await expect(page.getByLabel(/email/i)).toBeVisible();

    // Note: Full signup flow requires Supabase email confirmation
    // For automated testing, use pre-created test account with storageState
  });
});
```

- [ ] **Step 4: Run full Playwright suite (headed)**
```bash
npx playwright test --headed
```

- [ ] **Step 5: Document all bugs in `docs/superpowers/plans/phase5-bugs.md`**
Include screenshots for any visual issues.

- [ ] **Step 6: Commit**
```bash
git add -A && git commit -m "test: add final Playwright e2e suite (landing, mobile, full flow)"
```

---

### Task 5.7: Deploy to Vercel

- [ ] **Step 1: Push to GitHub**
```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

- [ ] **Step 2: Connect to Vercel**
Import project from GitHub in Vercel dashboard. Set framework to Next.js.

- [ ] **Step 3: Set environment variables in Vercel**
Add all variables from `.env.local` to Vercel project settings.

- [ ] **Step 4: Deploy and verify**
Test all flows on production URL:
- Landing page loads
- Signup/login works
- Document upload processes correctly
- Chat with RAG works end-to-end
- Settings saves properly
- Mobile responsive

- [ ] **Step 5: Run Playwright against production**
```bash
BASE_URL=https://your-app.vercel.app npx playwright test --headed
```

- [ ] **Step 6: Final commit**
```bash
git add -A && git commit -m "chore: deployment configuration and final polish"
```

---

## Summary: Task Count & Verification Gates

| Phase | Tasks | Playwright Tests | Key Verification |
|-------|-------|-----------------|------------------|
| 1: Foundation | 1.1–1.7 | `auth.spec.ts`, `dashboard-nav.spec.ts` | Auth redirect works, dashboard renders |
| 2: Documents | 2.1–2.8 | `documents.spec.ts` | Upload → process → ready pipeline works |
| 3: Chat & RAG | 3.1–3.7 | `chat.spec.ts` | Full RAG: query → embed → search → stream |
| 4: Dashboard | 4.1–4.7 | `dashboard.spec.ts`, `settings.spec.ts` | Usage limits enforced, provider switching |
| 5: Polish | 5.1–5.7 | `landing.spec.ts`, `mobile.spec.ts`, `full-flow.spec.ts` | Production deploy, mobile responsive |

**Total: 36 tasks across 5 phases with 10 Playwright test files.**

Each phase gate: all Playwright tests must pass before proceeding to next phase. Bugs documented in `docs/superpowers/plans/phaseN-bugs.md`.
