-- Supabase Database Setup
-- Run this SQL in your Supabase SQL Editor

-- Create the memories table
CREATE TABLE IF NOT EXISTS memories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optional: Add an index on created_at for faster queries
CREATE INDEX IF NOT EXISTS idx_memories_created_at ON memories(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow all operations" ON memories;
DROP POLICY IF EXISTS "Allow public insert" ON memories;
DROP POLICY IF EXISTS "Allow public select" ON memories;
DROP POLICY IF EXISTS "Allow authenticated insert" ON memories;
DROP POLICY IF EXISTS "Allow authenticated select" ON memories;

-- Option 1: For testing/development - Allow all operations for anonymous users
-- WARNING: This allows anyone to insert/read/update/delete memories
-- Use this only for development/testing
CREATE POLICY "Allow all operations" ON memories
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Option 2: For production with authentication - Uncomment these and comment out Option 1
-- This requires users to be authenticated via Supabase Auth
-- CREATE POLICY "Allow authenticated insert" ON memories
--   FOR INSERT
--   TO authenticated
--   WITH CHECK (true);
--
-- CREATE POLICY "Allow authenticated select" ON memories
--   FOR SELECT
--   TO authenticated
--   USING (true);

-- Storage Bucket Setup
-- IMPORTANT: You may need to create the bucket manually first through the Supabase UI:
-- 1. Go to Storage in your Supabase dashboard
-- 2. Click "New bucket"
-- 3. Name it "memories"
-- 4. Set it to Public
-- 5. Click "Create bucket"
-- Then run the policies section below.

-- Create the storage bucket if it doesn't exist (via SQL)
-- Note: Some Supabase projects may require creating buckets through the UI first
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('memories', 'memories', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
ON CONFLICT (id) 
DO UPDATE SET 
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Enable RLS on storage.objects (if not already enabled)
-- Note: RLS is typically enabled by default on storage.objects

-- Storage Policies - Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow public deletes" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Allow public uploads (INSERT) to the memories bucket
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'memories');

-- Allow public reads (SELECT) from the memories bucket
CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'memories');

-- Optional: Allow public updates (UPDATE) to the memories bucket
-- Uncomment if you need to update files after upload
-- CREATE POLICY "Allow public updates" ON storage.objects
--   FOR UPDATE
--   TO public
--   USING (bucket_id = 'memories')
--   WITH CHECK (bucket_id = 'memories');

-- Optional: Allow public deletes (DELETE) from the memories bucket
-- Uncomment if you need to delete files
-- CREATE POLICY "Allow public deletes" ON storage.objects
--   FOR DELETE
--   TO public
--   USING (bucket_id = 'memories');

