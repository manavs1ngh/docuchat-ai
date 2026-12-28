-- Drop the old 4-parameter overload that uses auth.uid()
DROP FUNCTION IF EXISTS match_document_chunks(vector(768), int, uuid[], float);
