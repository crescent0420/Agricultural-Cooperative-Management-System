-- Links an administrator makes for one visitor or occasion: whoever has the link looks around in the demo, until the
-- end date or until it is turned off. Only the SHA-256 hash of the link's token is stored.
CREATE TABLE demo_links (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    label           VARCHAR(100) NOT NULL,
    token_hash      VARCHAR(64)  NOT NULL,
    expires_at      TIMESTAMPTZ  NOT NULL,
    turned_off_at   TIMESTAMPTZ,
    times_opened    INTEGER      NOT NULL DEFAULT 0,
    last_opened_at  TIMESTAMPTZ,
    created_by      BIGINT       NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_demo_links_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_demo_links_created_by FOREIGN KEY (created_by) REFERENCES app_users (id),
    CONSTRAINT ck_demo_links_times_opened CHECK (times_opened >= 0)
);

CREATE INDEX idx_demo_links_created_by ON demo_links (created_by);

CREATE TRIGGER trg_demo_links_updated_at BEFORE UPDATE ON demo_links
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
