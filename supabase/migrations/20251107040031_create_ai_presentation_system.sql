/*
  # AI Slide Deck Generator - Database Schema

  ## Overview
  This migration creates the database structure for an AI-powered presentation generator
  that integrates with an existing Markdown viewer application.

  ## Tables Created

  ### 1. `user_api_keys`
  Stores encrypted API keys for various AI providers (OpenAI, Anthropic, Google, Cohere)
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `provider` (text) - AI provider name
  - `encrypted_key` (text) - Encrypted API key
  - `key_name` (text) - User-friendly name for the key
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `presentations`
  Stores presentation metadata and settings
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `title` (text) - Presentation title
  - `description` (text) - Brief description
  - `target_audience` (text) - Intended audience
  - `theme` (text) - Visual theme preference
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  - `markdown_export` (text) - Full markdown export

  ### 3. `slides`
  Stores individual slides within presentations
  - `id` (uuid, primary key)
  - `presentation_id` (uuid, references presentations)
  - `slide_number` (integer) - Order in presentation
  - `title` (text) - Slide title
  - `content` (text) - Slide content (markdown)
  - `speaker_notes` (text) - Notes for presenter
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `generation_history`
  Tracks AI generation requests for analytics and debugging
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `presentation_id` (uuid, references presentations)
  - `provider` (text) - AI provider used
  - `model` (text) - Model name
  - `prompt` (text) - User's generation prompt
  - `tokens_used` (integer) - Approximate token count
  - `status` (text) - success/error
  - `error_message` (text) - Error details if failed
  - `created_at` (timestamptz)

  ## Security
  
  ### Row Level Security (RLS)
  All tables have RLS enabled with policies ensuring users can only access their own data.
  
  ### API Key Encryption
  API keys are stored with the prefix 'encrypted:' and should be encrypted client-side
  before storage. The application handles encryption/decryption.

  ## Notes
  
  - All timestamps use `timestamptz` for timezone support
  - Foreign keys cascade on delete to maintain referential integrity
  - Indexes added for common query patterns
  - Default values provided where appropriate
*/

-- =====================================================
-- TABLE: user_api_keys
-- Stores encrypted API keys for AI providers
-- =====================================================

CREATE TABLE IF NOT EXISTS user_api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider text NOT NULL CHECK (provider IN ('openai', 'anthropic', 'google', 'cohere')),
  encrypted_key text NOT NULL,
  key_name text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, provider, key_name)
);

-- Enable RLS
ALTER TABLE user_api_keys ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own API keys"
  ON user_api_keys FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own API keys"
  ON user_api_keys FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API keys"
  ON user_api_keys FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own API keys"
  ON user_api_keys FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_api_keys_user_id ON user_api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_user_api_keys_provider ON user_api_keys(provider);

-- =====================================================
-- TABLE: presentations
-- Stores presentation metadata
-- =====================================================

CREATE TABLE IF NOT EXISTS presentations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT 'Untitled Presentation',
  description text DEFAULT '',
  target_audience text DEFAULT '',
  theme text DEFAULT 'default' CHECK (theme IN ('default', 'dark', 'light', 'purple', 'blue')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  markdown_export text DEFAULT ''
);

-- Enable RLS
ALTER TABLE presentations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own presentations"
  ON presentations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own presentations"
  ON presentations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own presentations"
  ON presentations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own presentations"
  ON presentations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_presentations_user_id ON presentations(user_id);
CREATE INDEX IF NOT EXISTS idx_presentations_created_at ON presentations(created_at DESC);

-- =====================================================
-- TABLE: slides
-- Stores individual slides
-- =====================================================

CREATE TABLE IF NOT EXISTS slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  presentation_id uuid REFERENCES presentations(id) ON DELETE CASCADE NOT NULL,
  slide_number integer NOT NULL DEFAULT 1,
  title text NOT NULL DEFAULT '',
  content text DEFAULT '',
  speaker_notes text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(presentation_id, slide_number)
);

-- Enable RLS
ALTER TABLE slides ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view slides of own presentations"
  ON slides FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM presentations
      WHERE presentations.id = slides.presentation_id
      AND presentations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert slides to own presentations"
  ON slides FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM presentations
      WHERE presentations.id = slides.presentation_id
      AND presentations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update slides of own presentations"
  ON slides FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM presentations
      WHERE presentations.id = slides.presentation_id
      AND presentations.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM presentations
      WHERE presentations.id = slides.presentation_id
      AND presentations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete slides from own presentations"
  ON slides FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM presentations
      WHERE presentations.id = slides.presentation_id
      AND presentations.user_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_slides_presentation_id ON slides(presentation_id);
CREATE INDEX IF NOT EXISTS idx_slides_slide_number ON slides(presentation_id, slide_number);

-- =====================================================
-- TABLE: generation_history
-- Tracks AI generation requests
-- =====================================================

CREATE TABLE IF NOT EXISTS generation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  presentation_id uuid REFERENCES presentations(id) ON DELETE SET NULL,
  provider text NOT NULL,
  model text NOT NULL,
  prompt text NOT NULL,
  tokens_used integer DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'error')),
  error_message text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE generation_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own generation history"
  ON generation_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own generation history"
  ON generation_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_generation_history_user_id ON generation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_generation_history_created_at ON generation_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generation_history_presentation_id ON generation_history(presentation_id);

-- =====================================================
-- FUNCTIONS: Automatic timestamp updates
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_user_api_keys_updated_at
  BEFORE UPDATE ON user_api_keys
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_presentations_updated_at
  BEFORE UPDATE ON presentations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_slides_updated_at
  BEFORE UPDATE ON slides
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
