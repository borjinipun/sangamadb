-- All ids are TEXT UUIDs. All times are ISO-8601 UTC TEXT. Money is integer cents.
-- Every tenant-owned table has tenant_id and every query filters on it.
CREATE TABLE tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0,1)),
  platform_fee_cents INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE memberships (
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('viewer','dba','senior_dba','data_owner','admin','auditor')),
  PRIMARY KEY (tenant_id, user_id)
);
CREATE INDEX memberships_email ON memberships(email);
CREATE TABLE passkeys (
  credential_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  public_key TEXT NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (tenant_id, user_id) REFERENCES memberships(tenant_id, user_id)
);
CREATE TABLE connectors (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  cert_fingerprint_sha256 TEXT NOT NULL UNIQUE,
  last_seen_at TEXT,
  revoked_at TEXT
);
CREATE TABLE instances (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  connector_id TEXT REFERENCES connectors(id),
  name TEXT NOT NULL,
  environment TEXT NOT NULL CHECK (environment IN ('prod','nonprod','clone')),
  maintenance_window TEXT,
  UNIQUE (tenant_id, name)
);
CREATE TABLE integrations (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  kind TEXT NOT NULL CHECK (kind IN ('webhook','servicenow','jira','llm')),
  name TEXT NOT NULL,
  config TEXT NOT NULL,             -- non-secret JSON
  secret_ciphertext TEXT,           -- AES-GCM with Worker secret DATA_KEY
  UNIQUE (tenant_id, kind, name)
);
CREATE TABLE challenges (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  action_id TEXT,                   -- NULL for passkey registration
  payload TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT
);
CREATE TABLE events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  fingerprint TEXT NOT NULL,
  window_bucket INTEGER NOT NULL,   -- floor(unix_seconds / 300)
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (tenant_id, fingerprint, window_bucket)
);
CREATE TABLE runs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  event_id TEXT REFERENCES events(id),
  agent_id TEXT NOT NULL CHECK (agent_id IN ('AGT-01','AGT-02','AGT-03','AGT-04','AGT-05')),
  instance_id TEXT REFERENCES instances(id),
  state TEXT NOT NULL CHECK (state IN ('RECEIVED','COLLECTING','ANALYZING','PENDING_APPROVAL','APPROVED','EXECUTING','SUCCEEDED','FAILED','REJECTED','EXPIRED','INCONCLUSIVE')),
  requested_by TEXT NOT NULL,
  analysis TEXT,
  itsm_ref TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX runs_tenant_state ON runs(tenant_id, state, created_at);
CREATE TABLE actions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  run_id TEXT NOT NULL REFERENCES runs(id),
  type TEXT NOT NULL,
  params TEXT NOT NULL,
  script TEXT NOT NULL,
  rollback TEXT NOT NULL,
  script_hash TEXT NOT NULL,
  rollback_hash TEXT NOT NULL,
  tier INTEGER NOT NULL CHECK (tier IN (1,2,3)),
  status TEXT NOT NULL CHECK (status IN ('pending','approved','rejected','expired','executed','failed')),
  expires_at TEXT NOT NULL
);
CREATE INDEX actions_queue ON actions(tenant_id, status, expires_at);
CREATE TABLE approvals (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  action_id TEXT NOT NULL REFERENCES actions(id),
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approve','reject')),
  signed_payload TEXT NOT NULL,
  assertion TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (action_id, user_id)
);
CREATE TABLE connector_jobs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  connector_id TEXT NOT NULL REFERENCES connectors(id),
  run_id TEXT NOT NULL REFERENCES runs(id),
  kind TEXT NOT NULL CHECK (kind IN ('collect','benchmark','execute')),
  request TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued','leased','done','failed')),
  lease_until TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX jobs_poll ON connector_jobs(connector_id, status, created_at);
CREATE TABLE ledger_events (
  tenant_id TEXT NOT NULL,
  seq INTEGER NOT NULL,
  prev_hash TEXT NOT NULL,
  hash TEXT NOT NULL,
  body TEXT NOT NULL,               -- canonical JSON that was hashed
  created_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, seq),
  UNIQUE (tenant_id, prev_hash)     -- no forks
);
CREATE TRIGGER ledger_no_update BEFORE UPDATE ON ledger_events
BEGIN SELECT RAISE(ABORT, 'ledger is append-only'); END;
CREATE TRIGGER ledger_no_delete BEFORE DELETE ON ledger_events
BEGIN SELECT RAISE(ABORT, 'ledger is append-only'); END;
CREATE TABLE outcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  run_id TEXT NOT NULL UNIQUE REFERENCES runs(id),  -- one run bills at most once
  agent_id TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  evidence TEXT NOT NULL,
  period TEXT NOT NULL,             -- YYYY-MM
  voided_at TEXT,
  void_reason TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX outcomes_period ON outcomes(tenant_id, period);
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id),
  doc_code TEXT NOT NULL,
  revision INTEGER NOT NULL,
  title TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  UNIQUE (tenant_id, doc_code, revision)
);
CREATE VIRTUAL TABLE document_chunks USING fts5(tenant_id UNINDEXED, document_id UNINDEXED, chunk_no UNINDEXED, text);
