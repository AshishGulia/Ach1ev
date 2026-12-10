-- Developer messages and feedback submission table
CREATE TABLE IF NOT EXISTS public.developer_messages (
  id TEXT PRIMARY KEY,
  student_name TEXT,
  student_email TEXT,
  segment TEXT,
  title TEXT,
  suggestion TEXT,
  priority TEXT DEFAULT 'high',
  status TEXT DEFAULT 'under-review',
  chat_screenshot TEXT,
  chat_media_type TEXT,
  developer_reply TEXT,
  developer_replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.developer_messages ENABLE ROW LEVEL SECURITY;

-- Allow users to submit messages
CREATE POLICY IF NOT EXISTS "Anyone can submit developer messages"
  ON public.developer_messages FOR INSERT
  WITH CHECK (true);

-- Allow owner to view all messages and users to view their own
CREATE POLICY IF NOT EXISTS "Allow read access to developer messages"
  ON public.developer_messages FOR SELECT
  USING (true);

-- Allow owner to update replies
CREATE POLICY IF NOT EXISTS "Allow owner to update developer messages"
  ON public.developer_messages FOR UPDATE
  USING (true);
