-- ============================================
-- Portfolio Database Schema (PostgreSQL)
-- Run: psql -U your_user -d your_db -f schema.sql
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Projects Table
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category    VARCHAR(50) NOT NULL CHECK (category IN ('fullstack', 'frontend', 'backend', 'mobile', 'other')),
  stack       JSONB DEFAULT '[]',
  emoji       VARCHAR(10) DEFAULT '💻',
  color       VARCHAR(20) DEFAULT '#1a1a1a',
  demo_url    TEXT,
  github_url  TEXT,
  featured    BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_projects_created ON projects(created_at DESC);

-- ============================================
-- Skills Table
-- ============================================
CREATE TABLE IF NOT EXISTS skills (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(50) NOT NULL,
  proficiency INT NOT NULL CHECK (proficiency BETWEEN 0 AND 100),
  icon        VARCHAR(10),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category);

-- ============================================
-- Contact Messages Table
-- ============================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  subject     VARCHAR(200),
  message     TEXT NOT NULL,
  ip_address  INET,
  read        BOOLEAN DEFAULT false,
  replied     BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_email ON contact_messages(email);
CREATE INDEX IF NOT EXISTS idx_messages_read ON contact_messages(read);
CREATE INDEX IF NOT EXISTS idx_messages_created ON contact_messages(created_at DESC);

-- ============================================
-- Auto-update updated_at trigger
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Seed Data
-- ============================================
INSERT INTO projects (title, description, category, stack, emoji, color, demo_url, github_url, featured) VALUES
  ('NexaCommerce', 'A full-stack e-commerce platform with real-time inventory, Stripe payments, and an advanced admin dashboard.', 'fullstack', '["React", "Node.js", "PostgreSQL", "Stripe", "Redis"]', '🛒', '#1a2a1a', 'https://nexacommerce.demo', 'https://github.com', true),
  ('TaskFlow AI', 'AI-powered project management tool with smart task assignment, deadline prediction, and team analytics.', 'fullstack', '["Next.js", "Python", "MongoDB", "OpenAI", "Docker"]', '🤖', '#1a1a2a', 'https://taskflow.demo', 'https://github.com', true),
  ('DataViz Studio', 'Interactive data visualization dashboard with 20+ chart types, real-time updates, and export capabilities.', 'frontend', '["React", "D3.js", "TypeScript", "WebSocket"]', '📊', '#2a1a1a', 'https://dataviz.demo', 'https://github.com', false),
  ('AuthGuard API', 'Enterprise-grade authentication microservice with OAuth 2.0, MFA, and detailed audit logging.', 'backend', '["Node.js", "Express", "MySQL", "JWT", "Redis"]', '🔐', '#1a2a2a', null, 'https://github.com', false),
  ('MindSpace', 'Mental wellness app with mood tracking, CBT exercises, therapist matching, and encrypted journal entries.', 'fullstack', '["React Native", "Django", "PostgreSQL", "WebRTC"]', '🧠', '#2a1a2a', 'https://mindspace.demo', 'https://github.com', true),
  ('SwiftCMS', 'Headless CMS with a drag-and-drop page builder, multi-language support, and SEO optimization tools.', 'frontend', '["Vue.js", "GraphQL", "Tailwind", "Vite"]', '⚡', '#2a2a1a', 'https://swiftcms.demo', 'https://github.com', false)
ON CONFLICT DO NOTHING;

INSERT INTO skills (name, category, proficiency, icon) VALUES
  ('React / Next.js', 'Frontend', 95, '⚛️'),
  ('TypeScript', 'Frontend', 88, '📘'),
  ('CSS / Tailwind', 'Frontend', 92, '🎨'),
  ('Vue.js', 'Frontend', 75, '💚'),
  ('Node.js / Express', 'Backend', 90, '🟢'),
  ('Python / Django', 'Backend', 82, '🐍'),
  ('PostgreSQL / MySQL', 'Backend', 87, '🐘'),
  ('MongoDB', 'Backend', 85, '🍃'),
  ('Docker / Kubernetes', 'DevOps', 78, '🐳'),
  ('AWS / GCP', 'DevOps', 80, '☁️'),
  ('CI/CD (GitHub Actions)', 'DevOps', 85, '⚙️'),
  ('Linux / Shell', 'DevOps', 83, '🐧')
ON CONFLICT DO NOTHING;

-- Done!
SELECT 'Schema created and seeded successfully!' AS status;
