-- Search: runs as the signed-in user, so row level security decides what is visible.
DROP FUNCTION IF EXISTS match_document_chunks(vector, int, uuid[], float, uuid);
DROP FUNCTION IF EXISTS match_document_chunks(vector, int, uuid[], float);

CREATE FUNCTION match_document_chunks(
  query_embedding vector(768),
  match_count int,
  filter_document_ids uuid[] DEFAULT NULL
)
RETURNS TABLE (
  id uuid, document_id uuid, document_title text, page_number int, content text, similarity float
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public, extensions AS $$
  SELECT dc.id, dc.document_id, d.title, (dc.metadata->>'page_number')::int, dc.content,
    1 - (dc.embedding <=> query_embedding)
  FROM document_chunks dc
  JOIN documents d ON d.id = dc.document_id
  WHERE dc.user_id = (SELECT auth.uid())
    AND d.status = 'ready'
    AND (filter_document_ids IS NULL OR dc.document_id = ANY(filter_document_ids))
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- ivfflat was built on an empty table and misses results as data grows.
-- One user has few chunks, so an exact scan of only their rows is fast and always right.
DROP INDEX IF EXISTS document_chunks_embedding_idx;
CREATE INDEX IF NOT EXISTS idx_document_chunks_user_id ON document_chunks(user_id);
CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id ON document_chunks(document_id);

-- Permissions are spelled out because new Supabase projects no longer grant them by default.
REVOKE ALL ON profiles, api_keys, documents, document_chunks, conversations, messages, usage_tracking
  FROM anon, authenticated;
GRANT SELECT ON profiles, document_chunks, usage_tracking TO authenticated;
GRANT UPDATE (full_name, avatar_url, preferred_provider, updated_at) ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON api_keys, documents, conversations TO authenticated;
GRANT SELECT, INSERT ON messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON profiles, api_keys, documents, document_chunks, conversations, messages, usage_tracking
  TO service_role;

REVOKE EXECUTE ON FUNCTION match_document_chunks(vector, int, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION match_document_chunks(vector, int, uuid[]) TO authenticated;

-- Usage counters: users can read their own, only the server can change them.
DROP POLICY IF EXISTS "Users can insert own usage" ON usage_tracking;
DROP POLICY IF EXISTS "Users can update own usage" ON usage_tracking;
DROP FUNCTION IF EXISTS increment_usage(uuid, text, int);
CREATE FUNCTION increment_usage(p_user_id uuid, p_field text, p_amount int DEFAULT 1)
RETURNS int LANGUAGE sql SET search_path = public AS $$
  INSERT INTO usage_tracking (user_id, messages_count, documents_count)
  VALUES (
    p_user_id,
    CASE p_field WHEN 'messages_count' THEN p_amount ELSE 0 END,
    CASE p_field WHEN 'documents_count' THEN p_amount ELSE 0 END
  )
  ON CONFLICT (user_id, date) DO UPDATE SET
    messages_count = usage_tracking.messages_count + EXCLUDED.messages_count,
    documents_count = usage_tracking.documents_count + EXCLUDED.documents_count
  RETURNING CASE p_field WHEN 'messages_count' THEN messages_count ELSE documents_count END;
$$;
REVOKE EXECUTE ON FUNCTION increment_usage(uuid, text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_usage(uuid, text, int) TO service_role;

-- Messages: only into your own conversations.
DROP POLICY IF EXISTS "Users can insert own messages" ON messages;
CREATE POLICY "Users can insert own messages" ON messages FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM conversations c
      WHERE c.id = messages.conversation_id AND c.user_id = (SELECT auth.uid())
    )
  );

-- Files: only the server stores them, so the upload limits cannot be bypassed.
DROP POLICY IF EXISTS "Users can upload own documents" ON storage.objects;

-- Model names live in src/lib/llm/models.ts.
ALTER TABLE conversations ALTER COLUMN model DROP DEFAULT;
