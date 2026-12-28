-- SYNTHETIC ISOLATED FIXTURE ONLY. Not a production migration directory.
CREATE TABLE r1_comments (
  id TEXT PRIMARY KEY,
  account_id INTEGER,
  series_slug TEXT NOT NULL,
  chapter_slug TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'zh-Hant',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  source_path TEXT NOT NULL DEFAULT '',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  ip_hash TEXT NOT NULL DEFAULT '',
  user_agent_hash TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  reviewed_at TEXT,
  hidden_reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES reader_accounts(id) ON DELETE SET NULL
);

INSERT INTO r1_comments SELECT * FROM reader_comments;
DROP TABLE reader_comments;
ALTER TABLE r1_comments RENAME TO reader_comments;
CREATE INDEX IF NOT EXISTS idx_reader_comments_chapter_status_created
  ON reader_comments (series_slug, chapter_slug, locale, status, created_at);

CREATE INDEX IF NOT EXISTS idx_reader_comments_account_created
  ON reader_comments (account_id, created_at);

CREATE INDEX IF NOT EXISTS idx_reader_comments_status_updated
  ON reader_comments (status, updated_at);

CREATE TABLE r1_fixture_provenance (id INTEGER PRIMARY KEY CHECK(id=1), dataset TEXT NOT NULL CHECK(dataset='synthetic-r1'));
CREATE TABLE r1_deletion_jobs (
 id TEXT PRIMARY KEY REFERENCES mobile_deletions(id), account_id INTEGER NOT NULL UNIQUE,
 stage TEXT NOT NULL DEFAULT 'credentials', owner TEXT, lease_until INTEGER NOT NULL DEFAULT 0,
 version INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0,
 personal_completed_at INTEGER, last_error TEXT
);
CREATE TABLE r1_financial_reviews (
 job_id TEXT PRIMARY KEY REFERENCES r1_deletion_jobs(id), account_id INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'policy_required', automatic_refund INTEGER NOT NULL DEFAULT 0 CHECK(automatic_refund=0),
 automatic_zero INTEGER NOT NULL DEFAULT 0 CHECK(automatic_zero=0)
);
CREATE TRIGGER r1_no_account_delete BEFORE DELETE ON reader_accounts
 WHEN EXISTS(SELECT 1 FROM r1_deletion_jobs WHERE account_id=OLD.id)
 BEGIN SELECT RAISE(ABORT,'R1_RETENTION_PENDING'); END;
CREATE TRIGGER r1_no_reactivation BEFORE UPDATE ON reader_accounts
 WHEN OLD.status='deleted_pending_review' OR (OLD.status='deletion_pending' AND NEW.status NOT IN ('deletion_pending','deleted_pending_review'))
 BEGIN SELECT RAISE(ABORT,'R1_DELETED_ACCOUNT'); END;
CREATE TRIGGER r1_reader_login_tokens_insert BEFORE INSERT ON reader_login_tokens WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_login_tokens_update BEFORE UPDATE ON reader_login_tokens WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) AND (NEW.consumed_at IS NULL) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_password_credentials_insert BEFORE INSERT ON reader_password_credentials WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_password_credentials_update BEFORE UPDATE ON reader_password_credentials WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_google_identities_insert BEFORE INSERT ON reader_google_identities WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_google_identities_update BEFORE UPDATE ON reader_google_identities WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_totp_credentials_insert BEFORE INSERT ON reader_totp_credentials WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_totp_credentials_update BEFORE UPDATE ON reader_totp_credentials WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
-- Account reset keys are canonical String(accountId); unrelated limit scopes remain independent.
-- Check both images on UPDATE so an inactive account row cannot be relabelled to evade cleanup.
CREATE TRIGGER r1_reader_totp_reset_attempts_insert BEFORE INSERT ON reader_totp_reset_attempts WHEN NEW.scope='account' AND NOT EXISTS(SELECT 1 FROM reader_accounts WHERE CAST(id AS TEXT)=NEW.scope_key AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_totp_reset_attempts_update BEFORE UPDATE ON reader_totp_reset_attempts WHEN (OLD.scope='account' AND NOT EXISTS(SELECT 1 FROM reader_accounts WHERE CAST(id AS TEXT)=OLD.scope_key AND status='active')) OR (NEW.scope='account' AND NOT EXISTS(SELECT 1 FROM reader_accounts WHERE CAST(id AS TEXT)=NEW.scope_key AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_sessions_insert BEFORE INSERT ON reader_sessions WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_sessions_update BEFORE UPDATE ON reader_sessions WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) AND (NEW.revoked_at IS NULL) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_codes_insert BEFORE INSERT ON mobile_codes WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_codes_update BEFORE UPDATE ON mobile_codes WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_sessions_insert BEFORE INSERT ON mobile_sessions WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_sessions_update BEFORE UPDATE ON mobile_sessions WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) AND (NEW.revoked=0) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_refresh_tokens_insert BEFORE INSERT ON mobile_refresh_tokens WHEN NOT (EXISTS(SELECT 1 FROM mobile_sessions s JOIN reader_accounts a ON a.id=s.account_id WHERE s.family_id=NEW.family_id AND a.status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_refresh_tokens_update BEFORE UPDATE ON mobile_refresh_tokens WHEN NOT (EXISTS(SELECT 1 FROM mobile_sessions s JOIN reader_accounts a ON a.id=s.account_id WHERE s.family_id=NEW.family_id AND a.status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_refresh_operations_insert BEFORE INSERT ON mobile_refresh_operations WHEN NOT (EXISTS(SELECT 1 FROM mobile_sessions s JOIN reader_accounts a ON a.id=s.account_id WHERE s.family_id=NEW.family_id AND a.status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_refresh_operations_update BEFORE UPDATE ON mobile_refresh_operations WHEN NOT (EXISTS(SELECT 1 FROM mobile_sessions s JOIN reader_accounts a ON a.id=s.account_id WHERE s.family_id=NEW.family_id AND a.status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_playback_grants_insert BEFORE INSERT ON mobile_playback_grants WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_playback_grants_update BEFORE UPDATE ON mobile_playback_grants WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_bookmarks_insert BEFORE INSERT ON reader_bookmarks WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_bookmarks_update BEFORE UPDATE ON reader_bookmarks WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reading_events_insert BEFORE INSERT ON reading_events WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reading_events_update BEFORE UPDATE ON reading_events WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_saves_insert BEFORE INSERT ON reader_game_saves WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_saves_update BEFORE UPDATE ON reader_game_saves WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_backups_insert BEFORE INSERT ON reader_game_save_backups WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_backups_update BEFORE UPDATE ON reader_game_save_backups WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_rate_limits_insert BEFORE INSERT ON reader_game_save_rate_limits WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_rate_limits_update BEFORE UPDATE ON reader_game_save_rate_limits WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_recovery_events_insert BEFORE INSERT ON reader_game_save_recovery_events WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_game_save_recovery_events_update BEFORE UPDATE ON reader_game_save_recovery_events WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_game_commerce_rate_limits_insert BEFORE INSERT ON game_commerce_rate_limits WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_game_commerce_rate_limits_update BEFORE UPDATE ON game_commerce_rate_limits WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_state_insert BEFORE INSERT ON mobile_music_state WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_state_update BEFORE UPDATE ON mobile_music_state WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_favorites_insert BEFORE INSERT ON mobile_music_favorites WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_favorites_update BEFORE UPDATE ON mobile_music_favorites WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_recent_insert BEFORE INSERT ON mobile_music_recent WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_recent_update BEFORE UPDATE ON mobile_music_recent WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_operations_insert BEFORE INSERT ON mobile_music_operations WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_mobile_music_operations_update BEFORE UPDATE ON mobile_music_operations WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_comments_insert BEFORE INSERT ON reader_comments WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_comments_update BEFORE UPDATE ON reader_comments WHEN NOT (EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active')) AND NEW.account_id IS NOT NULL BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_credit_accounts_insert BEFORE INSERT ON reader_credit_accounts WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_credit_accounts_update BEFORE UPDATE ON reader_credit_accounts WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_memberships_insert BEFORE INSERT ON reader_memberships WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_reader_memberships_update BEFORE UPDATE ON reader_memberships WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_novel_entitlements_insert BEFORE INSERT ON novel_entitlements WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_novel_entitlements_update BEFORE UPDATE ON novel_entitlements WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_game_entitlements_insert BEFORE INSERT ON game_entitlements WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
CREATE TRIGGER r1_game_entitlements_update BEFORE UPDATE ON game_entitlements WHEN NOT EXISTS(SELECT 1 FROM reader_accounts WHERE id=NEW.account_id AND status='active') BEGIN SELECT RAISE(ABORT,'R1_INACTIVE_ACCOUNT'); END;
