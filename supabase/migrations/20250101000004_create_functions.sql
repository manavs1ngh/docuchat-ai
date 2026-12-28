CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(768),
  match_count int DEFAULT 5,
  filter_document_ids uuid[] DEFAULT NULL,
  similarity_threshold float DEFAULT 0.3,
  p_user_id uuid DEFAULT NULL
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
  WHERE dc.user_id = COALESCE(p_user_id, auth.uid())
    AND (filter_document_ids IS NULL OR dc.document_id = ANY(filter_document_ids))
    AND 1 - (dc.embedding <=> query_embedding) > similarity_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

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
