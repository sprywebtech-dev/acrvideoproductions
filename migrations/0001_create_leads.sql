-- migrations/0001_create_leads.sql
-- Creates the table where every form lead is saved (D1 database "acr-leads").
-- Run once: paste into Cloudflare dashboard → D1 → acr-leads → Console,
-- or: npx wrangler d1 migrations apply acr-leads --remote
CREATE TABLE IF NOT EXISTS leads (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at   INTEGER NOT NULL,          -- Unix timestamp (seconds)
  form_name    TEXT,
  name         TEXT,
  first_name   TEXT,
  last_name    TEXT,
  email        TEXT NOT NULL,
  phone        TEXT,
  subject      TEXT,
  case_details TEXT,
  message      TEXT,
  page_url     TEXT,
  ip           TEXT,
  email_sent   INTEGER NOT NULL DEFAULT 0 -- 1 = Brevo accepted the email
);
CREATE INDEX IF NOT EXISTS idx_leads_ip_created ON leads (ip, created_at);
